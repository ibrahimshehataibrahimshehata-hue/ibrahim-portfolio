import type { Media } from '../payload-types'

/** Plain, serialisable description of an approved photo for client components. */
export type Slide = {
  id: number
  src: string
  width: number
  height: number
  srcSet: { src: string; width: number; height: number }[]
  thumb: string
  alt: string
  caption: string
  blur?: string
  activity?: string | null
  project?: { title: string; slug: string } | null
  takenAt?: string | null
}

export function toSlide(m: Media): Slide {
  const s = m.sizes ?? {}
  const variants = [s.thumb, s.card, s.large].filter((v) => v?.url && v.width && v.height) as { url: string; width: number; height: number }[]
  const best = s.large?.url ? s.large : s.card?.url ? s.card : null
  const proj = m.project && typeof m.project === 'object' && m.project._status === 'published' ? { title: m.project.title, slug: m.project.slug ?? '' } : null
  return {
    id: m.id,
    src: best?.url || m.url || '',
    width: best?.width || m.width || 1600,
    height: best?.height || m.height || 1200,
    srcSet: variants.map((v) => ({ src: v.url, width: v.width, height: v.height })),
    thumb: s.thumb?.url || s.card?.url || m.url || '',
    alt: m.alt || m.caption || '',
    caption: m.caption || '',
    blur: m.blurDataURL || undefined,
    activity: m.activity,
    project: proj,
    takenAt: m.takenAt,
  }
}
