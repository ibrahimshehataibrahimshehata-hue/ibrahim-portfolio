import type { MetadataRoute } from 'next'

import { getCertificates, getProjects } from '../../lib/data'
import { siteUrl } from '../../lib/format'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [projects, certs] = await Promise.all([getProjects(), getCertificates()])
  const pages = ['', '/about', '/cv', '/experience', '/projects', '/gallery', '/certificates', '/skills', '/videos', '/profiles', '/contact'].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: 'monthly' as const,
    priority: p === '' ? 1 : p === '/projects' || p === '/cv' ? 0.9 : 0.7,
  }))
  return [
    ...pages,
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...certs.map((c) => ({ url: `${base}/certificates/${c.slug}`, lastModified: c.updatedAt, priority: 0.5 })),
  ]
}
