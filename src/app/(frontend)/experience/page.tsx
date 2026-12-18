import type { Metadata } from 'next'
import Link from 'next/link'

import { Empty, PageHero } from '../../../components/site/ui'
import { getExperience } from '../../../lib/data'
import { fmtRange } from '../../../lib/format'
import { countries, labelOf } from '../../../lib/options'
import type { Project } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Experience',
  description: 'Career timeline in mechanical construction, piping and pipelines across Egypt, Iraq and Saudi Arabia.',
  alternates: { canonical: '/experience' },
}

export default async function ExperiencePage() {
  const items = await getExperience()
  return (
    <>
      <PageHero title="Experience" eyebrow="Career timeline" crumbs={[{ label: 'Experience', href: '/experience' }]}>
        Roles in mechanical construction on Oil &amp; Gas and power generation projects, newest first.
      </PageHero>
      <section className="wrap py-14">
        {items.length === 0 ? (
          <Empty>The experience timeline is being confirmed. Meanwhile, <a href="/cv/download" className="text-link underline">download the CV</a>.</Empty>
        ) : (
          <ol className="relative mx-auto max-w-4xl border-l-2 border-line pl-8 sm:pl-10">
            {items.map((e) => {
              const projects = (e.projects ?? []).filter((p): p is Project => typeof p === 'object' && p?._status === 'published')
              return (
                <li key={e.id} className="relative pb-12 last:pb-0">
                  <span aria-hidden className="absolute top-1.5 -left-[41px] h-4 w-4 rounded-full border-[3px] border-accent bg-bg sm:-left-[49px]" />
                  <p className="text-[14px] text-mut">{fmtRange(e.startDate, e.endDate)}{e.city || e.country ? ` · ${[e.city, e.country ? labelOf(countries, e.country) : null].filter(Boolean).join(', ')}` : ''}</p>
                  <h2 className="mt-1 text-2xl font-extrabold">{e.position}</h2>
                  <p className="font-semibold text-mut">{e.employer}{e.sector ? ` · ${e.sector}` : ''}</p>
                  {e.summary && <p className="mt-3 max-w-[70ch]">{e.summary}</p>}
                  {e.achievements && e.achievements.length > 0 && (
                    <ul className="mt-3 grid gap-1.5">
                      {e.achievements.map((a) => <li key={a.id} className="flex gap-3"><span aria-hidden className="mt-2.5 h-1.5 w-3 shrink-0 bg-accent" />{a.item}</li>)}
                    </ul>
                  )}
                  {projects.length > 0 && (
                    <p className="mt-3 text-[15px]">Projects: {projects.map((p, i) => <span key={p.id}>{i > 0 && ', '}<Link href={`/projects/${p.slug}`} className="text-link underline">{p.title}</Link></span>)}</p>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </>
  )
}
