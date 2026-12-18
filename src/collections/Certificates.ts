import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'
import { certificateCategories } from '../lib/options'

export const Certificates: CollectionConfig = {
  slug: 'certificates',
  labels: { singular: 'Certificate or course', plural: 'Certificates & training' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'issuer', 'category', 'expiryDate', '_status'], group: 'Portfolio' },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { type: 'row', fields: [
      { name: 'issuer', type: 'text', required: true, label: 'Issuing organisation' },
      { name: 'category', type: 'select', required: true, options: [...certificateCategories] },
    ] },
    { type: 'row', fields: [
      { name: 'issueDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
      { name: 'expiryDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' }, description: 'Leave empty if it does not expire.' } },
    ] },
    { type: 'row', fields: [
      { name: 'certificateNumber', type: 'text' },
      { name: 'showNumber', type: 'checkbox', label: 'Show the number publicly', defaultValue: false },
    ] },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'file', type: 'upload', relationTo: 'documents', admin: { description: 'Scan or PDF. Visitors see it only if the document is approved for publication.' } },
    { name: 'verifyUrl', type: 'text', label: 'Verification link', admin: { description: 'Public page where an employer can verify this certificate.' } },
    slugField('name'),
    { name: 'pinned', type: 'checkbox', admin: { position: 'sidebar', description: 'Highlight at the top and on the homepage.' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
  hooks: revalidateHooks,
}
