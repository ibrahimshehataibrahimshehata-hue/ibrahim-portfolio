import type { Metadata } from 'next'

import { ContactForm } from '../../../components/site/ContactForm'
import { PageHero } from '../../../components/site/ui'
import { getProfiles, getSettings } from '../../../lib/data'
import { whatsappGreeting, whatsappLink } from '../../../lib/whatsapp'

export const metadata: Metadata = { title: 'Contact', description: 'Contact for project roles, EPC contractors, consultants and recruiters.', alternates: { canonical: '/contact' } }

export default async function ContactPage() {
  const [s, profiles] = await Promise.all([getSettings(), getProfiles()])
  const linkedin = profiles.find((p) => p.platform === 'linkedin')
  const wa = whatsappLink(s.whatsapp, whatsappGreeting)
  return (
    <>
      <PageHero title="Contact" eyebrow="For EPC contractors, consultants and recruiters" crumbs={[{ label: 'Contact', href: '/contact' }]}>
        Tell me about the project or role. {s.responseTime ? `I usually reply within ${s.responseTime}.` : ''}
      </PageHero>
      <section className="wrap grid gap-12 py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ContactForm />
        <aside className="grid h-fit gap-4">
          {s.publicEmail && (<div className="rounded-xl border border-line bg-panel p-5"><p className="text-[13px] text-mut">Email</p><a href={`mailto:${s.publicEmail}`} className="font-semibold text-link">{s.publicEmail}</a></div>)}
          {s.phone && (<div className="rounded-xl border border-line bg-panel p-5"><p className="text-[13px] text-mut">Phone</p><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="font-semibold text-link">{s.phone}</a></div>)}
          {wa && (<div className="rounded-xl border border-line bg-panel p-5"><p className="text-[13px] text-mut">WhatsApp</p><a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">Message on WhatsApp</a></div>)}
          {linkedin && (<div className="rounded-xl border border-line bg-panel p-5"><p className="text-[13px] text-mut">LinkedIn</p><a href={linkedin.url!} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">{linkedin.label}</a></div>)}
          {s.location && (<div className="rounded-xl border border-line bg-panel p-5"><p className="text-[13px] text-mut">Based in</p><p className="font-semibold">{s.location}</p></div>)}
          <p className="text-[14px] text-mut">Messages are stored privately for {s.name} and used only to reply. See the <a href="/privacy" className="underline">privacy note</a>.</p>
        </aside>
      </section>
    </>
  )
}
