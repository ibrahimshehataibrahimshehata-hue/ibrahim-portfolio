import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Sans } from 'next/font/google'
import { draftMode } from 'next/headers'
import React from 'react'

import { Analytics } from '../../components/site/Analytics'
import { ContactDock } from '../../components/site/ContactDock'
import { Footer } from '../../components/site/Footer'
import { HeaderNav } from '../../components/site/HeaderNav'
import { LivePreviewListener } from '../../components/site/LivePreviewListener'
import { themeScript } from '../../components/site/ThemeToggle'
import { asImage, getSettings } from '../../lib/data'
import { siteUrl } from '../../lib/format'
import { nav } from '../../lib/nav'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-archivo', display: 'swap' })
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const title = `${s.name}, ${s.jobTitle}`
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${title}${s.specialty ? ` | ${s.specialty}` : ''}`, template: `%s | ${s.name}` },
    description: s.metaDescription ?? undefined,
    applicationName: s.name,
    authors: [{ name: s.name }],
    openGraph: { type: 'website', siteName: s.name, locale: 'en_GB' },
    twitter: { card: 'summary_large_image' },
    alternates: { canonical: '/' },
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#16212a' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1318' },
  ],
}

/** A small square-ish version of the owner's portrait for the header, if one is approved. */
function headerPhoto(v: unknown): string | null {
  const img = asImage(v)
  return img ? (img.sizes?.thumb?.url ?? img.url ?? null) : null
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [s, draft] = await Promise.all([getSettings(), draftMode()])
  return (
    <html lang="en" className={`${archivo.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 rounded bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        {draft.isEnabled && (
          <div className="bg-accent py-1.5 text-center text-sm text-white">
            Preview: you are seeing unpublished changes.{' '}
            <a href="/preview-mode/exit" className="font-semibold underline">Exit preview</a>
          </div>
        )}
        <HeaderNav items={nav} name={s.name} jobTitle={s.jobTitle} photo={headerPhoto(s.portrait)} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <ContactDock />
        {s.analyticsEnabled && s.gaMeasurementId && !draft.isEnabled && <Analytics measurementId={s.gaMeasurementId} />}
        {draft.isEnabled && <LivePreviewListener serverURL={siteUrl()} />}
      </body>
    </html>
  )
}
