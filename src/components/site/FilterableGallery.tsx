'use client'
import { useMemo, useState } from 'react'

import type { Slide } from '../../lib/slides'
import { Gallery } from './Gallery'

type Opt = { label: string; value: string }

/** Gallery with activity tabs, and optionally a project selector. */
export function FilterableGallery({ slides, activities, projects, layout = 'grid' }: { slides: Slide[]; activities: Opt[]; projects?: Opt[]; layout?: 'grid' | 'masonry' }) {
  const [activity, setActivity] = useState('')
  const [project, setProject] = useState('')
  const used = activities.filter((a) => slides.some((s) => s.activity === a.value))
  const shown = useMemo(
    () => slides.filter((s) => (!activity || s.activity === activity) && (!project || s.project?.slug === project)),
    [slides, activity, project],
  )
  return (
    <div>
      {(used.length > 1 || (projects && projects.length > 1)) && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {used.length > 1 && (
            <div role="group" aria-label="Filter by activity" className="flex flex-wrap gap-2">
              {[{ label: 'All', value: '' }, ...used].map((a) => (
                <button key={a.value} type="button" aria-pressed={activity === a.value} onClick={() => setActivity(a.value)} className={`rounded-full border px-3.5 py-1.5 text-[14px] ${activity === a.value ? 'border-steel bg-steel text-white dark:border-accent dark:bg-accent' : 'border-line hover:border-accent'}`}>
                  {a.label}
                </button>
              ))}
            </div>
          )}
          {projects && projects.length > 1 && (
            <label className="w-full min-w-0 sm:ml-auto sm:w-auto sm:max-w-sm">
              <span className="sr-only">Project</span>
              <select value={project} onChange={(e) => setProject(e.target.value)} className="w-full max-w-full truncate rounded-lg border border-line bg-panel px-3 py-2 sm:w-auto">
                <option value="">All projects</option>
                {projects.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{shown.length} photos shown</p>
      <Gallery key={`${activity}-${project}`} slides={shown} layout={layout} />
      {shown.length === 0 && <p className="text-mut">No photos for this filter.</p>}
    </div>
  )
}
