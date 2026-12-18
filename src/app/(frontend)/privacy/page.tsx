import type { Metadata } from 'next'

import { ResetConsent } from '../../../components/site/Analytics'
import { PageHero } from '../../../components/site/ui'
import { getSettings } from '../../../lib/data'

export const metadata: Metadata = { title: 'Privacy', alternates: { canonical: '/privacy' } }

export default async function PrivacyPage() {
  const s = await getSettings()
  return (
    <>
      <PageHero title="Privacy" crumbs={[{ label: 'Privacy', href: '/privacy' }]} />
      <section className="wrap prose-site py-12 text-[17px]">
        <p>This is the personal website of {s.name}. It collects as little as possible.</p>
        <h2>Contact form</h2>
        <p>When you send a message, your name, email, optional company and subject, and the message are stored so {s.name} can reply. Your IP address is not stored; a one-way hash of it is kept to stop spam. Messages are never sold or shared.</p>
        <h2>Analytics</h2>
        <p>{s.analyticsEnabled ? 'Google Analytics is used only if you allow it in the banner. It counts visits and does not show advertising.' : 'No analytics or tracking cookies are used.'}</p>
        {s.analyticsEnabled && <ResetConsent />}
        <h2>Videos</h2>
        <p>YouTube videos load only when you press play, in YouTube&apos;s privacy-enhanced mode.</p>
        <h2>Your choices</h2>
        <p>To have a message deleted, use the contact form or email {s.publicEmail ?? 'the address on the contact page'}.</p>
      </section>
    </>
  )
}
