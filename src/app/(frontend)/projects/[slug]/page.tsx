import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { BeforeAfter } from '../../../../components/site/BeforeAfter'
import { FilterableGallery } from '../../../../components/site/FilterableGallery'
import { IconDownload, IconFile } from '../../../../components/site/Icons'
import { isPlayable, VideoPlayer } from '../../../../components/site/VideoPlayer'
import { PhotoSlot, Picture } from '../../../../components/site/Picture'
import { ProjectCard } from '../../../../components/site/ProjectCard'
import { ShareButton } from '../../../../components/site/ShareButton'
import { btnGhostDark, btnPrimary } from '../../../../components/site/ui'
import { asDocument, asImage, getProject, getProjectPhotos, getProjectVideos, getProjects, getSettings, images } from '../../../../lib/data'
import { fmtRange, siteUrl } from '../../../../lib/format'
import { JsonLd } from '../../../../lib/jsonld'
import { countries, labelOf, photoActivities, projectCategories } from '../../../../lib/options'
import { toSlide } from '../../../../lib/slides'
import type { Project, Video } from '../../../../payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getProjects()).filter((p) => p.slug).map((p) => ({ slug: p.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug)
  if (!p) return { title: 'Project not found' }
  const share = asImage(p.seo?.shareImage) ?? asImage(p.heroImage)
  const title = p.seo?.metaTitle || p.title
  const description = p.seo?.metaDescription || p.summary || p.headline || undefined
  return {
    title,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title, description, type: 'article', images: share?.sizes?.large?.url ? [{ url: share.sizes.large.url, width: share.sizes.large.width ?? undefined, height: share.sizes.large.height ?? undefined }] : undefined },
  }
}

const fmtSize = (b?: number | null) => (b ? (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`) : '')

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [p, s] = await Promise.all([getProject(slug), getSettings()])
  if (!p) notFound()

  // The project's own gallery list comes first (in its chosen order), then every other
  // approved photo assigned to this project in the Photo inbox.
  const curated = images(p.gallery)
  const seen = new Set(curated.map((m) => m.id))
  const assigned = (await getProjectPhotos(p.id)).filter((m) => !seen.has(m.id))
  const all = [...curated, ...assigned]
  const hero = asImage(p.heroImage) ?? all[0] ?? null
  const gallery = all.filter((m) => m.id !== hero?.id).map(toSlide)
  const beforeAfter = (p.beforeAfter ?? []).map((b) => ({ ...b, b: asImage(b.before), a: asImage(b.after) })).filter((b) => b.a && b.b)
  const picked = (p.videos ?? []).filter((v): v is Video => typeof v === 'object' && !!v && isPlayable(v))
  const pickedIds = new Set(picked.map((v) => v.id))
  // Videos picked on the project come first, then every other published video linked to it.
  const videos = [...picked, ...(await getProjectVideos(p.id)).filter((v) => !pickedIds.has(v.id) && isPlayable(v))]
  const docs = (p.documents ?? []).map(asDocument).filter((d) => !!d)
  const related = (p.related ?? []).filter((r): r is Project => typeof r === 'object' && r?._status === 'published')
  const cat = p.categories?.[0]
  const place = [p.city, p.country ? labelOf(countries, p.country) : null].filter(Boolean).join(', ')
  const facts: [string, string | null | undefined][] = [
    ['Location', place],
    ['Client', p.client],
    ['Main contractor', p.mainContractor],
    ['Duration', fmtRange(p.startDate, p.endDate, 'ongoing')],
    ['Project type', p.projectType],
    ['My position', p.position],
  ]

  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          headline: p.headline || p.title,
          description: p.summary ?? undefined,
          url: `${siteUrl()}/projects/${p.slug}`,
          image: hero?.url ? new URL(hero.url, siteUrl()).toString() : undefined,
          author: { '@id': `${siteUrl()}/#person` },
          locationCreated: place || undefined,
          dateModified: p.updatedAt,
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Projects', item: `${siteUrl()}/projects` },
            { '@type': 'ListItem', position: 2, name: p.title, item: `${siteUrl()}/projects/${p.slug}` },
          ],
        }}
      />

      <header className="relative bg-steel text-on-steel">
        <div className="absolute inset-0 overflow-hidden">
          {hero ? (
            <Picture image={hero} size="large" priority sizes="100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover opacity-45" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-steel via-steel/70 to-steel/20" />
        </div>
        <div className={`wrap relative pb-12 ${hero ? 'pt-24 sm:pt-40' : 'pt-12 sm:pt-16'}`}>
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-on-steel-mut">
            <Link href="/projects" className="no-underline hover:underline">Projects</Link>
            {cat && (<> / <Link href={`/projects?category=${cat}`} className="no-underline hover:underline">{labelOf(projectCategories, cat)}</Link></>)}
          </nav>
          <h1 className="max-w-4xl text-[34px] font-extrabold text-white sm:text-[52px]">{p.headline || p.title}</h1>
          {p.headline && <p className="mt-3 font-display text-xl font-bold text-accent-soft">{p.title}</p>}
        </div>
      </header>

      <div className="border-b border-line bg-panel">
        <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-4 py-6 md:grid-cols-3 lg:grid-cols-[repeat(6,minmax(0,1fr))_auto]">
          {facts.filter(([, v]) => v).map(([k, v]) => (
            <div key={k}>
              <dt className="text-[13px] text-mut">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
          <div className="col-span-2 flex items-end md:col-span-1">
            <ShareButton title={p.title} className="rounded-lg border border-line px-4 py-2 text-[14.5px] hover:border-accent" />
          </div>
        </dl>
      </div>

      <div className="wrap grid gap-12 py-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          {(p.overview || p.summary) && (
            <section aria-labelledby="ov">
              <h2 id="ov" className="text-3xl font-extrabold">Overview</h2>
              <div className="prose-site mt-4 text-[17px]">
                {p.overview ? <RichText data={p.overview as never} /> : <p>{p.summary}</p>}
              </div>
            </section>
          )}
          {p.responsibilities && p.responsibilities.length > 0 && (
            <section aria-labelledby="resp" className="mt-10">
              <h2 id="resp" className="text-2xl font-extrabold">My responsibilities</h2>
              <ul className="mt-4 grid gap-2.5">
                {p.responsibilities.map((r) => (
                  <li key={r.id} className="flex gap-3"><span aria-hidden className="mt-2.5 h-1.5 w-3 shrink-0 bg-accent" />{r.item}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {p.scope && p.scope.length > 0 && (
          <aside aria-labelledby="scope" className="h-fit rounded-xl border border-line bg-panel p-6">
            <h2 id="scope" className="text-xl font-extrabold">Scope of work</h2>
            <ul className="mt-4 divide-y divide-line">
              {p.scope.map((x) => <li key={x.id} className="py-2.5">{x.item}</li>)}
            </ul>
          </aside>
        )}
      </div>

      {((p.delivered && p.delivered.length > 0) || (p.activities && p.activities.length > 0)) && (
        <section aria-labelledby="deliv" className="bg-steel py-14 text-on-steel">
          <div className="wrap">
            {p.delivered && p.delivered.length > 0 && (
              <>
                <h2 id="deliv" className="text-3xl font-extrabold text-white">What I delivered</h2>
                <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                  {p.delivered.map((d) => (
                    <li key={d.id} className="rounded-xl bg-steel-2 p-6">
                      {d.value && <p className="font-display text-4xl font-extrabold text-white">{d.value}</p>}
                      {d.unit && <p className="text-[14px] text-on-steel-mut">{d.unit}</p>}
                      <h3 className="mt-3 text-lg font-bold text-accent-soft">{d.title}</h3>
                      {d.text && <p className="mt-1 text-[15px] text-on-steel-mut">{d.text}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {p.activities && p.activities.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <h3 className="mr-2 font-bold text-white">Construction activities</h3>
                {p.activities.map((a) => <span key={a.id} className="rounded-full border border-white/20 px-3 py-1 text-[14px]">{a.item}</span>)}
              </div>
            )}
          </div>
        </section>
      )}

      {p.challenges && p.challenges.length > 0 && (
        <section aria-labelledby="chal" className="wrap py-14">
          <h2 id="chal" className="text-3xl font-extrabold">Challenges and how they were solved</h2>
          <ol className="mt-8 grid gap-4">
            {p.challenges.map((c, i) => (
              <li key={c.id} className="grid overflow-hidden rounded-xl border border-line bg-panel md:grid-cols-2">
                <div className="p-6"><p className="text-[13px] font-semibold tracking-wide text-mut uppercase">Challenge {i + 1}</p><p className="mt-2">{c.challenge}</p></div>
                <div className="border-t border-line bg-chip/50 p-6 md:border-t-0 md:border-l"><p className="text-[13px] font-semibold tracking-wide text-link uppercase">Solution and result</p><p className="mt-2">{c.solution}</p></div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="gal" className="wrap py-14">
          <h2 id="gal" className="mb-6 text-3xl font-extrabold">Site gallery</h2>
          <FilterableGallery slides={gallery} activities={photoActivities.map((a) => ({ label: a.label, value: a.value }))} />
          <p className="mt-4 text-[14px] text-mut">Click any photo for the full-screen viewer, with zoom, swipe, captions and the keyboard arrows.</p>
        </section>
      )}

      {(beforeAfter.length > 0 || videos.length > 0) && (
        <section className="wrap grid gap-10 pb-14 lg:grid-cols-2">
          {beforeAfter.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold">Before and after</h2>
              <div className="grid gap-8">{beforeAfter.map((b) => <BeforeAfter key={b.id} before={toSlide(b.b!)} after={toSlide(b.a!)} caption={b.caption} />)}</div>
            </div>
          )}
          {videos.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold">Project video</h2>
              <div className="grid gap-6">
                {videos.map((v) => (
                  <figure key={v.id}><VideoPlayer video={v} /><figcaption className="mt-2 text-[14.5px] text-mut">{v.title}</figcaption></figure>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {(docs.length > 0 || related.length > 0) && (
        <section className="border-t border-line bg-panel py-14">
          <div className="wrap grid gap-12 lg:grid-cols-2">
            {docs.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">Approved documents</h2>
                <ul className="mt-5 grid gap-3">
                  {docs.map((d) => (
                    <li key={d!.id} className="flex items-center gap-4 rounded-xl border border-line p-4">
                      <IconFile size={22} className="shrink-0 text-link" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{d!.title}</p>
                        <p className="text-[13.5px] text-mut">{d!.mimeType === 'application/pdf' ? 'PDF' : 'Image'}{d!.filesize ? ` · ${fmtSize(d!.filesize)}` : ''}</p>
                      </div>
                      <a href={d!.url!} target="_blank" rel="noopener" className="link-arrow">Open</a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[13.5px] text-mut">Drawings, procedures and client-controlled documents are never published.</p>
              </div>
            )}
            {related.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">Related projects</h2>
                <ul className="mt-5 grid gap-5 sm:grid-cols-2">{related.slice(0, 2).map((r) => <li key={r.id}><ProjectCard project={r} /></li>)}</ul>
              </div>
            )}
          </div>
        </section>
      )}

      {!hero && gallery.length === 0 && (
        <div className="wrap pb-10"><PhotoSlot label="Photos for this project will appear here once approved." className="h-40 rounded-xl" /></div>
      )}

      <section className="bg-steel text-on-steel">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
          <h2 className="max-w-xl text-2xl font-extrabold text-white sm:text-3xl">Need this kind of execution on your next project?</h2>
          <div className="flex flex-wrap gap-2.5">
            <a href="/cv/download" className={btnPrimary}><IconDownload /> Download CV</a>
            <Link href="/contact" className={btnGhostDark}>Contact {s.name.split(' ')[0]}</Link>
          </div>
        </div>
      </section>
    </article>
  )
}
