import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

export const getClient = cache(() => getPayload({ config }))

/** True only when a signed-in admin opened a preview link (Next.js draft mode). */
export async function isPreview() {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

/**
 * Public queries always run with access control ON (Payload's local API skips it by default),
 * so drafts, unapproved photos and private documents can never leak into a page.
 * In preview mode the signed-in admin's own permissions are used instead.
 */
export async function queryOptions() {
  const preview = await isPreview()
  if (!preview) return { overrideAccess: false as const, draft: false }
  const payload = await getClient()
  const { headers } = await import('next/headers')
  const { user } = await payload.auth({ headers: await headers() })
  return { overrideAccess: false as const, draft: Boolean(user), user: user ?? undefined }
}
