import type { Endpoint } from 'payload'

const MAX_BYTES = 25 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

type Item = { kind: 'drive'; id: string; name: string } | { kind: 'photos'; baseUrl: string; name: string }

function downloadUrl(item: Item): string | null {
  if (item.kind === 'drive') {
    return /^[\w-]{10,200}$/.test(item.id) ? `https://www.googleapis.com/drive/v3/files/${item.id}?alt=media` : null
  }
  try {
    const u = new URL(item.baseUrl)
    // Only Google's own photo hosts: never fetch an arbitrary address on the server.
    if (u.protocol !== 'https:' || !/(^|\.)googleusercontent\.com$/.test(u.hostname)) return null
    return `${item.baseUrl}=d`
  } catch {
    return null
  }
}

/**
 * POST /api/media/import-google
 * Downloads files the signed-in admin picked in Google Drive or Google Photos and adds
 * them to the private inbox. The Google token is used for these downloads only and never stored.
 */
export const importGoogle: Endpoint = {
  path: '/import-google',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return Response.json({ message: 'Sign in first.' }, { status: 401 })
    const body = (await req.json?.()) as { accessToken?: string; items?: Item[] } | undefined
    const token = body?.accessToken
    const items = Array.isArray(body?.items) ? body!.items.slice(0, 10) : []
    if (!token || !items.length) return Response.json({ message: 'Nothing to import.' }, { status: 400 })

    let added = 0
    let duplicates = 0
    let failed = 0
    for (const item of items) {
      const url = downloadUrl(item)
      if (!url) {
        failed++
        continue
      }
      try {
        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, redirect: 'follow' })
        const type = (res.headers.get('content-type') || '').split(';')[0]
        const len = Number(res.headers.get('content-length') || 0)
        if (!res.ok || !ALLOWED.includes(type) || len > MAX_BYTES) {
          failed++
          continue
        }
        const data = Buffer.from(await res.arrayBuffer())
        if (data.length > MAX_BYTES) {
          failed++
          continue
        }
        await req.payload.create({
          collection: 'media',
          data: { status: 'inbox', source: item.kind === 'drive' ? 'google-drive' : 'google-photos' },
          file: { data, mimetype: type, name: (item.name || 'photo').slice(0, 120), size: data.length },
          overrideAccess: false,
          user: req.user,
        })
        added++
      } catch (e) {
        if ((e as { status?: number }).status === 409) duplicates++
        else failed++
      }
    }
    return Response.json({ added, duplicates, failed })
  },
}
