import type { Metadata } from 'next'

import { Empty, PageHero } from '../../../components/site/ui'
import { getSkills } from '../../../lib/data'

export const metadata: Metadata = {
  title: 'Technical skills',
  description: 'Piping materials (CS, SS, Duplex, nickel alloys, Cr-Mo), construction execution, welding and testing, planning and leadership, Primavera P6 and AutoCAD.',
  alternates: { canonical: '/skills' },
}

export default async function SkillsPage() {
  const groups = await getSkills()
  return (
    <>
      <PageHero title="Technical skills" eyebrow="What I bring to site" crumbs={[{ label: 'Skills', href: '/skills' }]}>
        Grouped the way a construction manager reads them: materials, execution, quality, leadership and software.
      </PageHero>
      <section className="wrap py-14">
        {groups.length === 0 ? <Empty>Skills are being added.</Empty> : (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((g, i) => (
              <section key={g.id} aria-labelledby={`sk-${g.id}`} className="rounded-xl border border-line bg-panel p-6 sm:p-8">
                <span className="font-display text-sm font-bold text-link">0{i + 1}</span>
                <h2 id={`sk-${g.id}`} className="mt-1 text-2xl font-extrabold">{g.title}</h2>
                {g.intro && <p className="mt-2 text-mut">{g.intro}</p>}
                <ul className="mt-5 flex flex-wrap gap-2">
                  {g.items?.map((it) => (
                    <li key={it.id} className="rounded-lg border border-line px-3 py-1.5 text-[15px]" title={it.detail ?? undefined}>
                      {it.name}{it.detail && <span className="text-mut"> · {it.detail}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
