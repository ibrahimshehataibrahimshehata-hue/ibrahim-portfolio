import type { GlobalConfig } from 'payload'

import { isLoggedIn } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Pages', livePreview: { url: '/preview-mode?path=%2Fabout' }, preview: () => '/preview-mode?path=%2Fabout' },
  versions: { drafts: true },
  access: { read: () => true, update: isLoggedIn },
  fields: [
    { name: 'headline', type: 'text', localized: true },
    { name: 'body', type: 'richText', localized: true },
    {
      name: 'education',
      type: 'array',
      localized: true,
      fields: [
        { name: 'qualification', type: 'text', required: true },
        { type: 'row', fields: [{ name: 'institution', type: 'text' }, { name: 'year', type: 'text' }] },
      ],
    },
    { name: 'languages', type: 'array', localized: true, fields: [{ type: 'row', fields: [{ name: 'language', type: 'text', required: true }, { name: 'level', type: 'text' }] }] },
    { name: 'approach', type: 'array', localized: true, label: 'How I work', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }] },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
