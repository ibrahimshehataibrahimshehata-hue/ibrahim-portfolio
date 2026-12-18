/**
 * Loads the content of the CV (December 2026 version, approved by the owner) into the CMS as DRAFTS.
 * Nothing here becomes public until the owner reviews and publishes it in the admin.
 * Projects are created with "publication cleared" OFF, so they cannot be published by accident.
 * Personal contact details (phone, home location) are deliberately not copied.
 * Safe to run more than once.
 *
 *   npx payload run src/scripts/import-cv.ts -- /path/to/cv.pdf
 */
import fs from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'

const context = { disableRevalidate: true }

const para = (...texts: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: texts.map((text) => ({
      type: 'paragraph',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      textFormat: 0,
      children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
    })),
  },
})
const items = (list: string[]) => list.map((item) => ({ item }))

type P = {
  key: string
  title: string
  headline: string
  summary: string
  city?: string
  country: 'saudi-arabia' | 'egypt' | 'iraq'
  client?: string
  projectType?: string
  position: string
  startDate?: string
  endDate?: string
  categories: string[]
  scope?: string[]
  responsibilities?: string[]
  delivered?: { value?: string; unit?: string; title: string; text?: string }[]
  activities?: string[]
  order: number
  featured?: boolean
}

const projects: P[] = [
  {
    key: 'sync-condenser',
    title: 'Synchronous Condenser Power Project',
    headline: 'Full mechanical erection scope, from rotating equipment to turnover for commissioning',
    summary: 'Directing the complete mechanical erection scope: rotating equipment, 3 storage tanks, 3 pressure vessels, 6 overhead cranes, process piping, and firefighting and HVAC subcontracts.',
    country: 'saudi-arabia',
    projectType: 'Power systems project (synchronous condenser)',
    position: 'Senior Mechanical Engineer',
    startDate: '2026-07-01',
    categories: ['power-generation', 'equipment-installation', 'mechanical-construction'],
    scope: [
      'Rotating equipment erection, leveling and alignment: pumps, compressors, fin-fan air coolers and a synchronous condenser',
      'Static equipment installation: 3 storage tanks and 3 pressure vessels',
      'Installation of 6 overhead cranes',
      'Process piping and pipe supports, from isometric drawings through mechanical completion',
      'Firefighting and HVAC subcontracts',
    ],
    responsibilities: [
      'Direct erection, leveling and alignment of rotating equipment to manufacturer and project tolerances',
      'Lead installation of static equipment and overhead cranes, sequencing lifts with civil and rigging teams',
      'Manage fabrication and installation of process piping and pipe supports through mechanical completion',
      'Own hydrotest packages, punch-list closure and reinstatement to drive systems to turnover for commissioning',
      'Serve as the mechanical interface between civil, electrical, QA/QC, HSE, engineering and management, resolving clashes early to keep work fronts open',
      'Manage subcontractors REDA FIRE (firefighting systems) and ALZAMEL (HVAC) for progress, quality and interfaces against the master schedule',
    ],
    delivered: [
      { value: '3', unit: 'storage tanks', title: 'Static equipment', text: 'Plus 3 pressure vessels installed' },
      { value: '6', unit: 'overhead cranes', title: 'Crane installation', text: 'Lifts sequenced with civil and rigging teams' },
      { value: '2', unit: 'specialist subcontractors', title: 'Subcontractor management', text: 'Firefighting (REDA FIRE) and HVAC (ALZAMEL)' },
    ],
    activities: ['Equipment setting and alignment', 'Overhead crane installation', 'Piping and pipe supports', 'Hydrotest packages', 'Punch-list closure', 'Reinstatement'],
    order: 10,
    featured: true,
  },
  {
    key: 'pipeline-18-5',
    title: '18.5 km Large-Diameter Pipeline',
    headline: 'Executed 18.5 km of 42-inch and 28-inch pipeline for SPPC and Saudi Aramco',
    summary: '15.5 km of 42" and 3 km of 28" line pipe, with pig launcher and receiver areas, delivered to Saudi Aramco safety and quality standards.',
    country: 'saudi-arabia',
    client: 'SPPC (Saudi Power Procurement Company) and Saudi Aramco',
    projectType: 'Large-diameter pipeline',
    position: 'Senior Mechanical Engineer',
    startDate: '2025-05-01',
    endDate: '2026-07-01',
    categories: ['transmission-pipelines', 'oil-gas', 'steel-structures'],
    scope: ['15.5 km of 42" line pipe', '3 km of 28" line pipe', 'Pig launcher and receiver area piping', 'Associated steel structure installation'],
    responsibilities: [
      'Executed 18.5 km of large-diameter pipeline',
      'Delivered piping for the pig launcher and receiver areas, plus associated steel structure installation',
      'Acted as site interface with SPPC and Saudi Aramco, managing client coordination, inspections and approvals',
      'Enforced Saudi Aramco safety and quality standards across all mechanical and pipeline crews',
    ],
    delivered: [
      { value: '15.5', unit: 'km of 42" pipeline', title: 'Main line' },
      { value: '3', unit: 'km of 28" pipeline', title: 'Second line' },
    ],
    activities: ['Pipeline construction', 'Launcher and receiver piping', 'Steel structure installation', 'Client inspections and approvals'],
    order: 20,
    featured: true,
  },
  {
    key: 'mostorod-emc',
    title: 'Mostorod Refinery: maintenance and modifications',
    headline: 'Piping modifications and critical MOC packages inside an operating refinery',
    summary: 'Maintenance and modification works inside an operating refinery for Egyptian Refining Company (ERC), leading the refinery mechanical workshop. Recognised with ERC’s Key Person Award.',
    city: 'Mostorod',
    country: 'egypt',
    client: 'Egyptian Refining Company (ERC)',
    projectType: 'Refinery maintenance and modifications',
    position: 'Mechanical Piping Engineer',
    startDate: '2022-09-01',
    endDate: '2025-05-01',
    categories: ['refineries', 'workshop-fabrication', 'oil-gas'],
    scope: ['Piping Management of Change (MOC) packages', 'Site modifications in a live plant', 'Refinery mechanical workshop: piping fabrication, turning, milling and machining'],
    responsibilities: [
      'Executed critical piping MOC packages, ensuring engineering, safety and regulatory compliance',
      'Delivered site modifications inside an operating refinery under tight shutdown windows and high-pressure conditions',
      'Led the refinery mechanical workshop for maintenance and modification work',
      'Introduced daily Job Safety Analyses (JSAs) for cutting, welding, hot work and other high-risk activities',
      'Supervised on-site piping installation and modifications to agreed timelines',
    ],
    delivered: [{ title: 'Key Person Award', text: 'Awarded by Egyptian Refining Company (ERC) for outstanding performance' }],
    activities: ['Piping fabrication', 'Machining', 'Live-plant modifications', 'Shutdown work'],
    order: 30,
    featured: true,
  },
  {
    key: 'midor',
    title: 'MIDOR Oil Refinery',
    headline: 'Underground and aboveground piping, and critical piping systems, for the MIDOR refinery',
    summary: 'Fabrication and erection of underground and aboveground piping and steel structure works, then installation of critical piping systems (two assignments with PETROJET).',
    country: 'egypt',
    projectType: 'Oil refinery',
    position: 'Piping Engineer',
    categories: ['refineries', 'oil-gas', 'steel-structures'],
    scope: ['Underground and aboveground piping', 'Steel structure works', 'Critical piping systems'],
    responsibilities: [
      'Managed fabrication and erection of underground and aboveground piping systems to regulatory requirements and project deadlines (Aug 2019 – Apr 2021)',
      'Oversaw steel structure works, maintaining structural integrity and safety standards',
      'Directed the installation of critical piping systems, contributing to completion of the project ahead of schedule (Mar – Sep 2022)',
      'Executed piping fabrication and erection activities, improving site safety and efficiency',
    ],
    order: 40,
  },
  {
    key: 'shatt-al-basrah',
    title: 'Shatt Al-Basrah Power Station',
    headline: 'HRSG and steam turbine piping completed 3 months ahead of schedule',
    summary: 'Installation of HRSG and steam turbine piping systems and complex support structures, finished 3 months early with 100% QC compliance.',
    city: 'Basrah',
    country: 'iraq',
    projectType: 'Power station (HRSG and steam turbine)',
    position: 'Piping Engineer',
    startDate: '2021-07-01',
    endDate: '2022-03-01',
    categories: ['power-generation', 'mechanical-construction'],
    scope: ['HRSG piping', 'Steam turbine piping', 'Complex pipe support structures'],
    responsibilities: [
      'Led installation of HRSG and steam turbine piping systems',
      'Implemented rigorous quality control, achieving 100% compliance with industry standards',
      'Ran daily risk assessments for confined space entry, hot tapping and work at height',
      'Led fabrication and erection of piping systems and complex support structures',
    ],
    delivered: [
      { value: '3', unit: 'months ahead of schedule', title: 'Schedule' },
      { value: '100%', unit: 'QC compliance', title: 'Quality' },
    ],
    order: 50,
    featured: true,
  },
  {
    key: 'rumaila',
    title: 'Rumaila Power Station',
    headline: 'HRSG and steam turbine piping installation',
    summary: 'HRSG and steam turbine piping works at Rumaila Power Station.',
    country: 'iraq',
    projectType: 'Power station (HRSG and steam turbine)',
    position: 'Piping Engineer',
    startDate: '2021-04-01',
    endDate: '2021-07-01',
    categories: ['power-generation'],
    scope: ['HRSG piping', 'Steam turbine piping'],
    order: 60,
  },
  {
    key: 'mostorod-gsec',
    title: 'Mostorod Egyptian Refining Project',
    headline: 'Piping fabrication and installation for the new Mostorod refinery',
    summary: 'Led a team in piping fabrication and installation for Egyptian Refining Company (ERC), and supported the hand-over from construction to commissioning.',
    city: 'Mostorod',
    country: 'egypt',
    client: 'Egyptian Refining Company (ERC)',
    projectType: 'Oil refinery construction',
    position: 'Piping Engineer',
    startDate: '2018-06-01',
    endDate: '2019-07-01',
    categories: ['refineries', 'oil-gas'],
    responsibilities: [
      'Directed a team in the fabrication and installation of piping systems, keeping project milestones on time',
      'Worked with the commissioning team to support a smooth transition from construction to operation',
    ],
    order: 70,
  },
  {
    key: 'west-damietta',
    title: 'West Damietta Combined Cycle Power Plant',
    headline: 'STG and HRSG piping, and firefighting systems',
    summary: 'Fabrication and erection of piping within the steam turbine generator (STG) and HRSG, supporting commissioning, and supervision of firefighting system erection.',
    country: 'egypt',
    projectType: 'Combined cycle power plant',
    position: 'Piping Engineer',
    startDate: '2017-08-01',
    endDate: '2018-07-01',
    categories: ['power-generation'],
    scope: ['STG piping', 'HRSG piping', 'Firefighting systems'],
    responsibilities: [
      'Coordinated fabrication and erection of piping systems within the STG and HRSG, supporting the commissioning process',
      'Supervised erection of firefighting systems to safety protocols and regulatory standards',
    ],
    order: 80,
  },
]

const experience = [
  {
    employer: 'Elsewedy Electric – Power Systems Projects', position: 'Senior Mechanical Engineer', country: 'saudi-arabia', startDate: '2026-07-01', sector: 'Power',
    summary: 'Full mechanical erection scope on a synchronous condenser power project, through to turnover for commissioning.',
    achievements: ['Directing rotating equipment, 3 tanks, 3 vessels, 6 overhead cranes, process piping and 2 specialist subcontractors through to turnover', 'Own hydrotest packages, punch-list closure and reinstatement'],
    projects: ['sync-condenser'],
  },
  {
    employer: 'Gas Arabian Services Company (GAS)', position: 'Senior Mechanical Engineer', country: 'saudi-arabia', startDate: '2025-05-01', endDate: '2026-07-01', sector: 'Pipelines · Oil & Gas',
    summary: 'Site interface with SPPC and Saudi Aramco on an 18.5 km large-diameter pipeline.',
    achievements: ['Executed 18.5 km of 42" and 28" pipeline, including launcher/receiver piping, in full compliance with Saudi Aramco safety and quality standards'],
    projects: ['pipeline-18-5'],
  },
  {
    employer: 'EMC – Egyptian Maintenance Company (Petroleum Sector)', position: 'Mechanical Piping Engineer', city: 'Mostorod', country: 'egypt', startDate: '2022-09-01', endDate: '2025-05-01', sector: 'Refinery maintenance',
    summary: 'Maintenance and modification works inside the operating Mostorod refinery for Egyptian Refining Company (ERC).',
    achievements: ['Received the Key Person Award from ERC for leading piping fabrication, critical MOCs and live-plant modifications', 'Introduced daily Job Safety Analyses for high-risk activities'],
    projects: ['mostorod-emc'],
  },
  {
    employer: 'PETROJET – The Petroleum Projects and Technical Consultations Company', position: 'Piping Engineer', country: 'egypt', startDate: '2022-03-01', endDate: '2022-09-01', sector: 'Refinery',
    summary: 'Piping construction at the MIDOR oil refinery.',
    achievements: ['Directed installation of critical piping systems, contributing to completion of the project ahead of schedule'],
    projects: ['midor'],
  },
  {
    employer: 'KAR Electrical Company', position: 'Piping Engineer', country: 'iraq', startDate: '2021-04-01', endDate: '2022-03-01', sector: 'Power',
    summary: 'HRSG and steam turbine piping at Rumaila and Shatt Al-Basrah power stations.',
    achievements: ['Delivered HRSG and steam turbine piping at Shatt Al-Basrah 3 months ahead of schedule with 100% QC compliance'],
    projects: ['shatt-al-basrah', 'rumaila'],
  },
  {
    employer: 'PETROJET – The Petroleum Projects and Technical Consultations Company', position: 'Piping Engineer', country: 'egypt', startDate: '2019-08-01', endDate: '2021-04-01', sector: 'Refinery',
    summary: 'Underground and aboveground piping and steel structure works at the MIDOR oil refinery.',
    achievements: [],
    projects: ['midor'],
  },
  {
    employer: 'GS Engineering & Construction (GS E&C)', position: 'Piping Engineer', country: 'egypt', startDate: '2018-06-01', endDate: '2019-07-01', sector: 'Refinery',
    summary: 'Piping fabrication and installation on the Mostorod Egyptian Refining Project for ERC.',
    achievements: [],
    projects: ['mostorod-gsec'],
  },
  {
    employer: 'Orascom Construction PLC', position: 'Piping Engineer', country: 'egypt', startDate: '2017-08-01', endDate: '2018-07-01', sector: 'Power',
    summary: 'STG and HRSG piping at the West Damietta Combined Cycle Power Plant.',
    achievements: [],
    projects: ['west-damietta'],
  },
]

export async function run(payload: Payload, cvPdf?: string) {
  const ids: Record<string, number> = {}

  for (const p of projects) {
    const { key, ...data } = p
    const found = await payload.find({ collection: 'projects', where: { title: { equals: p.title } }, draft: true, limit: 1 })
    const doc = found.docs[0]
      ? found.docs[0]
      : await payload.create({
          collection: 'projects',
          context,
          draft: true,
          data: {
            ...data,
            categories: data.categories as never,
            scope: items(data.scope ?? []),
            responsibilities: items(data.responsibilities ?? []),
            activities: items(data.activities ?? []),
            publicationCleared: false,
            _status: 'draft',
          },
        })
    ids[key] = doc.id
  }
  payload.logger.info(`Projects (draft): ${Object.keys(ids).length}`)

  for (const e of experience) {
    const found = await payload.find({
      collection: 'experience',
      where: { and: [{ employer: { equals: e.employer } }, { startDate: { equals: e.startDate } }] },
      draft: true,
      limit: 1,
    })
    if (found.docs.length) continue
    await payload.create({
      collection: 'experience',
      context,
      draft: true,
      data: { ...e, country: e.country as never, achievements: items(e.achievements), projects: e.projects.map((k) => ids[k]), _status: 'draft' },
    })
  }
  payload.logger.info(`Experience (draft): ${experience.length}`)

  const certs = [
    { name: 'API 570 Piping Inspector', issuer: 'API (American Petroleum Institute)', category: 'professional', pinned: false, order: 20 },
    { name: 'ASME B31.3 Process Piping', issuer: 'Engineering Tracks', category: 'technical', pinned: false, order: 30 },
  ]
  for (const c of certs) {
    const found = await payload.find({ collection: 'certificates', where: { name: { equals: c.name } }, draft: true, limit: 1 })
    if (!found.docs.length) await payload.create({ collection: 'certificates', context, draft: true, data: { ...c, category: c.category as never, _status: 'draft' } })
  }

  const newSkills = [
    { order: 25, title: 'Equipment, completion and handover', items: ['Rotating equipment installation and alignment', 'Static equipment erection (tanks, vessels, air coolers)', 'Mechanical packages', 'Mechanical completion and punch lists', 'Pre-commissioning, commissioning support and handover', 'Management of Change (MOC)'] },
    { order: 35, title: 'HSE', items: ['Job Safety Analysis (JSA)', 'Permit to Work', 'Risk assessments: confined space, hot tapping, hot work, work at height', 'Saudi Aramco safety standards'] },
    { order: 45, title: 'Codes and standards', items: ['ASME B31.3', 'API 570', 'Saudi Aramco standards'] },
  ]
  for (const g of newSkills) {
    const found = await payload.find({ collection: 'skills', where: { title: { equals: g.title } }, draft: true, limit: 1 })
    if (!found.docs.length) await payload.create({ collection: 'skills', context, draft: true, data: { title: g.title, order: g.order, items: g.items.map((name) => ({ name })), _status: 'draft' } })
  }

  await payload.updateGlobal({
    slug: 'about-page',
    context,
    draft: true,
    data: {
      _status: 'draft',
      headline: 'Installation, mechanical completion and handover',
      body: para(
        'I am a Senior Mechanical Engineer with 9+ years of mechanical construction on oil & gas, pipeline, refinery and power projects in Saudi Arabia, Egypt and Iraq, working with EPC contractors and as the site interface to clients including Saudi Aramco and SPPC.',
        'I lead installation of piping, static and rotating equipment (pumps, compressors, fin-fan air coolers, a synchronous condenser, storage tanks and pressure vessels) and mechanical packages, then take systems through inspection, hydrotest, mechanical completion, punch-list closure, reinstatement and handover to commissioning.',
        'I plan and track mechanical work against the master schedule and coordinate civil, electrical, QA/QC, HSE, engineering and subcontractors to keep milestones on track. I work to ASME and API standards and hold API 570 and CSWIP 3.1 certifications.',
      ) as never,
      education: [{ qualification: 'B.Sc. in Mechanical Engineering', institution: 'Alexandria University', year: '2013 – 2017' }],
      languages: [
        { language: 'Arabic', level: 'Native' },
        { language: 'English', level: 'Professional working proficiency' },
        { language: 'German', level: 'Elementary' },
      ],
    },
  })

  await payload.update({
    collection: 'profiles',
    where: { platform: { equals: 'linkedin' } },
    context,
    data: { url: 'https://www.linkedin.com/in/ibrahim-shehata-b55883151' },
  })

  // Store the CV file privately. It is offered for download only after it is approved for publication.
  const file = cvPdf
  if (file && fs.existsSync(file)) {
    const found = await payload.find({ collection: 'documents', where: { kind: { equals: 'cv' } }, limit: 1 })
    if (!found.docs.length) {
      const doc = await payload.create({
        collection: 'documents',
        context,
        filePath: path.resolve(file),
        data: { title: 'CV – Senior Mechanical Engineer', kind: 'cv', approvedForPublication: false, versionLabel: 'December 2026', notes: 'Contains phone number and home location. Approve only if you are happy for these to be public.' },
      })
      await payload.updateGlobal({ slug: 'site-settings', context, data: { currentCv: doc.id } })
    }
  }
  // Phone number as printed on the CV, which the owner approved for publication. It also feeds the WhatsApp buttons.
  await payload.updateGlobal({ slug: 'site-settings', context, data: { phone: '+966 53 568 6604', whatsapp: '+966 53 568 6604' } })
  payload.logger.info('CV content imported as drafts. Nothing new is public until you publish it.')
}

// Run directly (npm run / payload run); setup-production.ts imports run() instead.
if (process.argv.some((a) => a.endsWith('import-cv.ts'))) {
  try {
    await run(await getPayload({ config }), process.argv.slice(2).find((a) => a.endsWith('.pdf')))
    process.exit(0)
  } catch (e) {
    console.error(e)
    process.exit(1)
  }
}
