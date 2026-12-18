'use server'
import { createHash } from 'crypto'
import { headers } from 'next/headers'
import { z } from 'zod'

import { getClient } from './payload'

export type ContactState = { ok: boolean; message: string; errors?: Partial<Record<'name' | 'email' | 'message' | 'form', string>> }

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  company: z.string().trim().max(150).optional(),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(10, 'Please write a little more (at least 10 characters).').max(5000, 'Please keep it under 5,000 characters.'),
})

const MIN_FILL_MS = 3000
const PER_HOUR = 3
const PER_DAY = 10

async function verifyTurnstile(token: string | null, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true // not configured: honeypot, timing and rate limit still apply
  if (!token) return false
  const body = new URLSearchParams({ secret, response: token, remoteip: ip })
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })
  const data = (await res.json().catch(() => ({}))) as { success?: boolean }
  return !!data.success
}

async function notify(to: string, msg: { name: string; email: string; company?: string; subject?: string; message: string }) {
  const key = process.env.RESEND_API_KEY
  const from = process.env.CONTACT_FROM_EMAIL
  if (!key || !from) return
  const text = `${msg.message}\n\n— ${msg.name}${msg.company ? `, ${msg.company}` : ''}\n${msg.email}`
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: msg.email, subject: `Website message: ${msg.subject || msg.name}`, text }),
  }).catch(() => undefined)
}

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field. Pretend success so bots learn nothing.
  if (String(form.get('website') ?? '').length > 0) return { ok: true, message: 'Thank you, your message has been sent.' }

  const started = Number(form.get('startedAt'))
  if (!Number.isFinite(started) || Date.now() - started < MIN_FILL_MS) {
    return { ok: false, message: 'That was very quick. Please check your message and send it again.', errors: { form: 'too-fast' } }
  }

  const parsed = schema.safeParse({
    name: form.get('name'),
    email: form.get('email'),
    company: form.get('company') || undefined,
    subject: form.get('subject') || undefined,
    message: form.get('message'),
  })
  if (!parsed.success) {
    const errors: ContactState['errors'] = {}
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as 'name' | 'email' | 'message'
      if (!errors[k]) errors[k] = issue.message
    }
    return { ok: false, message: 'Please correct the highlighted fields.', errors }
  }

  const h = await headers()
  const ip = (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim()
  if (!(await verifyTurnstile(form.get('cf-turnstile-response') as string | null, ip))) {
    return { ok: false, message: 'The spam check failed. Please try again.', errors: { form: 'turnstile' } }
  }

  // Rate limit by a salted hash of the IP address; the address itself is never stored.
  const senderKey = createHash('sha256').update(`${process.env.RATE_LIMIT_SALT || process.env.PAYLOAD_SECRET}:${ip}`).digest('hex').slice(0, 32)
  const payload = await getClient()
  const since = (ms: number) => new Date(Date.now() - ms).toISOString()
  const [hour, day] = await Promise.all([
    payload.count({ collection: 'messages', where: { and: [{ senderKey: { equals: senderKey } }, { createdAt: { greater_than: since(3600e3) } }] } }),
    payload.count({ collection: 'messages', where: { and: [{ senderKey: { equals: senderKey } }, { createdAt: { greater_than: since(86400e3) } }] } }),
  ])
  if (hour.totalDocs >= PER_HOUR || day.totalDocs >= PER_DAY) {
    return { ok: false, message: 'You have sent several messages recently. Please try again later or use email.', errors: { form: 'rate' } }
  }

  const data = parsed.data
  await payload.create({ collection: 'messages', data: { ...data, senderKey, status: 'new' } })

  const settings = await payload.findGlobal({ slug: 'site-settings' }) // server-side, includes the private notification address
  if (settings.notificationEmail) await notify(settings.notificationEmail, data)

  return { ok: true, message: 'Thank you, your message has been sent. I will reply by email.' }
}
