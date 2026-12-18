import type { Certificate, Profile, SiteSetting } from '../payload-types'
import { asImage } from './data'
import { siteUrl } from './format'

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export function personLd(s: SiteSetting, profiles: Profile[], certs: Certificate[], knowsAbout: string[]) {
  const img = asImage(s.portrait)
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl()}/#person`,
    name: s.name,
    jobTitle: s.jobTitle,
    description: s.metaDescription ?? undefined,
    url: siteUrl(),
    image: img?.url ? new URL(img.url, siteUrl()).toString() : undefined,
    sameAs: profiles.map((p) => p.url).filter(Boolean),
    knowsAbout,
    hasCredential: certs.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.name,
      credentialCategory: 'certificate',
      recognizedBy: { '@type': 'Organization', name: c.issuer },
    })),
  }
}
