import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publicDocumentOrLoggedIn } from '../access'
import { revalidateHooks } from '../hooks/revalidate'

/** PDFs and scans: CV versions, certificates, reference letters. Private unless approved. */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'approvedForPublication', 'updatedAt'],
    group: 'Photos and files',
    description: 'Visitors can only open a document once "Approved for publication" is ticked.',
  },
  access: { read: publicDocumentOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  upload: {
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    imageSizes: [{ name: 'preview', width: 900, formatOptions: { format: 'webp', options: { quality: 80 } } }],
    adminThumbnail: 'preview',
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'certificate',
      options: [
        { label: 'CV', value: 'cv' },
        { label: 'Certificate', value: 'certificate' },
        { label: 'Reference or experience letter', value: 'letter' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'approvedForPublication',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Never approve drawings, procedures or client-controlled documents.',
      },
    },
    { name: 'versionLabel', type: 'text', admin: { description: 'For CVs, e.g. "December 2026, Oil & Gas focus".' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Private notes, never shown on the site.' } },
  ],
  hooks: revalidateHooks,
}
