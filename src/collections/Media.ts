import { APIError, type CollectionConfig } from 'payload'

import { approvedMediaOrLoggedIn, isLoggedIn, isOwner } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import {
  blurPlaceholder,
  dHash,
  hammingDistance,
  NEAR_DUPLICATE_THRESHOLD,
  sha256,
  takenAt,
} from '../lib/imageFingerprint'
import { importGoogle } from '../endpoints/importGoogle'
import { photoActivities } from '../lib/options'

const webp = (quality: number) => ({ format: 'webp' as const, options: { quality } })
const avif = (quality: number) => ({ format: 'avif' as const, options: { quality } })

/**
 * Photos. Every upload lands in the private inbox. Visitors can only load a photo
 * (or any of its resized copies) once its status is "approved".
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: {
    useAsTitle: 'caption',
    defaultColumns: ['filename', 'caption', 'status', 'project', 'activity', 'possibleDuplicateOf'],
    listSearchableFields: ['caption', 'alt', 'filename', 'sourceFolder'],
    group: 'Photos and files',
    description: 'New uploads stay private until you approve them. Use the Photo inbox to sort them in bulk.',
  },
  access: {
    read: approvedMediaOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isOwner,
  },
  endpoints: [importGoogle],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    // The stored original is re-encoded: max 2560 px, metadata (GPS, camera) removed.
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    formatOptions: webp(84),
    focalPoint: true,
    crop: false,
    imageSizes: [
      { name: 'thumb', width: 480, formatOptions: webp(72), withoutEnlargement: true },
      { name: 'card', width: 960, formatOptions: webp(78), withoutEnlargement: true },
      { name: 'large', width: 1920, formatOptions: webp(80), withoutEnlargement: true },
      { name: 'cardAvif', width: 960, formatOptions: avif(55), withoutEnlargement: true },
      { name: 'largeAvif', width: 1920, formatOptions: avif(55), withoutEnlargement: true },
    ],
    adminThumbnail: 'thumb',
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'inbox',
      index: true,
      options: [
        { label: 'Inbox (private)', value: 'inbox' },
        { label: 'Approved for the website', value: 'approved' },
        { label: 'Rejected (never publish)', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      admin: { description: 'Shown under the photo: activity, place, date.' },
    },
    {
      name: 'alt',
      type: 'text',
      localized: true,
      admin: { description: 'Describes the photo for screen readers and search engines. Uses the caption if empty.' },
    },
    { name: 'project', type: 'relationship', relationTo: 'projects', index: true, admin: { position: 'sidebar' } },
    { name: 'activity', type: 'select', options: [...photoActivities], index: true, admin: { position: 'sidebar' } },
    {
      name: 'sensitive',
      type: 'checkbox',
      label: 'Shows drawings, documents, faces or client signage',
      admin: { position: 'sidebar', description: 'Flagged photos cannot be approved until this is cleared.' },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'upload',
      options: [
        { label: 'Direct upload', value: 'upload' },
        { label: 'Google Drive', value: 'google-drive' },
        { label: 'Google Photos', value: 'google-photos' },
        { label: 'Email attachment', value: 'email' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'sourceFolder', type: 'text', admin: { position: 'sidebar', description: 'Folder name from a folder upload.' } },
    { name: 'takenAt', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayOnly' } } },
    {
      name: 'possibleDuplicateOf',
      type: 'relationship',
      relationTo: 'media',
      admin: { position: 'sidebar', readOnly: true, description: 'A visually near-identical photo already in the library.' },
    },
    { name: 'sha256', type: 'text', index: true, admin: { hidden: true } },
    { name: 'phash', type: 'text', index: true, admin: { hidden: true } },
    { name: 'blurDataURL', type: 'text', admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, operation, originalDoc }) => {
        if (data.status === 'approved' && (data.sensitive ?? originalDoc?.sensitive)) {
          throw new APIError('This photo is flagged as showing sensitive content. Clear the flag before approving it.', 400, undefined, true)
        }
        const file = req.file
        if (!file?.data) return data

        const hash = sha256(file.data)
        const exact = await req.payload.find({
          collection: 'media',
          where: { sha256: { equals: hash }, ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}) },
          limit: 1,
          depth: 0,
          overrideAccess: true,
          req,
        })
        if (exact.docs[0]) {
          throw new APIError(`Already in the library as photo #${exact.docs[0].id} (identical file).`, 409, { duplicateOf: exact.docs[0].id }, true)
        }

        const [phash, blur, taken] = await Promise.all([dHash(file.data), blurPlaceholder(file.data), takenAt(file.data)])
        data.sha256 = hash
        data.phash = phash
        data.blurDataURL = blur
        if (taken && !data.takenAt) data.takenAt = taken

        // Near-duplicates: compare with every stored fingerprint (cheap at portfolio scale).
        const others = await req.payload.find({
          collection: 'media',
          where: { phash: { exists: true }, ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}) },
          select: { phash: true },
          pagination: false,
          depth: 0,
          overrideAccess: true,
          req,
        })
        let best: { id: number | string; d: number } | undefined
        for (const o of others.docs as Array<{ id: number | string; phash?: string | null }>) {
          if (!o.phash) continue
          const d = hammingDistance(phash, o.phash)
          if (d <= NEAR_DUPLICATE_THRESHOLD && (!best || d < best.d)) best = { id: o.id, d }
        }
        data.possibleDuplicateOf = best?.id ?? null
        if (operation === 'create') data.status = data.status === 'rejected' ? 'rejected' : 'inbox'
        return data
      },
    ],
    ...revalidateHooks,
  },
}
