import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { IconDownload } from '../../../components/site/Icons'
import { Picture } from '../../../components/site/Picture'
import { PageHero, btnGhost, btnPrimary } from '../../../components/site/ui'
import { asImage, getAbout, getHome, getSettings } from '../../../lib/data'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return { title: 'About', description: `About ${s.name}, ${s.jobTitle}${s.specialty ? `, ${s.specialty}` : ''}.`, alternates: { canonical: '/about' } }
}

export default async function AboutPage() {
  const [s, about, home] = await Promise.all([getSettings(), getAbout(), getHome()])
  const portrait = asImage(s.portrait)
  return (
    <>
      <PageHero title={about.headline || `About ${s.name}`} eyebrow={s.jobTitle} crumbs={[{ label: 'About', href: '/about' }]} />
      <section className="wrap grid gap-12 py-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <div className="prose-site text-[17px]">{about.body ? <RichText data={about.body as never} /> : <p>{home.intro}</p>}</div>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <a href="/cv/download" className={btnPrimary}><IconDownload /> Download CV</a>
            <Link href="/experience" className={btnGhost}>Experience timeline</Link>
            <Link href="/contact" className={btnGhost}>Contact me</Link>
          </div>
        </div>
        <aside className="grid h-fit gap-6">
          {portrait && <Picture image={portrait} size="card" sizes="(min-width:1024px) 400px, 100vw" className="block overflow-hidden rounded-xl" imgClassName="aspect-[4/5] w-full object-cover" />}
          {about.education && about.education.length > 0 && (
            <div className="rounded-xl border border-line bg-panel p-6">
              <h2 className="text-xl font-extrabold">Education</h2>
              <ul className="mt-3 grid gap-3">
                {about.education.map((e) => (
                  <li key={e.id}><p className="font-semibold">{e.qualification}</p><p className="text-[14.5px] text-mut">{[e.institution, e.year].filter(Boolean).join(' · ')}</p></li>
                ))}
              </ul>
            </div>
          )}
          {about.languages && about.languages.length > 0 && (
            <div className="rounded-xl border border-line bg-panel p-6">
              <h2 className="text-xl font-extrabold">Languages</h2>
              <ul className="mt-3 grid gap-1.5">{about.languages.map((l) => <li key={l.id}><b>{l.language}</b>{l.level ? ` · ${l.level}` : ''}</li>)}</ul>
            </div>
          )}
        </aside>
      </section>
      {about.approach && about.approach.length > 0 && (
        <section className="bg-panel py-14">
          <div className="wrap">
            <h2 className="text-3xl font-extrabold">How I work</h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {about.approach.map((a) => (
                <li key={a.id} className="border-t-[3px] border-accent pt-4"><h3 className="text-xl font-extrabold">{a.title}</h3>{a.text && <p className="mt-2 text-mut">{a.text}</p>}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
