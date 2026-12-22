/**
 * Adds the owner's professional YouTube videos (channel @ibrahimshehata2047) as DRAFTS,
 * grouped into their two playlists. English display titles; Arabic originals are translated.
 * Non-engineering videos and untitled Shorts on the channel are deliberately left out.
 * Safe to run more than once.
 *
 *   npx payload run src/scripts/import-youtube.ts
 */
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'

const context = { disableRevalidate: true }
const url = (id: string) => `https://www.youtube.com/watch?v=${id}`

const playlists = [
  {
    key: 'expansion',
    title: 'Expansion Project: an animated piping series',
    description: 'An animated series that follows a piping project to Saudi Aramco standards, from material take-off to welding.',
    youtubePlaylistUrl: '', // the earlier link was cut short; add the full playlist link in the admin
    order: 10,
  },
  {
    key: 'ccpp',
    title: 'Combined cycle power plants explained',
    description: 'A lecture series on combined cycle power plants: HRSG, steam drums, HP steam, steam turbine and its auxiliary systems.',
    youtubePlaylistUrl: 'https://www.youtube.com/playlist?list=PLlCB0WshfKArqlv13QO2-9Dd5aLZEG6hm',
    order: 20,
  },
]

type V = { id: string; title: string; category: string; playlist?: string; episode?: number; publishedAt?: string; description?: string }
const videos: V[] = [
  { id: 'nzS3klxEmvg', playlist: 'expansion', episode: 1, category: 'explainer', title: 'From PMP to MTO: how a piping project starts at Aramco' },
  { id: 'C_lqm-bM_ZY', playlist: 'expansion', episode: 2, category: 'explainer', publishedAt: '2026-11-11', title: '40% Cheaper Supplier… The Most Expensive Mistake! | Expansion Project Ep. 2' },
  { id: 'U0iL7vxcNDo', playlist: 'expansion', episode: 3, category: 'explainer', publishedAt: '2026-11-13', title: 'The Fake Pipe the PMI Gun Caught! | Expansion Project Ep. 3: Mobilization & Warehouse' },
  { id: '49PgSnP8TvE', playlist: 'expansion', episode: 4, category: 'welding', publishedAt: '2026-11-15', title: 'Expansion Project Ep. 4 | WPS, PQR and the 6G welder qualification test' },
  { id: 'mbXabOqEe_k', playlist: 'expansion', episode: 5, category: 'welding', publishedAt: '2026-11-19', title: 'Expansion Project Ep. 5 | Race the Storm: Welding Processes, Gases, Preheat & Interpass' },
  { id: 'MIZBcNmSQt0', playlist: 'expansion', episode: 6, category: 'welding', publishedAt: '2026-12-08', title: 'Expansion Project Ep. 6 | Save the Weld: P91, PWHT & ASME IX Welding Variables', description: 'English version.' },
  { id: 'VyLrjElJCIg', playlist: 'ccpp', episode: 1, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 1' },
  { id: '4-tJHnEQ1mA', playlist: 'ccpp', episode: 2, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 2: HRSG boiler components' },
  { id: 'XOxci6KcOt0', playlist: 'ccpp', episode: 3, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 3: LP steam drum and HP pump' },
  { id: 'U35R4QBdjLU', playlist: 'ccpp', episode: 4, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 4: Main HP steam' },
  { id: 'cjZ5FNW-R3s', playlist: 'ccpp', episode: 5, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 5: Steam turbine' },
  { id: 'pGtmCiJkTLA', playlist: 'ccpp', episode: 6, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 6: Gland steam sealing system' },
  { id: 'kIj0I3XDW0E', playlist: 'ccpp', episode: 7, category: 'explainer', title: 'Combined Cycle Power Plants – Lecture 7: Steam turbine lube oil system' },
  { id: 'tVYvVX1T3IY', category: 'site', title: 'First day on site: what a piping engineer should know before entering a refinery' },
]

export async function run(payload: Payload) {
  const pl: Record<string, number> = {}
  for (const { key, ...p } of playlists) {
    const found = await payload.find({ collection: 'playlists', where: { title: { equals: p.title } }, limit: 1 })
    pl[key] = found.docs[0]?.id ?? (await payload.create({ collection: 'playlists', context, data: p })).id
  }
  let added = 0
  for (const v of videos) {
    const found = await payload.find({ collection: 'videos', where: { youtubeId: { equals: v.id } }, draft: true, limit: 1 })
    if (found.docs.length) continue
    await payload.create({
      collection: 'videos',
      context,
      draft: true,
      data: {
        title: v.title,
        youtubeUrl: url(v.id),
        category: v.category as never,
        playlist: v.playlist ? pl[v.playlist] : undefined,
        episode: v.episode,
        publishedAt: v.publishedAt,
        description: v.description,
        _status: 'draft',
      },
    })
    added++
  }
  payload.logger.info(`YouTube: ${Object.keys(pl).length} playlists, ${added} videos added as drafts.`)
}

// Run directly (npm run / payload run); setup-production.ts imports run() instead.
if (process.argv.some((a) => a.endsWith('import-youtube.ts'))) {
  try {
    await run(await getPayload({ config }))
    process.exit(0)
  } catch (e) {
    console.error(e)
    process.exit(1)
  }
}
