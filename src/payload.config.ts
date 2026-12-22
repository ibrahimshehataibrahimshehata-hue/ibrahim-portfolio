import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Certificates } from './collections/Certificates'
import { Documents } from './collections/Documents'
import { Experience } from './collections/Experience'
import { Media } from './collections/Media'
import { Messages } from './collections/Messages'
import { Playlists } from './collections/Playlists'
import { Profiles } from './collections/Profiles'
import { Projects } from './collections/Projects'
import { Skills } from './collections/Skills'
import { Users } from './collections/Users'
import { VideoFiles } from './collections/VideoFiles'
import { Videos } from './collections/Videos'
import { AboutPage } from './globals/AboutPage'
import { HomePage } from './globals/HomePage'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const secret = process.env.PAYLOAD_SECRET
if (!secret && process.env.NODE_ENV === 'production') throw new Error('PAYLOAD_SECRET must be set')

// File storage: Vercel Blob when its token is set (the free hosting setup), otherwise any
// S3-compatible bucket when configured, otherwise local disk. Either way files are served through
// Payload, so the approval rules apply to every download; stored file names get a random suffix so
// the storage addresses cannot be guessed.
const blobToken = process.env.BLOB_READ_WRITE_TOKEN
const useS3 = !blobToken && Boolean(process.env.S3_BUCKET)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    avatar: 'default', // no Gravatar: avoids sending a hash of the login email to a third party
    user: Users.slug,
    meta: { titleSuffix: ' · Portfolio admin' },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeDashboard: ['/components/admin/DashboardIntro#DashboardIntro'],
      afterNavLinks: ['/components/admin/InboxNavLink#InboxNavLink'],
      views: {
        inbox: { Component: '/components/admin/InboxView#InboxView', path: '/inbox' },
      },
    },
    livePreview: {
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Projects, Experience, Certificates, Skills, Videos, VideoFiles, Playlists, Profiles, Media, Documents, Messages, Users],
  globals: [SiteSettings, HomePage, AboutPage],
  editor: lexicalEditor(),
  secret: secret || 'dev-only-secret-change-me',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || '' },
    // Development syncs the schema automatically; production uses committed migrations.
    push: process.env.NODE_ENV !== 'production' && !process.env.VERCEL,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
  sharp,
  plugins: blobToken
    ? [vercelBlobStorage({ collections: { media: true, documents: true }, token: blobToken, addRandomSuffix: true }),
        // Video files go straight from the browser to Blob storage, so they are not capped by
        // Vercel's 4.5 MB request limit. Only signed-in users can get an upload token. Photos and
        // documents keep uploading through the server, where their checks (duplicates, EXIF) run.
        vercelBlobStorage({ collections: { 'video-files': true }, token: blobToken, addRandomSuffix: true, clientUploads: true }),]
    : useS3
    ? [
        s3Storage({
          collections: { media: true, documents: true, 'video-files': true },
          bucket: process.env.S3_BUCKET as string,
          config: {
            endpoint: process.env.S3_ENDPOINT,
            region: process.env.S3_REGION || 'auto',
            forcePathStyle: true,
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
            },
          },
        }),
      ]
    : [],
})
