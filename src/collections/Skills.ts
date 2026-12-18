import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { revalidateHooks } from '../hooks/revalidate'

export const Skills: CollectionConfig = {
  slug: 'skills',
  labels: { singular: 'Skill group', plural: 'Technical skills' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'order', '_status'], group: 'Portfolio' },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'items', type: 'array', localized: true, fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'detail', type: 'text', admin: { description: 'Optional, e.g. ASTM A335 P11/P22' } },
    ] },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
  hooks: revalidateHooks,
}
