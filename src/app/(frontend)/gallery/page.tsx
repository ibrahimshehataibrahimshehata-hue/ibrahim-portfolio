import type { Metadata } from 'next'

import { FilterableGallery } from '../../../components/site/FilterableGallery'
import { Empty, PageHero } from '../../../components/site/ui'
import { getGalleryPhotos, getProjects } from '../../../lib/data'
import { photoActivities } from '../../../lib/options'
import { toSlide } from '../../../lib/slides'

export const metadata: Metadata = {
  title: 'Site photo gallery',
  description: 'Approved site photos: fabrication, piping installation, welding, hydrotesting, steel structures and equipment installation.',
  alternates: { canonical: '/gallery' },
}

export default async function GalleryPage() {
  const [photos, projects] = await Promise.all([getGalleryPhotos(), getProjects()])
  const slides = photos.map(toSlide)
  const used = projects.filter((p) => slides.some((s) => s.project?.slug === p.slug)).map((p) => ({ label: p.title, value: p.slug! }))
  return (
    <>
      <PageHero title="Site photo gallery" eyebrow="From workshop to hydrotest" crumbs={[{ label: 'Projects', href: '/projects' }, { label: 'Gallery', href: '/gallery' }]}>
        Every photo here was reviewed and approved for publication. Filter by activity or project, and open any photo full screen.
      </PageHero>
      <section className="wrap py-12">
        {slides.length ? (
          <FilterableGallery slides={slides} activities={photoActivities.map((a) => ({ label: a.label, value: a.value }))} projects={used} layout="masonry" />
        ) : (
          <Empty>Photos will appear here once they have been approved for publication.</Empty>
        )}
      </section>
    </>
  )
}
