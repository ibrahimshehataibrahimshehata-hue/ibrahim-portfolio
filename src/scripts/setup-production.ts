/**
 * Runs on every production build, after the database migrations (see "vercel-build" in package.json).
 * It does real work only on a brand-new database and is safe to run again:
 *
 * 1. Owner account. If no user exists yet, it creates the owner from ADMIN_EMAIL and ADMIN_PASSWORD,
 *    so the admin sign-up screen is never open on the live site. With neither set on an empty
 *    database, the build stops instead of going live without an owner.
 * 2. Content. If no projects exist yet, it loads the confirmed content (seed, CV, YouTube) and
 *    publishes what the owner has already approved: the 8 CV projects, experience, certificates,
 *    skills, the About and Home pages, and the 14 engineering videos. Placeholder profiles stay
 *    drafts. Photos and the CV file are uploaded and approved by the owner in the admin.
 */
import { getPayload, type CollectionSlug, type GlobalSlug, type Payload } from 'payload'

import config from '../payload.config'
import { applyCredentialUpdates } from './credentials-update'
import { applyExperienceDateUpdates } from './experience-dates-update'
import { run as importCv } from './import-cv'
import { run as importYoutube } from './import-youtube'
import { run as seed } from './seed'

const context = { disableRevalidate: true }

async function ensureOwner(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
  if (totalDocs > 0) return
  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    throw new Error('No admin account exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in the hosting settings, then deploy again.')
  }
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.')
  await payload.create({ collection: 'users', context, overrideAccess: true, data: { email, password, name: 'Ibrahim Shehata', role: 'owner' } })
  payload.logger.info(`Owner account created for ${email}. You can now remove ADMIN_PASSWORD from the hosting settings.`)
}

/** Publishes the latest saved version of every document (drafts are saved as versions, not on the document). */
async function publishAll(payload: Payload, collection: CollectionSlug, extra: Record<string, unknown> = {}) {
  const { docs } = await payload.find({ collection, draft: true, limit: 500, depth: 0, overrideAccess: true })
  for (const d of docs) {
    const { id, createdAt: _c, updatedAt: _u, ...data } = d as unknown as Record<string, unknown>
    await payload.update({ collection, id: id as number, context, overrideAccess: true, depth: 0, data: { ...data, ...extra, _status: 'published' } as never })
  }
  return docs.length
}

async function publishGlobal(payload: Payload, slug: GlobalSlug) {
  const g = (await payload.findGlobal({ slug, draft: true, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>
  const { id: _i, createdAt: _c, updatedAt: _u, globalType: _g, ...data } = g
  await payload.updateGlobal({ slug, context, overrideAccess: true, depth: 0, data: { ...data, _status: 'published' } as never })
}

async function loadContent(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'projects', overrideAccess: true })
  if (totalDocs > 0) {
    payload.logger.info('Content already loaded: nothing to do.')
    return
  }
  await seed(payload)
  await importCv(payload)
  await importYoutube(payload)
  // Owner approvals given before launch: all 8 projects may be named publicly, the CV content and the 14 videos may be published.
  const projects = await publishAll(payload, 'projects', { publicationCleared: true })
  const counts = {
    projects,
    experience: await publishAll(payload, 'experience'),
    certificates: await publishAll(payload, 'certificates'),
    skills: await publishAll(payload, 'skills'),
    videos: await publishAll(payload, 'videos'),
  }
  await publishGlobal(payload, 'home-page')
  await publishGlobal(payload, 'about-page')
  await applyCredentialUpdates(payload)
  await applyExperienceDateUpdates(payload)
  payload.logger.info(`Content loaded and published: ${JSON.stringify(counts)}.`)
}

const payload = await getPayload({ config })
try {
  await ensureOwner(payload)
  await loadContent(payload)
  process.exit(0)
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
}
