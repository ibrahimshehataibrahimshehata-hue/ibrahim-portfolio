import Link from 'next/link'
import type { ReactNode } from 'react'

export function SectionHead({ title, href, linkLabel, id, eyebrow }: { title: string; href?: string; linkLabel?: string; id?: string; eyebrow?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        {eyebrow && <p className="mb-2 text-sm font-semibold tracking-wide text-link uppercase">{eyebrow}</p>}
        <h2 id={id} className="text-3xl font-extrabold sm:text-[40px]">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="link-arrow">
          {linkLabel ?? 'See all'} →
        </Link>
      )}
    </div>
  )
}

/** Dark banner at the top of inner pages. */
export function PageHero({ title, eyebrow, children, crumbs }: { title: string; eyebrow?: string; children?: ReactNode; crumbs?: { label: string; href: string }[] }) {
  return (
    <section className="bg-steel text-on-steel">
      <div className="wrap py-12 sm:py-16">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-on-steel-mut">
            <ol className="flex flex-wrap gap-1.5">
              <li><Link href="/" className="no-underline hover:underline">Home</Link></li>
              {crumbs.map((c) => (
                <li key={c.href} className="before:mr-1.5 before:content-['/']">
                  <Link href={c.href} className="no-underline hover:underline">{c.label}</Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="mb-3 text-[15px] text-on-steel-mut">{eyebrow}</p>}
        <h1 className="max-w-4xl text-4xl font-extrabold text-white sm:text-[54px]">{title}</h1>
        {children && <div className="mt-5 max-w-3xl text-lg text-[#c4cdd4]">{children}</div>}
      </div>
    </section>
  )
}

export function Chip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-block rounded-full bg-chip px-3 py-1 text-[13px] font-medium ${className}`}>{children}</span>
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-line p-8 text-center text-mut">{children}</div>
}

export const btnPrimary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-white no-underline hover:bg-[#c9461d]'
export const btnGhostDark = 'inline-flex items-center justify-center gap-2 rounded-lg border border-[#475865] px-5 py-3 text-on-steel no-underline hover:border-accent-soft hover:text-white'
export const btnGhost = 'inline-flex items-center justify-center gap-2 rounded-lg border border-line px-5 py-3 no-underline hover:border-accent'
