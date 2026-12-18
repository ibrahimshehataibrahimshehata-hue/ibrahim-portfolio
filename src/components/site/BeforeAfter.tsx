'use client'
import { useId, useState } from 'react'

import type { Slide } from '../../lib/slides'

/** Drag (or use arrow keys on) the handle to compare two photos of the same spot. */
export function BeforeAfter({ before, after, caption }: { before: Slide; after: Slide; caption?: string | null }) {
  const [pos, setPos] = useState(50)
  const id = useId()
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-steel-2 select-none">
        <img src={after.src} srcSet={after.srcSet.map((s) => `${s.src} ${s.width}w`).join(', ')} sizes="(min-width:1024px) 50vw, 100vw" alt={`After: ${after.alt}`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before.src} srcSet={before.srcSet.map((s) => `${s.src} ${s.width}w`).join(', ')} sizes="(min-width:1024px) 50vw, 100vw" alt={`Before: ${before.alt}`} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        </div>
        <span aria-hidden className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-steel shadow-lg">⇆</span>
        </span>
        <span className="pointer-events-none absolute top-3 left-3 rounded bg-black/65 px-2 py-1 text-xs font-semibold text-white">Before</span>
        <span className="pointer-events-none absolute top-3 right-3 rounded bg-black/65 px-2 py-1 text-xs font-semibold text-white">After</span>
        <label htmlFor={id} className="sr-only">Compare before and after</label>
        <input id={id} type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      {caption && <figcaption className="mt-2 text-[14.5px] text-mut">{caption}</figcaption>}
    </figure>
  )
}
