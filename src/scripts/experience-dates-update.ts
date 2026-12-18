/**
 * Experience corrections the owner chose after comparing the CV with the reference letters (December 2026):
 * - West Damietta: employer DELTA Contracting (subcontractor to Orascom Construction), Aug 2017 – Jun 2018.
 * - GS E&C: Jul 2018 – Jul 2019.
 * - KAR: KAR Electrical Power Production Trading FZE, Mechanical Engineer, Apr 2021 – Feb 2022.
 * Project dates follow the same corrections. Runs from a database migration (live site) and from
 * setup-production.ts (new database). Safe to run more than once.
 */
import type { CollectionSlug, Payload, PayloadRequest } from 'payload'

const context = { disableRevalidate: true }

const experience = [
  { match: ['Orascom Construction PLC', 'DELTA Contracting (subcontractor to Orascom Construction)'], data: { employer: 'DELTA Contracting (subcontractor to Orascom Construction)', endDate: '2018-06-01T00:00:00.000Z' } },
  { match: ['GS Engineering & Construction (GS E&C)'], data: { startDate: '2018-07-01T00:00:00.000Z' } },
  {
    match: ['KAR Electrical Company', 'KAR Electrical Power Production Trading FZE'],
    data: { employer: 'KAR Electrical Power Production Trading FZE', position: 'Mechanical Engineer', endDate: '2022-02-01T00:00:00.000Z' },
  },
]

const projects = [
  { title: 'West Damietta Combined Cycle Power Plant', data: { endDate: '2018-06-01T00:00:00.000Z' } },
  { title: 'Mostorod Egyptian Refining Project', data: { startDate: '2018-07-01T00:00:00.000Z' } },
  { title: 'Shatt Al-Basrah Power Station', data: { endDate: '2022-02-01T00:00:00.000Z' } },
]

async function patch(payload: Payload, req: PayloadRequest | undefined, collection: CollectionSlug, field: string, values: string[], data: Record<string, unknown>) {
  const base = { context, overrideAccess: true, depth: 0, ...(req ? { req } : {}) }
  const { docs } = await payload.find({ collection, where: { [field]: { in: values } }, draft: true, limit: 5, ...base })
  for (const d of docs) {
    // Publish the latest saved version with the correction (drafts live in versions, not on the document).
    const { id, createdAt: _c, updatedAt: _u, ...current } = d as unknown as Record<string, unknown>
    await payload.update({ collection, id: id as number, data: { ...current, ...data, _status: 'published' } as never, ...base })
  }
  return docs.length
}

export async function applyExperienceDateUpdates(payload: Payload, req?: PayloadRequest) {
  const { totalDocs } = await payload.count({ collection: 'projects', overrideAccess: true, ...(req ? { req } : {}) })
  if (totalDocs === 0) return false // new database: setup-production.ts runs this after loading the content
  let n = 0
  for (const e of experience) n += await patch(payload, req, 'experience', 'employer', e.match, e.data)
  for (const p of projects) n += await patch(payload, req, 'projects', 'title', [p.title], p.data)
  payload.logger.info(`Experience dates updated: ${n} entries.`)
  return true
}
