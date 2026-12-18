import type { Field } from 'payload'

export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'Search engines and sharing',
  admin: { description: 'Optional. Leave empty to use the title and summary.' },
  fields: [
    { name: 'metaTitle', type: 'text', localized: true, maxLength: 70 },
    { name: 'metaDescription', type: 'textarea', localized: true, maxLength: 170 },
    { name: 'shareImage', type: 'upload', relationTo: 'media' },
  ],
}
