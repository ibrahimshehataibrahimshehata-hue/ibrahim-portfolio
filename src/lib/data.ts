import type { Where } from 'payload'
import { cache } from 'react'

import type { Certificate, Document, Experience, Media, Playlist, Profile, Project, Skill, Video } from '../payload-types'
import { getClient, queryOptions } from './payload'

export type Img = Media
const PUBLISHED: Where = { _status: { equals: 'published' } }

/** A populated, approved photo, or null (unapproved relations come back as bare ids). */
export function asImage(v: unknown): Img | null {
  if (!v || typeof v !== 'object') return null
  const m = v as Img
  return m.status === 'approved' && m.url ? m : null
}
export function asDocument(v: unknown): Document | null {
  if (!v || typeof v !== 'object') return null
  const d = v as Document
  return d.approvedForPublication && d.url ? d : null
}
export const images = (list: unknown): Img[] => (Array.isArray(list) ? list.map(asImage).filter((x): x is Img => !!x) : [])

async function opts() {
  const o = await queryOptions()
  return { ...o, where: o.draft ? undefined : PUBLISHED }
}

export const getSettings = cache(async () => {
  const payload = await getClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false })
})

export const getHome = cache(async () => {
  const payload = await getClient()
  const o = await queryOptions()
  return payload.findGlobal({ slug: 'home-page', depth: 1, overrideAccess: false, draft: o.draft, user: o.user })
})

export const getAbout = cache(async () => {
  const payload = await getClient()
  const o = await queryOptions()
  return payload.findGlobal({ slug: 'about-page', depth: 1, overrideAccess: false, draft: o.draft, user: o.user })
})

export const getProjects = cache(async (): Promise<Project[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  const res = await payload.find({ collection: 'projects', ...o, where, depth: 1, pagination: false, sort: ['order', '-startDate'] })
  return res.docs
})

export const getProject = cache(async (slug: string): Promise<Project | null> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  const res = await payload.find({
    collection: 'projects',
    ...o,
    where: { and: [{ slug: { equals: slug } }, ...(where ? [where] : [])] },
    depth: 2,
    limit: 1,
  })
  return res.docs[0] ?? null
})

export const getExperience = cache(async (): Promise<Experience[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  const res = await payload.find({ collection: 'experience', ...o, where, depth: 1, pagination: false, sort: '-startDate' })
  return res.docs
})

export const getCertificates = cache(async (): Promise<Certificate[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  const res = await payload.find({ collection: 'certificates', ...o, where, depth: 1, pagination: false, sort: ['order', '-issueDate'] })
  return res.docs.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
})

export const getCertificate = cache(async (slug: string): Promise<Certificate | null> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  const res = await payload.find({ collection: 'certificates', ...o, where: { and: [{ slug: { equals: slug } }, ...(where ? [where] : [])] }, depth: 1, limit: 1 })
  return res.docs[0] ?? null
})

export const getSkills = cache(async (): Promise<Skill[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  return (await payload.find({ collection: 'skills', ...o, where, pagination: false, sort: 'order' })).docs
})

export const getVideos = cache(async (): Promise<Video[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  return (await payload.find({ collection: 'videos', ...o, where, depth: 1, pagination: false, sort: '-publishedAt' })).docs
})

/** Published videos linked to a project, newest first. */
export const getProjectVideos = cache(async (projectId: number): Promise<Video[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  return (
    await payload.find({
      collection: 'videos',
      ...o,
      where: { and: [{ project: { equals: projectId } }, ...(where ? [where] : [])] },
      depth: 1,
      pagination: false,
      sort: '-publishedAt',
    })
  ).docs
})

export const getPlaylists = cache(async (): Promise<Playlist[]> => {
  const payload = await getClient()
  return (await payload.find({ collection: 'playlists', overrideAccess: false, pagination: false, sort: 'order' })).docs
})

export const getProfiles = cache(async (): Promise<Profile[]> => {
  const payload = await getClient()
  const { where, ...o } = await opts()
  return (await payload.find({ collection: 'profiles', ...o, where, pagination: false, sort: 'order' })).docs.filter((p) => !!p.url)
})

export const getGalleryPhotos = cache(async (): Promise<Img[]> => {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'media',
    overrideAccess: false,
    where: { status: { equals: 'approved' } },
    depth: 1,
    pagination: false,
    sort: '-takenAt',
  })
  // Only photos attached to a published project (or no project) are shown in the public gallery.
  const published = new Set((await getProjects()).map((p) => p.id))
  // The owner's portrait is a profile photo, not a site photo.
  const s = await getSettings()
  const portraitId = s.portrait && typeof s.portrait === 'object' ? s.portrait.id : s.portrait
  return res.docs.filter((m) => {
    if (m.id === portraitId) return false
    const proj = m.project && typeof m.project === 'object' ? m.project.id : m.project
    return !proj || published.has(proj as number)
  })
})

/** Approved photos assigned to a project in the Photo inbox, oldest shot first. */
export const getProjectPhotos = cache(async (projectId: number): Promise<Img[]> => {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'media',
    overrideAccess: false,
    where: { and: [{ status: { equals: 'approved' } }, { project: { equals: projectId } }] },
    depth: 0,
    pagination: false,
    sort: 'takenAt',
  })
  return images(res.docs)
})

export async function getCvUrl(): Promise<string | null> {
  const s = await getSettings()
  return asDocument(s.currentCv)?.url ?? null
}
