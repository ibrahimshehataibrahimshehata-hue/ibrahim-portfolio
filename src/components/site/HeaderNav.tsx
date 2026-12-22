'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { NavItem } from '../../lib/nav'
import { IconChevron, IconClose, IconDownload, IconMenu, IconSearch } from './Icons'
import { ThemeToggle } from './ThemeToggle'

export function HeaderNav({ items, name, jobTitle, photo }: { items: NavItem[]; name: string; jobTitle: string; photo?: string | null }) {
  const pathname = usePathname()
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const ref = useRef<HTMLElement>(null)

  // Close menus on navigation, Escape and outside clicks.
  useEffect(() => {
    setOpen(null)
    setMobile(false)
  }, [pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setMobile(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])
  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
  }, [mobile])

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href.split('?')[0]))

  return (
    <header ref={ref} className="sticky top-0 z-40 bg-steel text-on-steel shadow-[0_1px_0_#ffffff14]">
      <div className="wrap flex h-[72px] items-center gap-4">
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-3 no-underline">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- a 40px header thumbnail; already resized on upload
            <img src={photo} alt="" aria-hidden width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2 ring-accent" />
          ) : (
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent font-display text-[15px] font-extrabold text-white">IS</span>
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[17px] font-extrabold text-white">{name}</span>
            <span className="block truncate text-[12.5px] text-on-steel-mut">{jobTitle}</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {items.map((item) =>
              item.children ? (
                <li key={item.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={open === item.label}
                    aria-controls={`menu-${item.label}`}
                    onClick={() => setOpen(open === item.label ? null : item.label)}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[15px] hover:bg-white/10 ${active(item.href) ? 'text-white' : 'text-on-steel'}`}
                  >
                    {item.label} <IconChevron className={open === item.label ? 'rotate-180' : ''} />
                  </button>
                  {open === item.label && (
                    <div
                      id={`menu-${item.label}`}
                      className={`absolute top-[calc(100%+14px)] right-0 rounded-b-xl bg-panel p-5 text-ink shadow-[0_24px_48px_-16px_#0008] ${item.children.length > 4 ? 'w-[620px]' : 'w-[340px]'}`}
                    >
                      <div className="mb-2 flex items-center justify-between border-b border-line pb-2.5">
                        <b className="font-display">{item.label === 'Projects' ? 'Projects by category' : item.label}</b>
                        <Link href={item.href} className="link-arrow text-sm">
                          All {item.label.toLowerCase()} →
                        </Link>
                      </div>
                      <ul className={`grid gap-x-6 ${item.children.length > 4 ? 'grid-cols-2' : ''}`}>
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="block rounded-md px-2 py-2 no-underline hover:bg-chip">
                              {c.label}
                              {c.note && <span className="block text-[13px] text-mut">{c.note}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {item.footer && (
                        <Link href={item.footer.href} className="mt-2 block rounded-lg bg-chip px-3.5 py-3 text-[14.5px] no-underline hover:underline">
                          {item.footer.label}
                        </Link>
                      )}
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    aria-current={active(item.href) ? 'page' : undefined}
                    className={`block rounded-md px-2.5 py-2 text-[15px] no-underline hover:bg-white/10 ${active(item.href) ? 'text-white underline decoration-accent decoration-2 underline-offset-[10px]' : ''}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/search" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-white/10" aria-label="Search the site">
            <IconSearch />
          </Link>
          <ThemeToggle />
          <a href="/cv/download" className="ml-1 hidden items-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 py-2.5 text-[15px] font-semibold text-white no-underline hover:bg-[#c9461d] sm:flex">
            <IconDownload /> Download CV
          </a>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg hover:bg-white/10 xl:hidden"
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {mobile && (
        <div id="mobile-menu" className="fixed inset-x-0 top-[72px] bottom-0 overflow-y-auto bg-steel pb-10 xl:hidden">
          <nav aria-label="Mobile" className="wrap">
            <ul className="divide-y divide-white/10">
              {items.map((item) => (
                <li key={item.label} className="py-1">
                  <Link href={item.href} className="block py-3 font-display text-xl font-bold text-white no-underline">
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="mb-3 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block py-2 text-[15px] text-on-steel-mut no-underline hover:text-white">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                      {item.footer && (
                        <li>
                          <Link href={item.footer.href} className="block py-2 text-[15px] text-on-steel-mut no-underline hover:text-white">
                            Photo gallery
                          </Link>
                        </li>
                      )}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <a href="/cv/download" className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3.5 font-semibold text-white no-underline">
              <IconDownload /> Download CV
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
