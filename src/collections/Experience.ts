import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import { countries } from '../lib/options'

export const Experience: CollectionConfig = {
  slug: 'experience',
  labels: { singular: 'Role', plural: 'Experience' },
  admin: { useAsTitle: 'position', defaultColumns: ['position', 'employer', 'startDate', 'endDate', '_status'], group: 'Portfolio' },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: '-startDate',
  fields: [
    { type: 'row', fields: [
      { name: 'position', type: 'text', required: true, localized: true },
      { name: 'employer', type: 'text', required: true },
    ] },
    { type: 'row', fields: [
      { name: 'city', type: 'text', localized: true },
      { name: 'country', type: 'select', options: [...countries] },
    ] },
    { type: 'row', fields: [
      { name: 'startDate', type: 'date', required: true, admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' } } },
      { name: 'endDate', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' }, description: 'Leave empty for your current role.' } },
    ] },
    { name: 'sector', type: 'text', localized: true, admin: { description: 'e.g. Oil & Gas, Power generation' } },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'achievements', type: 'array', localized: true, admin: { description: 'Lead with results where you can confirm them.' }, fields: [{ name: 'item', type: 'text', required: true }] },
    { name: 'projects', type: 'relationship', relationTo: 'projects', hasMany: true },
  ],
  hooks: revalidateHooks,
}
