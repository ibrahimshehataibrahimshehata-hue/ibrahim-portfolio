import type { GlobalConfig } from 'payload'

import { isLoggedIn, isOwnerField } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isLoggedIn },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            { type: 'row', fields: [
              { name: 'name', type: 'text', required: true, defaultValue: 'Ibrahim Shahata' },
              { name: 'jobTitle', type: 'text', required: true, localized: true, defaultValue: 'Mechanical Construction Engineer' },
            ] },
            { name: 'specialty', type: 'text', localized: true, defaultValue: 'Piping & Pipeline Specialist' },
            { name: 'portrait', type: 'upload', relationTo: 'media', admin: { description: 'Professional portrait. It must be approved in the Photos library to appear.' } },
            { name: 'currentCv', type: 'upload', relationTo: 'documents', label: 'Current CV', admin: { description: 'Every "Download CV" button serves this file. It must be approved for publication.' } },
            { name: 'metaDescription', type: 'textarea', localized: true, maxLength: 170, admin: { description: 'Default description for search engines.' } },
            { name: 'shareImage', type: 'upload', relationTo: 'media', admin: { description: 'Default image when the site is shared. A branded image is generated if empty.' } },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'publicEmail', type: 'email' },
            { type: 'row', fields: [
              { name: 'phone', type: 'text' },
              { name: 'whatsapp', type: 'text', admin: { description: 'International format, e.g. +9665…' } },
            ] },
            { name: 'location', type: 'text', localized: true, admin: { description: 'City and country you want shown, e.g. "Al Khobar, Saudi Arabia"' } },
            { name: 'responseTime', type: 'text', localized: true, admin: { description: 'e.g. "two working days". Leave empty to hide.' } },
            { name: 'notificationEmail', type: 'email', admin: { description: 'Private: where contact-form messages are emailed. Never shown.' }, access: { read: isOwnerField, update: isOwnerField } },
          ],
        },
        {
          label: 'Video channel',
          fields: [{ name: 'youtubeChannelUrl', type: 'text', admin: { description: 'Your YouTube channel link.' } }],
        },
        {
          label: 'Analytics',
          description: 'Off until you switch it on. Visitors are asked for consent before anything loads.',
          fields: [
            { name: 'analyticsEnabled', type: 'checkbox', defaultValue: false, access: { update: isOwnerField } },
            { name: 'gaMeasurementId', type: 'text', label: 'Google Analytics 4 measurement ID', admin: { description: 'Starts with G-' }, access: { update: isOwnerField } },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
