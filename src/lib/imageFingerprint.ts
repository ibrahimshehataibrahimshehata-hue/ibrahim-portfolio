import crypto from 'crypto'
import sharp from 'sharp'

export const sha256 = (data: Buffer) => crypto.createHash('sha256').update(data).digest('hex')

/**
 * Difference hash: a 64-bit visual fingerprint. Near-identical photos (re-saved,
 * resized, lightly edited, burst shots) produce fingerprints a few bits apart.
 */
export async function dHash(data: Buffer): Promise<string> {
  const px = await sharp(data).rotate().grayscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer()
  let bits = ''
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) bits += px[y * 9 + x] > px[y * 9 + x + 1] ? '1' : '0'
  }
  return BigInt('0b' + bits).toString(16).padStart(16, '0')
}

export function hammingDistance(a: string, b: string): number {
  let v = BigInt('0x' + a) ^ BigInt('0x' + b)
  let n = 0
  while (v) {
    n += Number(v & 1n)
    v >>= 1n
  }
  return n
}

export const NEAR_DUPLICATE_THRESHOLD = 6

export async function blurPlaceholder(data: Buffer): Promise<string> {
  const buf = await sharp(data).rotate().resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer()
  return `data:image/webp;base64,${buf.toString('base64')}`
}

/** Date the photo was taken, read from EXIF before the metadata is stripped. */
export async function takenAt(data: Buffer): Promise<string | undefined> {
  try {
    const meta = await sharp(data).metadata()
    if (!meta.exif) return undefined
    const { default: exifReader } = await import('exif-reader')
    const exif = exifReader(meta.exif) as { Photo?: { DateTimeOriginal?: Date }; Image?: { DateTime?: Date } }
    const d = exif.Photo?.DateTimeOriginal ?? exif.Image?.DateTime
    return d instanceof Date && !isNaN(d.getTime()) ? d.toISOString() : undefined
  } catch {
    return undefined
  }
}
