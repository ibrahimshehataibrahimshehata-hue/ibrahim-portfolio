import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { seoFields } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'
import { countries, projectCategories } from '../lib/options'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'country', 'featured', '_status', 'updatedAt'],
    group: 'Portfolio',
    preview: (doc) => (doc?.slug ? `/preview-mode?path=${encodeURIComponent(`/projects/${doc.slug}`)}` : null),
    livePreview: { url: ({ data }) => `/preview-mode?path=${encodeURIComponent(data?.slug ? `/projects/${data.slug}` : '/projects')}` },
  },
  versions: { drafts: true, maxPerDoc: 30 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Summary',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true, label: 'Project name' },
            {
              name: 'headline',
              type: 'text',
              localized: true,
              label: 'Outcome headline',
              admin: { description: 'What was achieved, e.g. "Installed and hydrotested the plant piping for…". Shown as the page title.' },
            },
            { name: 'summary', type: 'textarea', localized: true, admin: { description: 'One or two sentences for cards and search results.' } },
            {
              type: 'row',
              fields: [
                { name: 'city', type: 'text', localized: true },
                { name: 'country', type: 'select', options: [...countries], index: true },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'client', type: 'text', index: true },
                { name: 'mainContractor', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'startDate', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' } } },
                { name: 'endDate', type: 'date', admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMM yyyy' }, description: 'Leave empty if ongoing.' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'projectType', type: 'text', localized: true, admin: { description: 'e.g. Gas processing plant, combined-cycle power plant' } },
                { name: 'position', type: 'text', localized: true, label: 'My position' },
              ],
            },
            { name: 'categories', type: 'select', hasMany: true, options: [...projectCategories], index: true },
            { name: 'heroImage', type: 'upload', relationTo: 'media', admin: { description: 'Only approved photos appear on the website.' } },
          ],
        },
        {
          label: 'Story',
          fields: [
            { name: 'overview', type: 'richText', localized: true },
            { name: 'scope', type: 'array', localized: true, labels: { singular: 'Scope item', plural: 'Scope of work' }, fields: [{ name: 'item', type: 'text', required: true }] },
            { name: 'responsibilities', type: 'array', localized: true, fields: [{ name: 'item', type: 'text', required: true }] },
            {
              name: 'delivered',
              type: 'array',
              localized: true,
              label: 'What I delivered',
              admin: { description: 'Headline blocks. Enter quantities only if you can confirm them.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', admin: { description: 'e.g. 42,000' } },
                    { name: 'unit', type: 'text', admin: { description: 'e.g. inch-dia installed' } },
                  ],
                },
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
            { name: 'activities', type: 'array', localized: true, label: 'Construction activities', fields: [{ name: 'item', type: 'text', required: true }] },
            {
              name: 'challenges',
              type: 'array',
              localized: true,
              label: 'Challenges and solutions',
              fields: [
                { name: 'challenge', type: 'text', required: true },
                { name: 'solution', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Photos, videos, documents',
          fields: [
            { name: 'gallery', type: 'relationship', relationTo: 'media', hasMany: true, admin: { description: 'Drag to reorder. Unapproved photos are skipped on the website.' } },
            {
              name: 'beforeAfter',
              type: 'array',
              label: 'Before and after',
              fields: [
                { type: 'row', fields: [
                  { name: 'before', type: 'upload', relationTo: 'media', required: true },
                  { name: 'after', type: 'upload', relationTo: 'media', required: true },
                ] },
                { name: 'caption', type: 'text', localized: true },
              ],
            },
            { name: 'videos', type: 'relationship', relationTo: 'videos', hasMany: true },
            { name: 'documents', type: 'relationship', relationTo: 'documents', hasMany: true, admin: { description: 'Only documents approved for publication are offered to visitors.' } },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'publicationCleared',
      type: 'checkbox',
      label: 'Cleared for publication',
      admin: { position: 'sidebar', description: 'Confirm the client and employer allow this project to be shown. Required before publishing.' },
    },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar', description: 'Show on the homepage.' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar', description: 'Lower numbers appear first.' } },
    { name: 'related', type: 'relationship', relationTo: 'projects', hasMany: true, admin: { position: 'sidebar' } },
    seoFields,
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const cleared = data.publicationCleared ?? originalDoc?.publicationCleared
        if (data._status === 'published' && !cleared) {
          throw new APIError('Tick "Cleared for publication" before publishing this project.', 400, undefined, true)
        }
        return data
      },
    ],
    ...revalidateHooks,
  },
}
