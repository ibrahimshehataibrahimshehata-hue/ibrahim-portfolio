/**
 * Certificate details taken from the owner's own documents (December 2026), applied and published:
 * - CSWIP 3.1: number and expiry from TWI's verification record.
 * - API 570: the document is a 40-hour preparation course by Inspection Academy, not API's own
 *   certification, so it is listed as training (owner's decision).
 * - New: Saudi Council of Engineers membership, Primavera P6 and PMP preparation courses
 *   (Engineering Tracks, with the verification links printed on the certificates as QR codes).
 * - Site description and About text no longer say "API 570 certified".
 * Never published: date of birth, TWI candidate number, passport, ID or reference-letter scans.
 *
 * Runs from a database migration (live site) and from setup-production.ts (new database).
 * Safe to run more than once.
 */
import type { Payload, PayloadRequest } from 'payload'

const context = { disableRevalidate: true }

type Cert = {
  name: string
  previousNames?: string[]
  issuer: string
  category: 'professional' | 'welding-inspection' | 'hse' | 'project-management' | 'technical' | 'software' | 'other'
  issueDate?: string
  expiryDate?: string
  certificateNumber?: string
  showNumber?: boolean
  verifyUrl?: string
  description?: string
  order: number
}

export const credentials: Cert[] = [
  {
    name: 'CSWIP 3.1 Welding Inspector',
    issuer: 'TWI',
    category: 'welding-inspection',
    expiryDate: '2030-09-25T12:00:00.000Z',
    certificateNumber: '670432',
    showNumber: true,
    verifyUrl: 'https://www.cswip.com/verification',
    description:
      'Certificate No. 670432, valid until 25 September 2030. Employers can confirm it on TWI’s official CSWIP verification page; TWI also asks for the holder’s date of birth, which I share on request.',
    order: 1,
  },
  {
    name: 'Saudi Council of Engineers – Engineer (Mechanical Engineering)',
    issuer: 'Saudi Council of Engineers (SCE)',
    category: 'professional',
    expiryDate: '2027-05-29T12:00:00.000Z',
    certificateNumber: '1144399',
    showNumber: true,
    description: 'Professional membership as Engineer, classification Engineering, specialization Mechanical Engineering. Membership No. 1144399.',
    order: 10,
  },
  {
    name: 'API 570 Piping Inspector – preparation course',
    previousNames: ['API 570 Piping Inspector'],
    issuer: 'Inspection Academy',
    category: 'technical',
    issueDate: '2022-09-17T12:00:00.000Z',
    certificateNumber: '00180 IA-2022',
    showNumber: true,
    description:
      '40-hour online preparation course covering API 570, API RP 571, 574, 577 and 578, ASME Section V and IX, ASME B31.3 and ASME B16.5.',
    order: 20,
  },
  {
    name: 'Oracle Primavera P6 Fundamentals',
    issuer: 'Engineering Tracks',
    category: 'software',
    issueDate: '2024-01-15T12:00:00.000Z',
    certificateNumber: 'C30CA-B7AAE',
    showNumber: true,
    verifyUrl:
      'https://engineering-tracks.com/certifications/certifications/courses.php?code=c30ca4400db3c72274c8ad819f688c21-84438b7aae55a0638073ef798e50b4ef-',
    description: '25 contact hours, 14 December 2023 to 15 January 2024.',
    order: 40,
  },
  {
    name: 'Project Management Professional (PMP) – preparation course',
    issuer: 'Engineering Tracks',
    category: 'project-management',
    issueDate: '2023-02-19T12:00:00.000Z',
    certificateNumber: 'C30CA-E3B05',
    showNumber: true,
    verifyUrl:
      'https://engineering-tracks.com/certifications/certifications/courses.php?code=c30ca4400db3c72274c8ad819f688c21-90794e3b050f815354e3e29e977a88ab-8985de41b73040302bb4b2bcd20c6989',
    description: '35 contact hours, 18 January to 19 February 2023.',
    order: 50,
  },
]

export const metaDescription =
  'Senior Mechanical Construction Engineer: 9+ years on piping, pipeline, refinery and power projects in Saudi Arabia, Egypt and Iraq. CSWIP 3.1 certified Welding Inspector.'

const oldAboutSentence = 'I work to ASME and API standards and hold API 570 and CSWIP 3.1 certifications.'
export const aboutSentence =
  'I work to ASME and API standards, hold the CSWIP 3.1 Welding Inspector certification and am registered with the Saudi Council of Engineers.'

export async function applyCredentialUpdates(payload: Payload, req?: PayloadRequest) {
  const base = { context, overrideAccess: true, depth: 0, ...(req ? { req } : {}) }
  const { totalDocs } = await payload.count({ collection: 'projects', overrideAccess: true, ...(req ? { req } : {}) })
  if (totalDocs === 0) return false // new database: setup-production.ts runs this after loading the content

  for (const { previousNames = [], ...c } of credentials) {
    const found = await payload.find({
      collection: 'certificates',
      where: { name: { in: [c.name, ...previousNames] } },
      draft: true,
      limit: 1,
      ...base,
    })
    const data = { ...c, _status: 'published' as const }
    if (found.docs[0]) await payload.update({ collection: 'certificates', id: found.docs[0].id, data, ...base })
    else await payload.create({ collection: 'certificates', data, ...base })
  }

  const settings = await payload.findGlobal({ slug: 'site-settings', ...base })
  if (settings.metaDescription?.includes('API 570')) {
    await payload.updateGlobal({ slug: 'site-settings', data: { metaDescription }, ...base })
  }

  const about = (await payload.findGlobal({ slug: 'about-page', draft: true, ...base })) as unknown as Record<string, unknown>
  const body = JSON.stringify(about.body ?? null)
  if (body.includes(oldAboutSentence)) {
    const { id: _i, createdAt: _c, updatedAt: _u, globalType: _g, ...data } = about
    await payload.updateGlobal({
      slug: 'about-page',
      data: { ...data, body: JSON.parse(body.replace(oldAboutSentence, aboutSentence)), _status: 'published' } as never,
      ...base,
    })
  }
  payload.logger.info(`Credentials updated: ${credentials.length} certificates and memberships published.`)
  return true
}
