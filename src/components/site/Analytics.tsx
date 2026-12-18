'use client'
import Link from 'next/link'
import Script from 'next/script'
import { useEffect, useState } from 'react'

/**
 * Google Analytics is only loaded when the owner has switched it on in the admin AND the visitor accepts.
 * Until then nothing is sent to Google.
 */
export function Analytics({ measurementId }: { measurementId: string }) {
  const [choice, setChoice] = useState<'granted' | 'denied' | null | undefined>(undefined)
  useEffect(() => {
    const v = localStorage.getItem('analytics-consent')
    setChoice(v === 'granted' || v === 'denied' ? v : null)
  }, [])
  const decide = (v: 'granted' | 'denied') => {
    localStorage.setItem('analytics-consent', v)
    setChoice(v)
  }
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return null
  return (
    <>
      {choice === 'granted' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${measurementId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {choice === null && (
        <div role="dialog" aria-label="Analytics cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-line bg-panel p-4 text-[15px] shadow-2xl sm:p-5">
          <p>
            May this site use Google Analytics cookies to count visits? No advertising, and you can change your mind on the{' '}
            <Link href="/privacy" className="text-link underline">privacy page</Link>.
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => decide('granted')} className="rounded-lg bg-accent px-4 py-2 font-semibold text-white">Allow</button>
            <button type="button" onClick={() => decide('denied')} className="rounded-lg border border-line px-4 py-2">No thanks</button>
          </div>
        </div>
      )}
    </>
  )
}

export function ResetConsent() {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="rounded-lg border border-line px-4 py-2"
      onClick={() => {
        localStorage.removeItem('analytics-consent')
        setDone(true)
        location.reload()
      }}
    >
      {done ? 'Reset' : 'Change my analytics choice'}
    </button>
  )
}
