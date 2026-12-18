import type { GlobalConfig } from 'payload'

import { isLoggedIn } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: { group: 'Pages', livePreview: { url: '/preview-mode?path=%2F' }, preview: () => '/preview-mode?path=%2F' },
  versions: { drafts: true },
  access: { read: () => true, update: isLoggedIn },
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Oil & Gas · Power Generation · Pipelines' },
    { name: 'intro', type: 'textarea', required: true },
    {
      name: 'stats',
      type: 'array',
      maxRows: 4,
      admin: { description: 'Counters under the introduction. Use only figures you can stand behind.' },
      fields: [
        { type: 'row', fields: [
          { name: 'value', type: 'number', required: true },
          { name: 'suffix', type: 'text', admin: { description: 'e.g. +' } },
        ] },
        { name: 'label', type: 'text', required: true },
      ],
    },
    { name: 'selectedClients', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    { name: 'materials', type: 'text' },
    {
      name: 'capabilities',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
    { name: 'capabilitiesHeading', type: 'text' },
    { name: 'contactHeading', type: 'text' },
    { name: 'contactText', type: 'textarea' },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
