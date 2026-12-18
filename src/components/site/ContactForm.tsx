'use client'
import Script from 'next/script'
import { useActionState, useEffect, useState } from 'react'

import { type ContactState, sendContact } from '../../lib/contact'

const initial: ContactState = { ok: false, message: '' }
const field = 'mt-1.5 w-full rounded-lg border bg-panel px-3.5 py-3 text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30'

export function ContactForm({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const [state, action, pending] = useActionState(sendContact, initial)
  const [startedAt, setStartedAt] = useState('')
  useEffect(() => setStartedAt(String(Date.now())), [state])
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  if (state.ok) {
    return (
      <div role="status" className={`rounded-xl border p-6 ${dark ? 'border-white/15 text-on-steel' : 'border-line bg-panel'}`}>
        <p className="font-display text-xl font-bold">Message sent</p>
        <p className="mt-1">{state.message}</p>
      </div>
    )
  }

  const err = state.errors ?? {}
  const label = dark ? 'text-[14px] text-on-steel-mut' : 'text-[14px] font-medium'
  const border = (bad?: string) => (bad ? 'border-[#d33]' : dark ? 'border-white/15' : 'border-line')

  return (
    <form action={action} noValidate className="grid gap-4">
      {siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <div className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <label className={label}>
          Name
          <input name="name" required autoComplete="name" maxLength={100} aria-invalid={!!err.name} aria-describedby={err.name ? 'e-name' : undefined} className={`${field} ${border(err.name)}`} />
          {err.name && <span id="e-name" className="mt-1 block text-[13px] text-[#e05a4f]">{err.name}</span>}
        </label>
        <label className={label}>
          Email
          <input name="email" type="email" required autoComplete="email" maxLength={200} aria-invalid={!!err.email} aria-describedby={err.email ? 'e-email' : undefined} className={`${field} ${border(err.email)}`} />
          {err.email && <span id="e-email" className="mt-1 block text-[13px] text-[#e05a4f]">{err.email}</span>}
        </label>
      </div>
      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Company <span className="font-normal text-mut">(optional)</span>
            <input name="company" autoComplete="organization" maxLength={150} className={`${field} ${border()}`} />
          </label>
          <label className={label}>
            Subject <span className="font-normal text-mut">(optional)</span>
            <input name="subject" maxLength={150} className={`${field} ${border()}`} />
          </label>
        </div>
      )}
      <label className={label}>
        Message
        <textarea name="message" required rows={compact ? 4 : 6} maxLength={5000} aria-invalid={!!err.message} aria-describedby={err.message ? 'e-msg' : undefined} className={`${field} ${border(err.message)}`} />
        {err.message && <span id="e-msg" className="mt-1 block text-[13px] text-[#e05a4f]">{err.message}</span>}
      </label>
      {/* Honeypot: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />
      {siteKey && <div className="cf-turnstile" data-sitekey={siteKey} data-theme="auto" />}
      {state.message && !state.ok && (
        <p role="alert" className="text-[14.5px] text-[#e05a4f]">{state.message}</p>
      )}
      <div>
        <button type="submit" disabled={pending} className="rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:bg-[#c9461d] disabled:opacity-60">
          {pending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}
