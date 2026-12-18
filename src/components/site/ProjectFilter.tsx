'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { type ReactNode, useMemo } from 'react'

type Item = { id: number; categories: string[]; country: string | null; text: string; node: ReactNode }
type Opt = { label: string; value: string }

/** Filters the server-rendered project cards. The current filter lives in the URL, so it can be shared and bookmarked. */
export function ProjectFilter({ items, categories, countries }: { items: Item[]; categories: Opt[]; countries: Opt[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const cat = params.get('category') ?? ''
  const country = params.get('country') ?? ''
  const q = params.get('q') ?? ''

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    router.replace(`${pathname}${next.size ? `?${next}` : ''}`, { scroll: false })
  }

  const shown = useMemo(
    () =>
      items.filter(
        (i) =>
          (!cat || i.categories.includes(cat)) &&
          (!country || i.country === country) &&
          (!q || i.text.toLowerCase().includes(q.toLowerCase())),
      ),
    [items, cat, country, q],
  )
  const count = (v: string) => items.filter((i) => i.categories.includes(v)).length
  const usedCountries = countries.filter((c) => items.some((i) => i.country === c.value))

  return (
    <div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Filter by category">
        <button type="button" aria-pressed={!cat} onClick={() => set('category', '')} className={`shrink-0 rounded-full border px-4 py-2 text-[14.5px] ${!cat ? 'border-steel bg-steel text-white dark:border-accent dark:bg-accent' : 'border-line hover:border-accent'}`}>
          All <span className="opacity-70">{items.length}</span>
        </button>
        {categories.filter((c) => count(c.value) > 0 || cat === c.value).map((c) => (
          <button key={c.value} type="button" aria-pressed={cat === c.value} onClick={() => set('category', cat === c.value ? '' : c.value)} className={`shrink-0 rounded-full border px-4 py-2 text-[14.5px] ${cat === c.value ? 'border-steel bg-steel text-white dark:border-accent dark:bg-accent' : 'border-line hover:border-accent'}`}>
            {c.label} <span className="opacity-70">{count(c.value)}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="flex-1">
          <span className="sr-only">Search projects</span>
          <input type="search" defaultValue={q} placeholder="Search by project, client, place or role" onChange={(e) => set('q', e.target.value)} className="w-full min-w-[220px] rounded-lg border border-line bg-panel px-4 py-2.5" />
        </label>
        {usedCountries.length > 1 && (
          <label>
            <span className="sr-only">Country</span>
            <select value={country} onChange={(e) => set('country', e.target.value)} className="h-full rounded-lg border border-line bg-panel px-3 py-2.5">
              <option value="">All countries</option>
              {usedCountries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>
        )}
      </div>
      <p className="mt-5 mb-4 text-[14.5px] text-mut" aria-live="polite">
        {shown.length === items.length ? `${items.length} projects` : `Showing ${shown.length} of ${items.length} projects`}
      </p>
      {shown.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((i) => <li key={i.id}>{i.node}</li>)}</ul>
      ) : (
        <div className="rounded-xl border border-dashed border-line p-8 text-center text-mut">
          No projects match this filter.{' '}
          <button type="button" className="text-link underline" onClick={() => router.replace(pathname, { scroll: false })}>Clear filters</button>
        </div>
      )}
    </div>
  )
}
