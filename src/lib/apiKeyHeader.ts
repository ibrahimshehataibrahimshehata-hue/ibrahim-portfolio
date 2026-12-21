import crypto from 'crypto'

import type { AuthStrategy } from 'payload'

/**
 * Lets a script sign in with a user's API key sent as `X-Api-Key: <key>`.
 *
 * Payload already supports API keys, but only as `Authorization: users API-Key <key>`.
 * Some upload tools can only send a key in a plain header, so this strategy accepts that
 * form too. The key is looked up exactly the way Payload does it (an HMAC of the key with
 * PAYLOAD_SECRET, never the key itself), and only for accounts that have
 * "Enable API Key" ticked. Unticking it in the admin turns the key off at once.
 */
export const apiKeyHeaderStrategy: AuthStrategy = {
  name: 'api-key-header',
  authenticate: async ({ headers, payload }) => {
    const key = headers.get('x-api-key')?.trim()
    if (!key || key.length < 20) return { user: null }
    const index = crypto.createHmac('sha256', payload.secret).update(key).digest('hex')
    try {
      const found = await payload.find({
        collection: 'users',
        where: { and: [{ apiKeyIndex: { equals: index } }, { enableAPIKey: { equals: true } }] },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        pagination: false,
      })
      const user = found.docs[0]
      if (!user) return { user: null }
      return { user: { ...user, collection: 'users', _strategy: 'api-key-header' } }
    } catch {
      return { user: null }
    }
  },
}
