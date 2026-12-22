import { APIError, type CollectionConfig } from 'payload'

import { isLoggedIn, isOwner, publishedOrLoggedIn } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import { youtubeId } from '../lib/youtube'
import { videoCategories } from '../lib/options'

export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'playlist', '_status'], group: 'Portfolio' },
  versions: { drafts: true },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isOwner },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'YouTube link',
      admin: { description: 'Paste the video link, e.g. https://www.youtube.com/watch?v=…. Leave empty to use an uploaded video file instead.' },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'video-files',
      label: 'Or upload a video file',
      admin: { description: 'MP4 works on every browser. Used when there is no YouTube link.' },
    },
    { name: 'youtubeId', type: 'text', index: true, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'description', type: 'textarea' },
    { type: 'row', fields: [
      { name: 'category', type: 'select', options: [...videoCategories] },
      { name: 'playlist', type: 'relationship', relationTo: 'playlists' },
      { name: 'episode', type: 'number', min: 1, label: 'Position in playlist', admin: { description: '1 = first. Videos in a playlist are shown in this order.' } },
    ] },
    { name: 'project', type: 'relationship', relationTo: 'projects' },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data.youtubeUrl !== undefined) {
          const url = typeof data.youtubeUrl === 'string' ? data.youtubeUrl.trim() : ''
          if (url) {
            const id = youtubeId(url)
            if (!id) throw new APIError('That does not look like a YouTube video link.', 400, undefined, true)
            data.youtubeId = id
          } else {
            data.youtubeUrl = null
            data.youtubeId = null
          }
        }
        const hasYouTube = data.youtubeId ?? (data.youtubeUrl === undefined ? originalDoc?.youtubeId : null)
        const hasFile = data.file !== undefined ? data.file : originalDoc?.file
        if (!hasYouTube && !hasFile) throw new APIError('Add a YouTube link or upload a video file.', 400, undefined, true)
        return data
      },
    ],
    ...revalidateHooks,
  },
}
