'use client'
import { useState } from 'react'

/** Uses the phone's share sheet where available, otherwise copies the link. */
export function ShareButton({ title, className = '' }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = location.href.split('?')[0]
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch {
        /* cancelled */
        return
      }
    }
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  return (
    <button type="button" onClick={share} className={className}>
      {copied ? 'Link copied' : 'Share'}
    </button>
  )
}
