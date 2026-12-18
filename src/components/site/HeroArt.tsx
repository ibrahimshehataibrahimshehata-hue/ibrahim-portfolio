/** Abstract pipe rack at dusk: the identity illustration from the approved design. Decorative only. */
export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 620" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ha-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a5466" /><stop offset=".55" stopColor="#22313d" /><stop offset="1" stopColor="#16212a" /></linearGradient>
        <linearGradient id="ha-pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3dbe0" /><stop offset=".45" stopColor="#8c9aa5" /><stop offset="1" stopColor="#36444f" /></linearGradient>
        <linearGradient id="ha-po" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f39368" /><stop offset=".5" stopColor="#e2582c" /><stop offset="1" stopColor="#8a3014" /></linearGradient>
        <linearGradient id="ha-pv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#36444f" /><stop offset=".4" stopColor="#c2ccd2" /><stop offset="1" stopColor="#36444f" /></linearGradient>
      </defs>
      <rect width="600" height="620" fill="url(#ha-sk)" />
      <g fill="#2a3a46"><rect x="60" y="170" width="40" height="450" /><rect x="84" y="120" width="10" height="56" /><rect x="460" y="90" width="58" height="530" /><path d="M446 90h86l-12-22h-62z" /><rect x="300" y="210" width="28" height="410" /></g>
      <g stroke="#4f616e" strokeWidth="8"><path d="M130 620V240M310 620V240M490 620V240" /></g>
      <g stroke="#43535f" strokeWidth="7" fill="none"><path d="M110 250h420M110 370h420" /><path d="M130 250l180 120M310 250l180 120" strokeWidth="3" /></g>
      <rect y="210" width="600" height="38" fill="url(#ha-pg)" />
      <rect y="270" width="600" height="24" fill="url(#ha-pg)" />
      <rect y="318" width="600" height="44" fill="url(#ha-po)" />
      <rect y="390" width="600" height="20" fill="url(#ha-pg)" />
      <g fill="#62727e"><rect x="200" y="202" width="12" height="54" rx="2" /><rect x="218" y="202" width="12" height="54" rx="2" /><rect x="380" y="310" width="12" height="60" rx="2" /><rect x="398" y="310" width="12" height="60" rx="2" /></g>
      <g stroke="#f6dccb" strokeWidth="2.5" opacity=".8"><path d="M150 318v44M540 210v38" /></g>
      <rect x="246" y="60" width="26" height="150" fill="url(#ha-pv)" />
      <rect x="238" y="128" width="42" height="11" rx="2" fill="#6d7d89" />
      <rect y="470" width="600" height="150" fill="#16212a" opacity=".55" />
    </svg>
  )
}
