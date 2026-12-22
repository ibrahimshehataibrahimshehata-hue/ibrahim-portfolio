import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Home-screen icon for phones (iPhone "Add to Home Screen"). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e2582c', color: '#fff', fontSize: 92, fontWeight: 800, letterSpacing: -3 }}>
        IS
      </div>
    ),
    size,
  )
}
