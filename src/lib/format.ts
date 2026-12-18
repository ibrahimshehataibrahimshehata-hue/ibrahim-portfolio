const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const year = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'UTC' })

export const fmtMonth = (d?: string | null) => (d ? month.format(new Date(d)) : '')
export const fmtDay = (d?: string | null) => (d ? day.format(new Date(d)) : '')
export const fmtYear = (d?: string | null) => (d ? year.format(new Date(d)) : '')

export function fmtRange(start?: string | null, end?: string | null, ongoing = 'present') {
  if (!start && !end) return ''
  return `${fmtMonth(start) || '…'} – ${end ? fmtMonth(end) : ongoing}`
}

export function isExpired(d?: string | null) {
  return d ? new Date(d).getTime() < Date.now() : false
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** "2019 – 2021", "2022" when it starts and ends in the same year, "2026 – present" when ongoing. */
export function yearSpan(start?: string | null, end?: string | null) {
  const a = fmtYear(start)
  if (!end) return a ? `${a} – present` : ''
  const b = fmtYear(end)
  return a === b ? a : `${a} – ${b}`
}
