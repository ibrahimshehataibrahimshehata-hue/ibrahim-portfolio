import Link from 'next/link'

import { ContactForm } from '../../components/site/ContactForm'
import { HeroArt } from '../../components/site/HeroArt'
import { IconDownload } from '../../components/site/Icons'
import { Picture } from '../../components/site/Picture'
import { ProjectCard } from '../../components/site/ProjectCard'
import { SectionHead, btnGhostDark, btnPrimary } from '../../components/site/ui'
import { VideoCard } from '../../components/site/VideoCard'
import { asImage, getCertificates, getExperience, getHome, getProfiles, getProjects, getSettings, getSkills, getVideos } from '../../lib/data'
import { fmtYear } from '../../lib/format'
import { JsonLd, personLd } from '../../lib/jsonld'
import { certificateCategories, countries, labelOf } from '../../lib/options'


export default async function Home() {
  const [s, home, projects, experience, certs, videos, profiles, skills] = await Promise.all([
    getSettings(),
    getHome(),
    getProjects(),
    getExperience(),
    getCertificates(),
    getVideos(),
    getProfiles(),
    getSkills(),
  ])
  const portrait = asImage(s.portrait)
  const featured = (projects.filter((p) => p.featured).length ? projects.filter((p) => p.featured) : projects).slice(0, 3)
  const headline = certs.find((c) => c.pinned) ?? null
  const otherCerts = certs.filter((c) => c !== headline).slice(0, 3)
  const timeline = [...experience].reverse().slice(-4)
  const homeVideos = (videos.filter((v) => v.featured).length ? videos.filter((v) => v.featured) : videos).slice(0, 3)

  return (
    <>
      <JsonLd data={personLd(s, profiles, certs, skills.flatMap((g) => g.items?.map((i) => i.name) ?? []))} />

      <section className="bg-steel text-on-steel">
        <div className="wrap grid items-stretch gap-10 lg:min-h-[620px] lg:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col justify-center py-14 lg:py-20">
            {home.eyebrow && <p className="mb-3.5 text-[15px] text-on-steel-mut">{home.eyebrow}</p>}
            <h1 className="text-[44px] leading-none font-extrabold text-white sm:text-[64px]">{s.name}</h1>
            <p className="mt-3.5 mb-5 font-display text-xl leading-tight font-bold text-accent-soft sm:text-[23px]">
              {s.jobTitle}
              {s.specialty && (<><br />{s.specialty}</>)}
            </p>
            <p className="max-w-[560px] text-lg text-[#c4cdd4]">{home.intro}</p>
            {home.stats && home.stats.length > 0 && (
              <dl className="mt-8 mb-7 grid grid-cols-3 gap-4 border-t border-[#2f3e4a] pt-5">
                {home.stats.map((st) => (
                  <div key={st.id}>
                    <dt className="sr-only">{st.label}</dt>
                    <dd>
                      <b className="block font-display text-4xl leading-none text-white sm:text-[44px]">{st.value}{st.suffix}</b>
                      <span className="mt-1 block text-[13.5px] text-on-steel-mut">{st.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex flex-wrap gap-2.5">
              <a href="/cv/download" className={btnPrimary}><IconDownload /> Download CV</a>
              <Link href="/projects" className={btnGhostDark}>Explore projects</Link>
              <Link href="/certificates" className={btnGhostDark}>View certificates</Link>
              <Link href="/videos" className={btnGhostDark}>Watch videos</Link>
              <Link href="/contact" className={btnGhostDark}>Contact me</Link>
            </div>
          </div>
          <div className="relative -mx-[max(20px,4vw)] min-h-[340px] overflow-hidden lg:mx-0 lg:min-h-[520px]">
            <HeroArt className="absolute inset-0 h-full w-full" />
            {portrait && (
              <div className="absolute right-[8%] bottom-0 w-[58%] max-w-[360px] overflow-hidden rounded-t-xl shadow-2xl">
                <Picture image={portrait} size="large" priority sizes="(min-width:1024px) 360px, 60vw" className="block aspect-[4/5]" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-label="At a glance" className="border-b border-line bg-panel">
        <div className="wrap grid gap-6 py-7 md:grid-cols-3">
          {home.selectedClients && home.selectedClients.length > 0 && (
            <div><p className="text-[13px] font-semibold tracking-wide text-mut uppercase">Selected clients</p><p className="mt-1 font-display text-lg font-bold">{home.selectedClients.map((c) => c.name).join(' · ')}</p></div>
          )}
          {headline && (
            <div><p className="text-[13px] font-semibold tracking-wide text-mut uppercase">Certified</p><p className="mt-1 font-display text-lg font-bold">{headline.issuer} {headline.name}</p></div>
          )}
          {home.materials && (
            <div><p className="text-[13px] font-semibold tracking-wide text-mut uppercase">Materials</p><p className="mt-1 font-display text-lg font-bold">{home.materials}</p></div>
          )}
        </div>
      </section>

      {home.capabilities && home.capabilities.length > 0 && (
        <section className="wrap py-16 sm:py-20" aria-labelledby="cap">
          <SectionHead id="cap" title={home.capabilitiesHeading || 'What I do'} href="/skills" linkLabel="Technical skills" />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {home.capabilities.map((c, i) => (
              <li key={c.id} className="bg-panel p-6">
                <span className="font-display text-sm font-bold text-link">0{i + 1}</span>
                <h3 className="mt-2 text-xl font-extrabold">{c.title}</h3>
                <p className="mt-2 text-[15px] text-mut">{c.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {timeline.length > 0 && (
        <section className="bg-panel py-16 sm:py-20" aria-labelledby="career">
          <div className="wrap">
            <SectionHead id="career" title="Career path" href="/experience" linkLabel="Full experience timeline" />
            <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
              <span aria-hidden className="absolute top-[7px] right-0 left-0 hidden h-0.5 bg-line md:block" />
              {timeline.map((e) => (
                <li key={e.id} className="relative pl-6 md:pt-8 md:pl-0">
                  <span aria-hidden className="absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full border-[3px] border-accent bg-panel md:top-0" />
                  <p className="text-[13.5px] text-mut">{fmtYear(e.startDate)} – {e.endDate ? fmtYear(e.endDate) : 'present'}{e.country ? ` · ${labelOf(countries, e.country)}` : ''}</p>
                  <h3 className="mt-1 text-lg font-extrabold">{e.position}</h3>
                  <p className="text-[15px] text-mut">{e.employer}{e.sector ? ` · ${e.sector}` : ''}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="wrap py-16 sm:py-20" aria-labelledby="featured">
          <SectionHead id="featured" title="Featured projects" href="/projects" linkLabel="All projects" />
          <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <ProjectCard project={featured[0]} large />
            {featured.length > 1 && (
              <div className="grid gap-5">
                {featured.slice(1).map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {(headline || otherCerts.length > 0) && (
        <section className="bg-steel py-16 text-on-steel sm:py-20" aria-labelledby="creds">
          <div className={`wrap grid gap-8 ${otherCerts.length ? 'lg:grid-cols-[1.1fr_1fr]' : ''}`}>
            {headline && (
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-steel-2 p-8">
                <p className="text-sm font-semibold tracking-wide text-accent-soft uppercase">Professional certification</p>
                <h2 id="creds" className="mt-3 text-3xl font-extrabold text-white sm:text-[40px]">{headline.name}</h2>
                <p className="mt-2 text-on-steel-mut">Issued by {headline.issuer}</p>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-[15px]">
                  {headline.showNumber && headline.certificateNumber && (<div><dt className="text-on-steel-mut">Certificate no.</dt><dd className="font-semibold text-white">{headline.certificateNumber}</dd></div>)}
                  {headline.expiryDate && (<div><dt className="text-on-steel-mut">Valid until</dt><dd className="font-semibold text-white">{fmtYear(headline.expiryDate)}</dd></div>)}
                </dl>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  <Link href={`/certificates/${headline.slug}`} className={btnPrimary}>View certificate</Link>
                  {headline.verifyUrl && <a href={headline.verifyUrl} target="_blank" rel="noopener noreferrer" className={btnGhostDark}>Verify with {headline.issuer}</a>}
                </div>
              </div>
            )}
            <div className={otherCerts.length ? '' : 'flex flex-wrap items-center justify-between gap-4'}>
              {otherCerts.length > 0 && (<>
              <h2 className={`font-extrabold text-white ${headline ? 'text-2xl' : 'text-3xl'}`}>Certificates and training</h2>
              <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {otherCerts.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold text-white">{c.name}</p>
                      <p className="text-sm text-on-steel-mut">{labelOf(certificateCategories, c.category)} · {c.issuer}{c.issueDate ? ` · ${fmtYear(c.issueDate)}` : ''}</p>
                    </div>
                    <Link href={`/certificates/${c.slug}`} className="text-accent-soft no-underline hover:underline">View</Link>
                  </li>
                ))}
              </ul>
              </>)}
              <Link href="/certificates" className="mt-5 inline-block font-semibold text-accent-soft no-underline hover:underline">All certificates and training →</Link>
            </div>
          </div>
        </section>
      )}

      {homeVideos.length > 0 && (
        <section className="wrap py-16 sm:py-20" aria-labelledby="vids">
          <SectionHead id="vids" title="On site, on video" href={s.youtubeChannelUrl || '/videos'} linkLabel={s.youtubeChannelUrl ? 'YouTube channel' : 'All videos'} />
          <div className="grid gap-6 md:grid-cols-3">{homeVideos.map((v) => <VideoCard key={v.id} video={v} />)}</div>
        </section>
      )}

      {profiles.length > 0 && (
        <section className="border-y border-line bg-panel" aria-labelledby="find">
          <div className="wrap flex flex-wrap items-center gap-4 py-8">
            <h2 id="find" className="mr-4 text-xl font-extrabold">Find me on</h2>
            {profiles.map((p) => (
              <a key={p.id} href={p.url!} target="_blank" rel="noopener noreferrer me" className="rounded-lg border border-line px-4 py-2.5 font-semibold no-underline hover:border-accent">{p.label}</a>
            ))}
            <Link href="/profiles" className="link-arrow ml-auto">All profiles →</Link>
          </div>
        </section>
      )}

      <section className="wrap grid gap-10 py-16 sm:py-20 lg:grid-cols-2" aria-labelledby="contact">
        <div>
          <h2 id="contact" className="text-3xl font-extrabold sm:text-[40px]">{home.contactHeading || "Planning a project? Let's talk."}</h2>
          {home.contactText && <p className="mt-4 max-w-lg text-lg text-mut">{home.contactText}</p>}
          {s.responseTime && <p className="mt-3 text-mut">I usually reply within {s.responseTime}.</p>}
          <p className="mt-5 text-[15px]">
            {s.publicEmail && <a href={`mailto:${s.publicEmail}`} className="text-link">{s.publicEmail}</a>}
            {s.publicEmail && s.location && ' · '}
            {s.location}
          </p>
        </div>
        <ContactForm compact />
      </section>
    </>
  )
}
