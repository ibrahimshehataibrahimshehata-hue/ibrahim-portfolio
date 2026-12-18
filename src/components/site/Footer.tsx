import Link from 'next/link'

import { getProfiles, getSettings } from '../../lib/data'
import { whatsappGreeting, whatsappLink } from '../../lib/whatsapp'

export async function Footer() {
  const [s, profiles] = await Promise.all([getSettings(), getProfiles()])
  const year = new Date().getFullYear()
  const wa = whatsappLink(s.whatsapp, whatsappGreeting)
  return (
    <footer className="mt-auto bg-steel-3 text-on-steel-mut">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-extrabold text-white">{s.name}</p>
          <p>{s.jobTitle}{s.specialty ? ` · ${s.specialty}` : ''}</p>
          {s.location && <p className="mt-2 text-sm">{s.location}</p>}
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[15px]">
            {[
              ['Projects', '/projects'],
              ['Experience', '/experience'],
              ['Certificates', '/certificates'],
              ['Skills', '/skills'],
              ['Videos', '/videos'],
              ['Gallery', '/gallery'],
              ['My CV', '/cv'],
              ['Contact', '/contact'],
            ].map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="no-underline hover:text-white hover:underline">{l}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {(profiles.length > 0 || wa) && (
            <ul className="flex flex-wrap gap-2">
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="block rounded-md border border-white/15 px-3 py-1.5 text-sm no-underline hover:border-accent hover:text-white">
                    WhatsApp
                  </a>
                </li>
              )}
              {profiles.map((p) => (
                <li key={p.id}>
                  <a href={p.url!} target="_blank" rel="noopener noreferrer me" className="block rounded-md border border-white/15 px-3 py-1.5 text-sm no-underline hover:border-accent hover:text-white">
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a href="/cv/download" className="mt-4 inline-block font-semibold text-accent-soft no-underline hover:underline">Download CV →</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap justify-between gap-2 py-5 text-[13.5px]">
          <span>© {year} {s.name}</span>
          <span>
            <Link href="/privacy" className="no-underline hover:underline">Privacy</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
