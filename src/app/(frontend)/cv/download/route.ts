import type { NextRequest } from 'next/server'

import { asDocument, getSettings } from '../../../../lib/data'

/**
 * One stable address for "Download CV" buttons everywhere. Serves the CV chosen in Site settings
 * as a file download, provided it is approved for publication; otherwise explains on the CV page.
 */
export async function GET(req: NextRequest) {
  const s = await getSettings()
  const cv = asDocument(s.currentCv)
  if (!cv?.url) return Response.redirect(new URL('/cv?missing=1', req.url), 307)
  const fileUrl = new URL(cv.url, req.url)
  const res = await fetch(fileUrl, { cache: 'no-store' })
  if (!res.ok || !res.body) return Response.redirect(new URL('/cv?missing=1', req.url), 307)
  const ext = (cv.filename?.split('.').pop() || 'pdf').toLowerCase()
  const name = `${s.name.replace(/[^\w]+/g, '-')}-CV.${ext}`
  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'public, max-age=300',
    },
  })
}
