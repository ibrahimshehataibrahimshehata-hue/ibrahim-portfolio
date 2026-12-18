import type { Access, FieldAccess, Where } from 'payload'

type Role = 'owner' | 'editor'
type MaybeUser = { role?: Role | null } | null | undefined

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const isOwner: Access = ({ req }) => (req.user as MaybeUser)?.role === 'owner'

export const isOwnerField: FieldAccess = ({ req }) => (req.user as MaybeUser)?.role === 'owner'

/** Signed-in users see everything; visitors see published documents only. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { _status: { equals: 'published' } }
  return where
}

/** Signed-in users see every file; visitors only files approved for publication. */
export const approvedMediaOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { status: { equals: 'approved' } }
  return where
}

export const publicDocumentOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { approvedForPublication: { equals: true } }
  return where
}
