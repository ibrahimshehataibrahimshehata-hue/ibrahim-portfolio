import type { CollectionConfig } from 'payload'

import { isOwner, isOwnerField } from '../access'
import { apiKeyHeaderStrategy } from '../lib/apiKeyHeader'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Settings' },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
    // Off for every account until the owner ticks "Enable API Key" on their own user. Used for bulk photo uploads.
    useAPIKey: true,
    strategies: [apiKeyHeaderStrategy],
  },
  access: {
    // The very first account can be created from the admin sign-up screen; after that, only the owner adds users.
    create: async ({ req }) => {
      if ((req.user as { role?: string } | null)?.role === 'owner') return true
      const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
      return totalDocs === 0
    },
    read: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'owner') return true
      return { id: { equals: req.user.id } }
    },
    update: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'owner') return true
      return { id: { equals: req.user.id } }
    },
    delete: isOwner,
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Owner (everything, including users and settings)', value: 'owner' },
        { label: 'Editor (content only)', value: 'editor' },
      ],
      access: { update: isOwnerField },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.role = 'owner'
        }
        return data
      },
    ],
  },
}
