import type { Metadata } from 'next'
import Link from 'next/link'

import { IconDownload } from '../../../components/site/Icons'
import { Empty, PageHero, btnGhost, btnPrimary } from '../../../components/site/ui'
import { asDocument, getCertificates, getExperience, getSettings, getSkills } from '../../../lib/data'
import { fmtRange } from '../../../lib/format'
import { countries, labelOf } from '../../../lib/options'

export const metadata: Metadata = { title: 'My CV', description: 'Read the CV online or download it as a PDF.', alternates: { canonical: '/cv' } }

export default async function CvPage({ searchParams }: { searchParams: Promise<{ missing?: string }> }) {
  const [{ missing }, s, experience, certs, skills] = await Promise.all([searchParams, getSettings(), getExperience(), getCertificates(), getSkills()])
  const cv = asDocument(s.currentCv)
  return (
    <>
      <PageHero title="Curriculum vitae" eyebrow={`${s.name} · ${s.jobTitle}`} crumbs={[{ label: 'My CV', href: '/cv' }]}>
        {cv ? 'Download the latest version as a file, or read the summary below.' : 'The downloadable CV is being updated.'}
      </PageHero>
      <section className="wrap py-12">
        {missing && !cv && (
          <p role="status" className="mb-6 rounded-lg border border-accent/40 bg-accent/10 p-4">
            The CV file is not available yet. Please <Link href="/contact" className="text-link underline">ask for a copy</Link> and I will email it.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {cv ? (
            <>
              <a href="/cv/download" className={btnPrimary}><IconDownload /> Download CV{cv.versionLabel ? ` (${cv.versionLabel})` : ''}</a>
              {cv.mimeType === 'application/pdf' && <a href={cv.url!} target="_blank" rel="noopener" className={btnGhost}>Open in browser</a>}
            </>
          ) : (
            <Link href="/contact" className={btnPrimary}>Request the CV by email</Link>
          )}
        </div>
        {cv?.mimeType === 'application/pdf' && (
          <object data={`${cv.url}#view=FitH`} type="application/pdf" className="mt-8 hidden h-[80vh] w-full rounded-xl border border-line md:block" aria-label="CV preview">
            <p>Your browser cannot show the PDF here. <a href="/cv/download" className="text-link underline">Download it instead</a>.</p>
          </object>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl font-extrabold">Experience</h2>
            {experience.length ? (
              <ol className="mt-5 grid gap-6">
                {experience.map((e) => (
                  <li key={e.id} className="border-l-2 border-accent pl-5">
                    <p className="text-[13.5px] text-mut">{fmtRange(e.startDate, e.endDate)}{e.country ? ` · ${labelOf(countries, e.country)}` : ''}</p>
                    <h3 className="text-lg font-extrabold">{e.position}</h3>
                    <p className="text-mut">{e.employer}</p>
                    {e.achievements && e.achievements.length > 0 && <ul className="mt-2 list-disc pl-5 text-[15px]">{e.achievements.map((a) => <li key={a.id}>{a.item}</li>)}</ul>}
                  </li>
                ))}
              </ol>
            ) : (
              <Empty>Experience details are being confirmed.</Empty>
            )}
          </div>
          <div className="grid h-fit gap-8">
            {certs.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">Certifications</h2>
                <ul className="mt-4 grid gap-2">{certs.map((c) => <li key={c.id}><Link href={`/certificates/${c.slug}`} className="font-semibold no-underline hover:underline">{c.name}</Link><span className="text-mut"> · {c.issuer}</span></li>)}</ul>
              </div>
            )}
            {skills.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">Skills</h2>
                <dl className="mt-4 grid gap-3">{skills.map((g) => <div key={g.id}><dt className="font-semibold">{g.title}</dt><dd className="text-[15px] text-mut">{g.items?.map((i) => i.name).join(' · ')}</dd></div>)}</dl>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
