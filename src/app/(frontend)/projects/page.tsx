import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { ProjectCard } from '../../../components/site/ProjectCard'
import { ProjectFilter } from '../../../components/site/ProjectFilter'
import { Empty, PageHero } from '../../../components/site/ui'
import { getProjects } from '../../../lib/data'
import { countries, projectCategories } from '../../../lib/options'

export const metadata: Metadata = {
  title: 'Projects portfolio',
  description: 'Oil & Gas, power generation and pipeline construction projects: piping installation, fabrication, welding coordination, hydrotesting and equipment installation.',
  alternates: { canonical: '/projects' },
}

export default async function ProjectsPage() {
  const projects = await getProjects()
  const items = projects.map((p) => ({
    id: p.id,
    categories: p.categories ?? [],
    country: p.country ?? null,
    text: [p.title, p.headline, p.summary, p.client, p.mainContractor, p.city, p.position, p.projectType].filter(Boolean).join(' '),
    node: <ProjectCard project={p} />,
  }))
  return (
    <>
      <PageHero title="Projects portfolio" eyebrow="Oil & Gas · Power Generation · Pipelines" crumbs={[{ label: 'Projects', href: '/projects' }]}>
        Projects I helped build: what was installed, tested and handed over, and my role on each.
      </PageHero>
      <section className="wrap py-12">
        {projects.length ? (
          <Suspense>
            <ProjectFilter
              items={items}
              categories={projectCategories.map((c) => ({ label: c.label, value: c.value }))}
              countries={countries.map((c) => ({ label: c.label, value: c.value }))}
            />
          </Suspense>
        ) : (
          <Empty>Project case studies are being prepared. Meanwhile, see the <Link href="/experience" className="text-link underline">experience timeline</Link> or <a href="/cv/download" className="text-link underline">download the CV</a>.</Empty>
        )}
        <p className="mt-10 text-[15px] text-mut">
          Looking for photos? Browse the <Link href="/gallery" className="text-link underline">site photo gallery</Link>.
        </p>
      </section>
    </>
  )
}
