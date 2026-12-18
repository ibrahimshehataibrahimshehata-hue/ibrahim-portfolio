import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import { profilePlatforms } from '../lib/options'

export const Profiles: CollectionConfig = {
  slug: 'profiles',
  labels: { singular: 'Professional profile', plural: 'Professional profiles' },
  admin: { useAsTitle: 'label', defaultColumns: ['label', 'platform', 'url', '_status'], group: 'Portfolio' },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: 'order',
  fields: [
    { type: 'row', fields: [
      { name: 'platform', type: 'select', required: true, options: [...profilePlatforms] },
      { name: 'label', type: 'text', required: true, admin: { description: 'Name shown on the site, e.g. LinkedIn' } },
    ] },
    {
      name: 'url',
      type: 'text',
      label: 'Profile link',
      validate: (value: string | null | undefined) => !value || /^https:\/\/[^\s]+$/.test(value) || 'Enter a full link starting with https://',
    },
    { name: 'description', type: 'text', localized: true, admin: { description: 'One line, e.g. "Full career history and recommendations"' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const url = data.url ?? originalDoc?.url
        if (data._status === 'published' && !url) throw new Error('Add the profile link before publishing.')
        return data
      },
    ],
    ...revalidateHooks,
  },
}
