import { getProfiles, getSettings } from '../../lib/data'
import { whatsappGreeting, whatsappLink } from '../../lib/whatsapp'
import { IconLinkedIn, IconWhatsApp } from './Icons'

const btn =
  'group relative flex size-13 items-center justify-center rounded-full text-white shadow-lg shadow-black/25 ring-2 ring-white/80 transition hover:scale-105 focus-visible:scale-105 dark:ring-white/15'
const tip =
  'pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md bg-steel-3 px-2.5 py-1 text-sm font-semibold text-white opacity-0 shadow transition group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:hidden'

/** Floating WhatsApp and LinkedIn buttons, shown on every page once their links are set. */
export async function ContactDock() {
  const [s, profiles] = await Promise.all([getSettings(), getProfiles()])
  const wa = whatsappLink(s.whatsapp, whatsappGreeting)
  const linkedin = profiles.find((p) => p.platform === 'linkedin')?.url
  if (!wa && !linkedin) return null
  return (
    <nav aria-label="Quick contact" className="fixed right-4 bottom-4 z-40 flex flex-col gap-3 print:hidden sm:right-6 sm:bottom-6">
      {linkedin && (
        <a href={linkedin} target="_blank" rel="noopener noreferrer me" aria-label="Open my LinkedIn profile (opens in a new tab)" className={`${btn} bg-[#0a66c2]`}>
          <IconLinkedIn />
          <span className={tip}>LinkedIn profile</span>
        </a>
      )}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat with me on WhatsApp (opens in a new tab)" className={`${btn} bg-[#1fa855]`}>
          <IconWhatsApp size={27} />
          <span className={tip}>Chat on WhatsApp</span>
        </a>
      )}
    </nav>
  )
}
