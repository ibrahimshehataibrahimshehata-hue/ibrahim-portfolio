import type { Media } from '../../payload-types'

type Size = 'thumb' | 'card' | 'large'

/**
 * Responsive photo using the WebP/AVIF variants Payload made at upload time.
 * Loads lazily by default, with the blurred placeholder as background while it loads.
 */
export function Picture({
  image,
  size = 'card',
  className = '',
  imgClassName = 'h-full w-full object-cover',
  priority = false,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  alt,
}: {
  image: Media
  size?: Size
  className?: string
  imgClassName?: string
  priority?: boolean
  sizes?: string
  alt?: string
}) {
  const s = image.sizes ?? {}
  const webp = [s.thumb, s.card, s.large].filter((v) => v?.url && v.width).map((v) => `${v!.url} ${v!.width}w`)
  const avif = [s.cardAvif, s.largeAvif].filter((v) => v?.url && v.width).map((v) => `${v!.url} ${v!.width}w`)
  const fallback = s[size]?.url || s.card?.url || image.url || ''
  const text = alt ?? image.alt ?? image.caption ?? ''
  const pos =
    typeof image.focalX === 'number' && typeof image.focalY === 'number' ? `${image.focalX}% ${image.focalY}%` : undefined

  return (
    <picture
      className={className}
      style={image.blurDataURL ? { backgroundImage: `url(${image.blurDataURL})`, backgroundSize: 'cover' } : undefined}
    >
      {avif.length > 0 && <source type="image/avif" srcSet={avif.join(', ')} sizes={sizes} />}
      {webp.length > 0 && <source type="image/webp" srcSet={webp.join(', ')} sizes={sizes} />}
      <img
        src={fallback}
        alt={text}
        width={s[size]?.width ?? image.width ?? undefined}
        height={s[size]?.height ?? image.height ?? undefined}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={imgClassName}
        style={pos ? { objectPosition: pos } : undefined}
      />
    </picture>
  )
}

/** Dashed slot shown where a photo will go once one is approved. */
export function PhotoSlot({ label, className = '', dark = false }: { label: string; className?: string; dark?: boolean }) {
  return (
    <div
      className={`grid place-items-center border-2 border-dashed p-4 text-center text-sm ${
        dark ? 'border-white/25 text-on-steel-mut' : 'border-line text-mut'
      } ${className}`}
    >
      <span>{label}</span>
    </div>
  )
}
