import type { Metadata } from 'next'
import Link from 'next/link'

import { Empty, PageHero, btnGhostDark, btnPrimary } from '../../../components/site/ui'
import { getCertificates } from '../../../lib/data'
import { fmtMonth, isExpired } from '../../../lib/format'
import { certificateCategories, labelOf } from '../../../lib/options'

export const metadata: Metadata = {
  title: 'Certificates & training',
  description: 'TWI CSWIP 3.1 Welding Inspector, HSE, project management, technical and software training certificates.',
  alternates: { canonical: '/certificates' },
}

export default async function CertificatesPage() {
  const certs = await getCertificates()
  const pinned = certs.find((c) => c.pinned)
  const rest = certs.filter((c) => c !== pinned)
  const groups = certificateCategories.map((cat) => ({ ...cat, items: rest.filter((c) => c.category === cat.value) })).filter((g) => g.items.length)

  return (
    <>
      <PageHero title="Certificates & training" eyebrow="Credentials" crumbs={[{ label: 'Certificates', href: '/certificates' }]}>
        Professional certifications and courses, with the certificate files that are approved for publication.
      </PageHero>
      {pinned && (
        <section className="bg-steel pb-14 text-on-steel">
          <div className="wrap">
            <div className="rounded-2xl border border-white/10 bg-steel-2 p-8 sm:p-10">
              <p className="text-sm font-semibold tracking-wide text-accent-soft uppercase">Featured certification</p>
              <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-[44px]">{pinned.name}</h2>
              <p className="mt-2 text-on-steel-mut">Issued by {pinned.issuer}{pinned.issueDate ? ` · ${fmtMonth(pinned.issueDate)}` : ''}{pinned.expiryDate ? ` · valid until ${fmtMonth(pinned.expiryDate)}` : ''}</p>
              {pinned.description && <p className="mt-4 max-w-2xl">{pinned.description}</p>}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href={`/certificates/${pinned.slug}`} className={btnPrimary}>View certificate</Link>
                {pinned.verifyUrl && <a href={pinned.verifyUrl} target="_blank" rel="noopener noreferrer" className={btnGhostDark}>Verify with {pinned.issuer}</a>}
              </div>
            </div>
          </div>
        </section>
      )}
      <section className="wrap py-14">
        {groups.length === 0 && !pinned && <Empty>Certificates are being added.</Empty>}
        <div className="grid gap-12">
          {groups.map((g) => (
            <section key={g.value} aria-labelledby={`cat-${g.value}`}>
              <h2 id={`cat-${g.value}`} className="text-2xl font-extrabold">{g.label}</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((c) => (
                  <li key={c.id} className="relative flex flex-col rounded-xl border border-line bg-panel p-5 hover:border-accent">
                    <h3 className="text-lg font-extrabold"><Link href={`/certificates/${c.slug}`} className="no-underline after:absolute after:inset-0">{c.name}</Link></h3>
                    <p className="mt-1 text-[14.5px] text-mut">{c.issuer}{c.issueDate ? ` · ${fmtMonth(c.issueDate)}` : ''}</p>
                    {c.expiryDate && <p className={`mt-auto pt-3 text-[13px] ${isExpired(c.expiryDate) ? 'text-mut' : 'text-link'}`}>{isExpired(c.expiryDate) ? 'Expired' : 'Valid until'} {fmtMonth(c.expiryDate)}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  )
}
