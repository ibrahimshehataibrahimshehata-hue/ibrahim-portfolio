/**
 * Fills a TEST database with obviously fake sample content ("[Sample]") for automated checks.
 * Refuses to run against any database whose name does not end in _test.
 *   DATABASE_URL=postgres://…/portfolio_test npx payload run tests/fixtures/sample.ts
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

const assert = (cond: unknown, msg: string) => {
  if (!cond) throw new Error(`CHECK FAILED: ${msg}`)
  console.log(`ok - ${msg}`)
}

async function img(seed: number, w = 1600, h = 1200) {
  const hue = (seed * 47) % 360
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},45%,35%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},50%,65%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><rect x="${(seed * 131) % (w - 400)}" y="${h / 3}" width="400" height="120" fill="#e2582c"/><text x="60" y="140" font-size="110" font-family="sans-serif" fill="#fff">SAMPLE ${seed}</text></svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer()
}

async function main() {
  if (!/_test(\?|$)/.test(process.env.DATABASE_URL || '')) throw new Error('Refusing: DATABASE_URL must point at a *_test database')
  const payload = await getPayload({ config })
  const ctx = { disableRevalidate: true }

  for (const c of ['projects', 'media', 'certificates', 'videos', 'experience', 'profiles', 'messages', 'users', 'documents'] as const) {
    await payload.delete({ collection: c, where: { id: { exists: true } }, context: ctx })
  }

  const owner = await payload.create({ collection: 'users', data: { email: 'owner@example.test', password: 'test-password-123', name: 'Owner', role: 'editor' } })
  assert(owner.role === 'owner', 'first user automatically becomes owner')

  const editor = await payload.create({ collection: 'users', data: { email: 'editor@example.test', password: 'test-password-123', role: 'editor' }, user: owner, overrideAccess: false })
  let blocked = false
  try {
    await payload.create({ collection: 'users', data: { email: 'x@example.test', password: 'test-password-123', role: 'owner' }, user: editor, overrideAccess: false })
  } catch {
    blocked = true
  }
  assert(blocked, 'an editor cannot create users')

  const upload = async (seed: number, name: string, extra: Record<string, unknown> = {}) => {
    const data = await img(seed)
    return payload.create({ collection: 'media', data: { caption: `[Sample] photo ${seed}`, ...extra } as never, file: { data, mimetype: 'image/jpeg', name, size: data.length }, user: owner, context: ctx })
  }

  const photos = [] as Awaited<ReturnType<typeof upload>>[]
  const acts = ['fabrication', 'installation', 'welding', 'hydrotest', 'steel', 'equipment']
  for (let i = 1; i <= 8; i++) photos.push(await upload(i, `sample-${i}.jpg`, { activity: acts[i % acts.length], status: 'approved' }))
  assert(photos.every((p) => p.status === 'inbox'), 'new uploads always land in the inbox, even if "approved" is sent')
  assert(photos[0].sizes?.largeAvif?.url && photos[0].sizes?.card?.url, 'WebP and AVIF variants are generated')
  assert(photos[0].blurDataURL?.startsWith('data:image/webp'), 'blur placeholder is generated')

  let dup = 0
  try {
    await upload(1, 'copy-of-sample-1.jpg')
  } catch (e) {
    dup = (e as { status?: number }).status ?? -1
  }
  assert(dup === 409, 'an exact duplicate upload is rejected (409)')

  // Same picture, re-encoded at a different size: near-duplicate, flagged not rejected.
  const near = await sharp(await img(2)).resize(1200).jpeg({ quality: 70 }).toBuffer()
  const nearDoc = await payload.create({ collection: 'media', data: {} as never, file: { data: near, mimetype: 'image/jpeg', name: 'resized-2.jpg', size: near.length }, user: owner, context: ctx })
  const nearId = typeof nearDoc.possibleDuplicateOf === 'object' ? nearDoc.possibleDuplicateOf?.id : nearDoc.possibleDuplicateOf
  assert(nearId === photos[1].id, 'a resized copy is flagged as a possible duplicate')

  const anonBefore = await payload.find({ collection: 'media', overrideAccess: false })
  assert(anonBefore.totalDocs === 0, 'visitors cannot see photos still in the inbox')

  const sensitive = photos[7]
  await payload.update({ collection: 'media', id: sensitive.id, data: { sensitive: true }, user: owner, context: ctx })
  let sensBlocked = false
  try {
    await payload.update({ collection: 'media', id: sensitive.id, data: { status: 'approved' }, user: owner, context: ctx })
  } catch {
    sensBlocked = true
  }
  assert(sensBlocked, 'a photo flagged sensitive cannot be approved')

  for (const p of photos.slice(0, 7)) await payload.update({ collection: 'media', id: p.id, data: { status: 'approved', alt: `[Sample] site photo ${p.id}` }, user: owner, context: ctx })
  const anonAfter = await payload.find({ collection: 'media', overrideAccess: false })
  assert(anonAfter.totalDocs === 7, 'visitors see exactly the 7 approved photos')

  const base = {
    summary: '[Sample] One-line summary used only for automated tests.',
    country: 'saudi-arabia' as const,
    client: '[Sample client]',
    position: '[Sample position]',
    startDate: '2020-01-01',
    categories: ['oil-gas' as const],
  }
  let notCleared = false
  try {
    await payload.create({ collection: 'projects', data: { ...base, title: '[Sample] Uncleared project', _status: 'published' }, user: owner, context: ctx })
  } catch {
    notCleared = true
  }
  assert(notCleared, 'a project cannot be published until publication is cleared')

  const ids = photos.map((p) => p.id)
  const p1 = await payload.create({
    collection: 'projects',
    data: {
      ...base,
      title: '[Sample] Gas plant piping',
      headline: '[Sample] Installed and hydrotested plant piping',
      city: '[City]',
      endDate: '2022-06-01',
      featured: true,
      publicationCleared: true,
      heroImage: ids[0],
      gallery: [...ids.slice(0, 6), sensitive.id],
      beforeAfter: [{ before: ids[1], after: ids[2], caption: '[Sample] before and after' }],
      scope: [{ item: '[Sample] Piping fabrication and installation' }, { item: '[Sample] Hydrostatic testing' }],
      responsibilities: [{ item: '[Sample] Responsibility one' }],
      delivered: [{ value: '[Qty]', unit: '[unit]', title: 'Piping installation', text: '[Sample]' }],
      activities: [{ item: 'Spool fabrication' }, { item: 'Tie-ins' }],
      challenges: [{ challenge: '[Sample] challenge', solution: '[Sample] solution' }],
      _status: 'published',
    },
    user: owner,
    context: ctx,
  })
  await payload.create({ collection: 'projects', data: { ...base, title: '[Sample] Power plant', categories: ['power-generation'], country: 'egypt', publicationCleared: true, _status: 'published', heroImage: ids[3] }, user: owner, context: ctx })
  await payload.create({ collection: 'projects', data: { ...base, title: '[Sample] Draft pipeline', categories: ['transmission-pipelines'], _status: 'draft' }, user: owner, context: ctx })
  assert(p1.slug === 'sample-gas-plant-piping', 'slug is generated from the title')

  const pub = await payload.find({ collection: 'projects', overrideAccess: false, where: { _status: { equals: 'published' } } })
  assert(pub.totalDocs === 2, 'visitors see only the 2 published projects')
  const all = await payload.find({ collection: 'projects', overrideAccess: false })
  assert(all.totalDocs === 2, 'drafts are hidden from visitors even without a status filter')

  const one = await payload.findByID({ collection: 'projects', id: p1.id, overrideAccess: false, depth: 1 })
  const visible = (one.gallery ?? []).filter((g) => typeof g === 'object')
  assert(visible.length === 6, 'the unapproved photo in a gallery is not populated for visitors')

  await payload.create({ collection: 'experience', data: { position: '[Sample] Mechanical Construction Engineer', employer: '[Sample employer]', startDate: '2019-01-01', country: 'iraq', _status: 'published' }, user: owner, context: ctx })
  await payload.create({ collection: 'certificates', data: { name: '[Sample] HSE course', issuer: '[Issuer]', category: 'hse', issueDate: '2021-03-01', _status: 'published' }, user: owner, context: ctx })
  await payload.create({ collection: 'videos', data: { title: '[Sample] Hydrotest video', youtubeUrl: 'https://youtu.be/aqz-KE-bpKQ', category: 'hydrotest', featured: true, project: p1.id, _status: 'published' }, user: owner, context: ctx })
  let badVideo = false
  try {
    await payload.create({ collection: 'videos', data: { title: 'bad', youtubeUrl: 'https://example.com/x', _status: 'published' }, user: owner, context: ctx })
  } catch {
    badVideo = true
  }
  assert(badVideo, 'a non-YouTube link is rejected')
  await payload.update({ collection: 'projects', id: p1.id, data: { videos: [(await payload.find({ collection: 'videos', limit: 1 })).docs[0].id] }, user: owner, context: ctx })
  await payload.update({ collection: 'profiles', where: { platform: { equals: 'linkedin' } }, data: { url: 'https://www.linkedin.com/in/sample-test', _status: 'published' }, user: owner, context: ctx }).catch(() => undefined)
  await payload.create({ collection: 'profiles', data: { platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/sample-test', _status: 'published' }, user: owner, context: ctx })

  const msgStatus = await payload.find({ collection: 'messages', overrideAccess: false }).then(() => 200, (e) => e.status)
  assert(msgStatus === 403, 'visitors cannot read contact messages (403)')
  const edStatus = await payload.find({ collection: 'messages', overrideAccess: false, user: editor }).then(() => 200, (e) => e.status)
  assert(edStatus === 403, 'editors cannot read contact messages either, only the owner')
  const s = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
  assert(!('notificationEmail' in s) || !s.notificationEmail, 'the private notification email is hidden from visitors')

  console.log('sample data ready')
  process.exit(0)
}

await main()
