import type { CollectionConfig } from 'payload'

import { isOwner } from '../access'

/** Contact-form messages. Created only by the server; readable by the owner only. */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: 'Message', plural: 'Messages' },
  admin: { useAsTitle: 'subject', defaultColumns: ['name', 'email', 'subject', 'status', 'createdAt'], group: 'Settings' },
  access: { read: isOwner, create: () => false, update: isOwner, delete: isOwner },
  defaultSort: '-createdAt',
  fields: [
    { name: 'status', type: 'select', defaultValue: 'new', options: ['new', 'read', 'replied', 'archived'].map((v) => ({ label: v[0].toUpperCase() + v.slice(1), value: v })), admin: { position: 'sidebar' } },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'email', type: 'email', required: true }] },
    { type: 'row', fields: [{ name: 'company', type: 'text' }, { name: 'subject', type: 'text' }] },
    { name: 'message', type: 'textarea', required: true },
    { name: 'senderKey', type: 'text', index: true, admin: { hidden: true } },
  ],
}
