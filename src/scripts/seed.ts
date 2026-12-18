/**
 * Seeds ONLY facts already confirmed by the owner (brief and CV): identity, years, countries,
 * clients, CSWIP 3.1, materials, skills and software. Everything else (employers, dates,
 * projects, photos) is entered by the owner in the admin. Safe to run more than once.
 *
 *   npm run seed
 */
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'

const context = { disableRevalidate: true }

export async function run(payload: Payload) {

  await payload.updateGlobal({
    slug: 'site-settings',
    context,
    data: {
      name: 'Ibrahim Shehata',
      jobTitle: 'Senior Mechanical Construction Engineer',
      specialty: 'Piping & Pipeline Specialist',
      youtubeChannelUrl: 'https://www.youtube.com/@ibrahimshehata2047',
      metaDescription:
        'Senior Mechanical Construction Engineer: 9+ years on piping, pipeline, refinery and power projects in Saudi Arabia, Egypt and Iraq. CSWIP 3.1 certified Welding Inspector.',
    },
  })

  await payload.updateGlobal({
    slug: 'home-page',
    context,
    draft: false,
    data: {
      _status: 'published',
      eyebrow: 'Oil & Gas · Power Generation · Pipelines',
      intro:
        'I turn approved drawings into installed, tested and handed-over mechanical systems: workshop fabrication, piping installation, welding coordination and hydrostatic testing, with site teams, subcontractors, clients and consultants working to one plan.',
      stats: [
        { value: 9, suffix: '+', label: 'years in mechanical construction' },
        { value: 3, suffix: '', label: 'countries: Egypt, Iraq, Saudi Arabia' },
        { value: 2, suffix: '', label: 'sectors: Oil & Gas, power generation' },
      ],
      selectedClients: [{ name: 'Saudi Aramco' }, { name: 'SPPC' }],
      materials: 'Carbon steel · Stainless steel · Duplex · Nickel alloys · Cr-Mo',
      capabilitiesHeading: 'From workshop spool to hydrotested line, on live industrial sites',
      capabilities: [
        { title: 'Execution', text: 'Piping and pipeline construction, workshop fabrication, steel structures, mechanical equipment installation' },
        { title: 'Quality and testing', text: 'Welding activities and coordination, hydrostatic testing, CSWIP 3.1 inspection competence' },
        { title: 'Leadership', text: 'Construction planning and execution management, subcontractor management, team leadership, client and consultant coordination' },
        { title: 'Tools', text: 'Primavera P6, AutoCAD, SolidWorks, Microsoft Office' },
      ],
      contactHeading: "Planning a project? Let's talk.",
      contactText: 'For EPC contractors, engineering companies, consultants and recruiters.',
    },
  })

  const skillGroups = [
    { order: 10, title: 'Materials', items: ['Carbon steel', 'Stainless steel', 'Duplex', 'Nickel alloys', 'Cr-Mo piping'] },
    {
      order: 20,
      title: 'Construction and execution',
      items: ['Piping construction', 'Pipeline construction', 'Workshop fabrication', 'Piping installation', 'Steel structures', 'Mechanical equipment installation'],
    },
    { order: 30, title: 'Welding, testing and quality', items: ['Welding activities and coordination', 'Hydrostatic testing', 'CSWIP 3.1 Welding Inspector'] },
    {
      order: 40,
      title: 'Planning and leadership',
      items: ['Construction planning and execution management', 'Subcontractor management', 'Team leadership', 'Client and consultant coordination'],
    },
    { order: 50, title: 'Software', items: ['Primavera P6', 'AutoCAD', 'SolidWorks', 'Microsoft Office'] },
  ]
  for (const g of skillGroups) {
    const existing = await payload.find({ collection: 'skills', where: { title: { equals: g.title } }, limit: 1, draft: true })
    if (existing.docs.length) continue
    await payload.create({
      collection: 'skills',
      context,
      data: { _status: 'published', title: g.title, order: g.order, items: g.items.map((name) => ({ name })) },
    })
  }

  const cswip = await payload.find({ collection: 'certificates', where: { name: { equals: 'CSWIP 3.1 Welding Inspector' } }, limit: 1, draft: true })
  if (!cswip.docs.length) {
    await payload.create({
      collection: 'certificates',
      context,
      data: {
        _status: 'published',
        name: 'CSWIP 3.1 Welding Inspector',
        issuer: 'TWI',
        category: 'welding-inspection',
        pinned: true,
        order: 1,
      },
    })
  }

  const platforms: Array<[string, string]> = [
    ['linkedin', 'LinkedIn'],
    ['gulftalent', 'GulfTalent'],
    ['bayt', 'Bayt.com'],
    ['indeed', 'Indeed'],
    ['naukrigulf', 'Naukrigulf'],
    ['glassdoor', 'Glassdoor'],
    ['youtube', 'YouTube'],
  ]
  for (const [i, [platform, label]] of platforms.entries()) {
    const existing = await payload.find({ collection: 'profiles', where: { platform: { equals: platform } }, limit: 1, draft: true })
    if (existing.docs.length) continue
    // Drafts: they appear on the site once you add your profile link and publish.
    await payload.create({
      collection: 'profiles',
      context,
      draft: true,
      data: { _status: 'draft', platform: platform as never, label, order: (i + 1) * 10 },
    })
  }

  // Profile links the owner has confirmed: published with their address.
  const confirmedLinks: Record<string, string> = {
    linkedin: 'https://www.linkedin.com/in/ibrahim-shehata-b55883151',
    youtube: 'https://www.youtube.com/@ibrahimshehata2047',
  }
  for (const [platform, url] of Object.entries(confirmedLinks)) {
    await payload.update({ collection: 'profiles', where: { platform: { equals: platform } }, context, data: { url, _status: 'published' } })
  }

  payload.logger.info('Seed complete: only confirmed facts (brief and CV) were added.')
}

// Run directly (npm run / payload run); setup-production.ts imports run() instead.
if (process.argv.some((a) => a.endsWith('seed.ts'))) {
  try {
    await run(await getPayload({ config }))
    process.exit(0)
  } catch (e) {
    console.error(e)
    process.exit(1)
  }
}
