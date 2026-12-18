import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

import { getClient } from '../../../lib/payload'

/** Turns on draft preview, but only for someone signed in to the admin. */
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get('path') || '/'
  // Only allow same-site relative paths (prevents open redirects).
  const safe = path.startsWith('/') && !path.startsWith('//') ? path : '/'
  const payload = await getClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return new Response('Sign in to the admin to preview drafts.', { status: 401 })
  ;(await draftMode()).enable()
  redirect(safe)
}
