import type { CollectionConfig } from 'payload'

import { isLoggedIn, isOwner } from '../access'

/**
 * Video files uploaded straight to the site (not YouTube). Attach one to an entry in Videos to
 * show it; a file on its own is not listed anywhere. On Vercel the browser sends the file
 * directly to Blob storage, so large files are not limited by the server's request size.
 */
export const VideoFiles: CollectionConfig = {
  slug: 'video-files',
  labels: { singular: 'Video file', plural: 'Video files' },
  admin: { group: 'Portfolio', defaultColumns: ['filename', 'filesize', 'createdAt'] },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  upload: { mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },
  fields: [
    { name: 'note', type: 'text', admin: { description: 'Private note, never shown on the site.' } },
  ],
}
