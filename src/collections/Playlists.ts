import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner } from '../access'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Playlists: CollectionConfig = {
  slug: 'playlists',
  admin: { useAsTitle: 'title', group: 'Portfolio' },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'youtubePlaylistUrl', type: 'text', admin: { description: 'Optional link to the same playlist on YouTube.' } },
    slugField('title'),
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
  hooks: revalidateHooks,
}
