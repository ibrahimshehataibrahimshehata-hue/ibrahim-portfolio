'use client'
import { useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Captions from 'yet-another-react-lightbox/plugins/captions'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/plugins/captions.css'
import 'yet-another-react-lightbox/plugins/counter.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'
import 'yet-another-react-lightbox/styles.css'

import type { Slide } from '../../lib/slides'

/** Photo grid that opens a full-screen viewer with zoom, captions, thumbnails and keyboard/swipe navigation. */
export function Gallery({ slides, layout = 'grid' }: { slides: Slide[]; layout?: 'grid' | 'masonry' }) {
  const [index, setIndex] = useState(-1)
  if (!slides.length) return null
  return (
    <>
      <ul className={layout === 'masonry' ? 'columns-2 gap-3 md:columns-3 lg:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid' : 'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4'}>
        {slides.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden rounded-lg bg-chip"
              style={s.blur ? { backgroundImage: `url(${s.blur})`, backgroundSize: 'cover' } : undefined}
              aria-label={`Open photo ${i + 1} of ${slides.length}${s.caption ? `: ${s.caption}` : ''}`}
            >
              <img
                src={s.thumb}
                alt={s.alt}
                loading="lazy"
                decoding="async"
                width={s.width}
                height={s.height}
                className={`w-full transition duration-500 group-hover:scale-[1.03] ${layout === 'grid' ? 'aspect-[4/3] object-cover' : 'h-auto'}`}
              />
              {s.caption && (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-8 text-left text-[13px] text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {s.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides.map((s) => ({ src: s.src, width: s.width, height: s.height, srcSet: s.srcSet, alt: s.alt, description: s.caption || undefined }))}
        plugins={[Captions, Counter, Fullscreen, Thumbnails, Zoom]}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
        captions={{ descriptionTextAlign: 'center', descriptionMaxLines: 3 }}
        thumbnails={{ width: 96, height: 64, border: 0, gap: 8, padding: 0, imageFit: 'cover' }}
        counter={{ container: { style: { top: 'unset', bottom: 0 } } }}
        styles={{ container: { backgroundColor: 'rgba(8, 12, 15, .96)' } }}
      />
    </>
  )
}
