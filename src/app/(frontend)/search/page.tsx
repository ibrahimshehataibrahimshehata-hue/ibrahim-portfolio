import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHero } from '../../../components/site/ui'
import { getCertificates, getExperience, getProjects, getSkills, getVideos } from '../../../lib/data'
import { certificateCategories, labelOf, projectCategories } from '../../../lib/options'

export const metadata: Metadata = { title: 'Search', robots: { index: false } }

type Hit = { type: string; title: string; href: string; text?: string; external?: boolean }

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').trim().slice(0, 100)
  let hits: Hit[] = []
  if (q) {
    const [projects, certs, skills, videos, exp] = await Promise.all([getProjects(), getCertificates(), getSkills(), getVideos(), getExperience()])
    const all: (Hit & { hay: string })[] = [
      ...projects.map((p) => ({ type: 'Project', title: p.title, href: `/projects/${p.slug}`, text: p.summary || p.headline || '', hay: [p.title, p.headline, p.summary, p.client, p.mainContractor, p.city, p.position, p.projectType, ...(p.categories ?? []).map((c) => labelOf(projectCategories, c)), ...(p.scope ?? []).map((x) => x.item), ...(p.activities ?? []).map((x) => x.item)].join(' ') })),
      ...certs.map((c) => ({ type: 'Certificate', title: c.name, href: `/certificates/${c.slug}`, text: `${c.issuer} · ${labelOf(certificateCategories, c.category)}`, hay: [c.name, c.issuer, c.description, labelOf(certificateCategories, c.category)].join(' ') })),
      ...skills.flatMap((g) => (g.items ?? []).map((i) => ({ type: 'Skill', title: i.name, href: '/skills', text: g.title, hay: [i.name, i.detail, g.title].join(' ') }))),
      ...videos.filter((v) => v.youtubeId || v.file).map((v) => ({ type: 'Video', title: v.title, href: v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : '/videos', external: !!v.youtubeId, text: v.description ?? '', hay: [v.title, v.description].join(' ') })),
      ...exp.map((e) => ({ type: 'Experience', title: `${e.position}, ${e.employer}`, href: '/experience', text: e.summary ?? '', hay: [e.position, e.employer, e.sector, e.summary, ...(e.achievements ?? []).map((a) => a.item)].join(' ') })),
    ]
    const words = norm(q).split(/\s+/).filter(Boolean)
    hits = all.filter((h) => { const hay = norm(h.hay); return words.every((w) => hay.includes(w)) })
  }
  return (
    <>
      <PageHero title="Search" crumbs={[{ label: 'Search', href: '/search' }]} />
      <section className="wrap py-12">
        <form role="search" action="/search" className="flex max-w-2xl gap-2">
          <label className="flex-1"><span className="sr-only">Search the site</span>
            <input name="q" type="search" defaultValue={q} autoFocus placeholder="e.g. hydrotest, Duplex, Aramco, CSWIP" className="w-full rounded-lg border border-line bg-panel px-4 py-3" />
          </label>
          <button className="rounded-lg bg-accent px-5 font-semibold text-white">Search</button>
        </form>
        {q && (
          <div className="mt-8">
            <p className="text-mut" aria-live="polite">{hits.length} result{hits.length === 1 ? '' : 's'} for “{q}”</p>
            <ul className="mt-4 grid max-w-3xl gap-3">
              {hits.slice(0, 50).map((h, i) => (
                <li key={i} className="rounded-xl border border-line bg-panel p-4">
                  <p className="text-[13px] text-mut">{h.type}</p>
                  {h.external ? <a href={h.href} target="_blank" rel="noopener noreferrer" className="font-bold text-link">{h.title}</a> : <Link href={h.href} className="font-bold text-link">{h.title}</Link>}
                  {h.text && <p className="mt-1 text-[15px] text-mut">{h.text}</p>}
                </li>
              ))}
            </ul>
            {hits.length === 0 && <p className="mt-4">Try a broader word, or browse <Link href="/projects" className="text-link underline">projects</Link> and <Link href="/skills" className="text-link underline">skills</Link>.</p>}
          </div>
        )}
      </section>
    </>
  )
}
