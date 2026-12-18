import type { Field } from 'payload'

export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'Search engines and sharing',
  admin: { description: 'Optional. Leave empty to use the title and summary.' },
  fields: [
    { name: 'metaTitle', type: 'text', maxLength: 70 },
    { name: 'metaDescription', type: 'textarea', maxLength: 170 },
    { name: 'shareImage', type: 'upload', relationTo: 'media' },
  ],
}
