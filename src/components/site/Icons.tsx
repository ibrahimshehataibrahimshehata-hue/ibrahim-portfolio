type P = { className?: string; size?: number }
const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true as const, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const })

export const IconDownload = ({ className, size = 16 }: P) => (<svg {...base(size)} className={className}><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" /></svg>)
export const IconSearch = ({ className, size = 18 }: P) => (<svg {...base(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>)
export const IconMoon = ({ className, size = 18 }: P) => (<svg {...base(size)} className={className}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>)
export const IconSun = ({ className, size = 18 }: P) => (<svg {...base(size)} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>)
export const IconMenu = ({ className, size = 22 }: P) => (<svg {...base(size)} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>)
export const IconClose = ({ className, size = 22 }: P) => (<svg {...base(size)} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>)
export const IconChevron = ({ className, size = 12 }: P) => (<svg {...base(size)} className={className}><path d="m6 9 6 6 6-6" /></svg>)
export const IconExternal = ({ className, size = 14 }: P) => (<svg {...base(size)} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>)
export const IconPlay = ({ className, size = 22 }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}><path d="M8 5v14l11-7z" fill="currentColor" /></svg>)
export const IconPin = ({ className, size = 14 }: P) => (<svg {...base(size)} className={className}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>)
export const IconCheck = ({ className, size = 16 }: P) => (<svg {...base(size)} className={className}><path d="m5 12 5 5 9-10" /></svg>)
export const IconFile = ({ className, size = 16 }: P) => (<svg {...base(size)} className={className}><path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z" /><path d="M14 3v4h4" /></svg>)
export const IconWhatsApp = ({ className, size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
    <path d="M3.2 20.8l1.3-4.3a8.6 8.6 0 1 1 3.2 3.1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M9.1 7.6c.2-.3.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1.1 1.5 2 2.6 2.6.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.7.8c.2.1.3.3.3.5v.5c0 .3-.1.6-.4.8-.6.4-1.3.6-2 .5-2.9-.6-5.2-2.9-5.8-5.8-.1-.6.1-1.3.4-1.8z" fill="currentColor" />
  </svg>
)
export const IconLinkedIn = ({ className, size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
    <path d="M5 3.4a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM3 9.4h4V21H3zM9.4 9.4h3.8V11h.1c.5-1 1.8-2 3.7-2 4 0 4.8 2.6 4.8 6.1V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4z" fill="currentColor" />
  </svg>
)
