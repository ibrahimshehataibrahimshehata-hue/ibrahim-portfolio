import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageHero, btnGhost, btnPrimary } from '../../../../components/site/ui'
import { asDocument, getCertificate, getCertificates } from '../../../../lib/data'
import { fmtMonth, isExpired } from '../../../../lib/format'
import { certificateCategories, labelOf } from '../../../../lib/options'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getCertificates()).filter((c) => c.slug).map((c) => ({ slug: c.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCertificate((await params).slug)
  if (!c) return { title: 'Certificate not found' }
  return { title: c.name, description: c.description || `${c.name}, issued by ${c.issuer}.`, alternates: { canonical: `/certificates/${c.slug}` } }
}

export default async function CertificatePage({ params }: Props) {
  const c = await getCertificate((await params).slug)
  if (!c) notFound()
  const file = asDocument(c.file)
  const rows: [string, string | null | undefined][] = [
    ['Issuer', c.issuer],
    ['Category', labelOf(certificateCategories, c.category)],
    ['Issued', fmtMonth(c.issueDate)],
    [c.expiryDate && isExpired(c.expiryDate) ? 'Expired' : 'Valid until', fmtMonth(c.expiryDate)],
    ['Certificate number', c.showNumber ? c.certificateNumber : null],
  ]
  return (
    <>
      <PageHero title={c.name} eyebrow={labelOf(certificateCategories, c.category)} crumbs={[{ label: 'Certificates', href: '/certificates' }, { label: c.name, href: `/certificates/${c.slug}` }]} />
      <section className="wrap grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div>
          <dl className="divide-y divide-line rounded-xl border border-line bg-panel">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3.5"><dt className="text-mut">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
          {c.description && <p className="mt-6">{c.description}</p>}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {c.verifyUrl && <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Verify with {c.issuer}</a>}
            {file && <a href={file.url!} download className={btnGhost}>Download file</a>}
            <Link href="/certificates" className={btnGhost}>All certificates</Link>
          </div>
        </div>
        <div>
          {file ? (
            file.mimeType === 'application/pdf' ? (
              <object data={`${file.url}#view=FitH`} type="application/pdf" className="h-[70vh] w-full rounded-xl border border-line" aria-label={`${c.name} certificate`}>
                <a href={file.url!} className="text-link underline">Open the certificate (PDF)</a>
              </object>
            ) : (
              <img src={file.sizes?.preview?.url || file.url!} alt={`${c.name} certificate`} className="w-full rounded-xl border border-line" />
            )
          ) : (
            <div className="grid h-full min-h-48 place-items-center rounded-xl border border-dashed border-line p-6 text-center text-mut">
              The certificate copy is available on request.<br />
              <Link href="/contact" className="mt-2 text-link underline">Ask for a copy</Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
