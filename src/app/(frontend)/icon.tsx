import { ImageResponse } from 'next/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

/** Browser-tab icon: the "IS" monogram from the site header. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e2582c', borderRadius: 14, color: '#fff', fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>
        IS
      </div>
    ),
    size,
  )
}
