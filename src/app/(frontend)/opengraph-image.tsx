import { ImageResponse } from 'next/og'

import { getSettings } from '../../lib/data'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Portfolio share image'

/** The default share card for links posted on LinkedIn, WhatsApp, etc. */
export default async function OgImage() {
  const s = await getSettings()
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#16212a', color: '#e9edf0' }}>
        <div style={{ display: 'flex', height: 18, width: 160, background: '#e2582c', marginBottom: 40 }} />
        <div style={{ fontSize: 76, fontWeight: 800, color: '#fff' }}>{s.name}</div>
        <div style={{ fontSize: 38, color: '#ff9a70', marginTop: 16 }}>{s.jobTitle}</div>
        {s.specialty && <div style={{ fontSize: 34, color: '#b6c1c9', marginTop: 8 }}>{s.specialty}</div>}
        <div style={{ display: 'flex', marginTop: 'auto', fontSize: 26, color: '#9fadb8' }}>Oil &amp; Gas · Power Generation · Pipelines</div>
      </div>
    ),
    size,
  )
}
