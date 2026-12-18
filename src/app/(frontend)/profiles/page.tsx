import type { Metadata } from 'next'

import { IconExternal } from '../../../components/site/Icons'
import { Empty, PageHero } from '../../../components/site/ui'
import { getProfiles } from '../../../lib/data'

export const metadata: Metadata = { title: 'Professional profiles', description: 'LinkedIn, GulfTalent, Bayt, Indeed, Naukrigulf, Glassdoor and YouTube profiles.', alternates: { canonical: '/profiles' } }

const initials: Record<string, string> = { linkedin: 'in', gulftalent: 'GT', bayt: 'B', indeed: 'In', naukrigulf: 'NG', glassdoor: 'GD', youtube: 'YT', other: '↗' }

export default async function ProfilesPage() {
  const profiles = await getProfiles()
  return (
    <>
      <PageHero title="Professional profiles" eyebrow="Find me on" crumbs={[{ label: 'Profiles', href: '/profiles' }]}>
        The same experience, on the platforms recruiters in the Gulf and beyond use.
      </PageHero>
      <section className="wrap py-14">
        {profiles.length === 0 ? <Empty>Profile links are being added.</Empty> : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((p) => (
              <li key={p.id}>
                <a href={p.url!} target="_blank" rel="noopener noreferrer me" className="flex h-full items-start gap-4 rounded-xl border border-line bg-panel p-5 no-underline hover:border-accent">
                  <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-steel font-display font-extrabold text-white">{initials[p.platform]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-display text-lg font-extrabold">{p.label} <IconExternal /></span>
                    {p.description && <span className="mt-1 block text-[15px] text-mut">{p.description}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
