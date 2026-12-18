'use client'

/**
 * Imports photos you pick in Google's own screens (Drive Picker, Google Photos Picker).
 * The site never browses your account: Google only shares the files you select,
 * and the access token lives in this browser tab until it expires (about an hour).
 * Shown only when Google credentials are configured.
 */
import React, { useState } from 'react'

export type GoogleConfig = { clientId: string; apiKey: string; appId: string }

type TokenResponse = { access_token?: string; error?: string }
type ImportItem = { kind: 'drive'; id: string; name: string; mimeType: string } | { kind: 'photos'; baseUrl: string; name: string; mimeType: string }

declare global {
  interface Window {
    google?: any // eslint-disable-line @typescript-eslint/no-explicit-any
    gapi?: any // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const PHOTOS_SCOPE = 'https://www.googleapis.com/auth/photospicker.mediaitems.readonly'

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(`Could not load ${src}`))
    document.head.appendChild(s)
  })
}

async function getToken(clientId: string, scope: string): Promise<string> {
  await loadScript('https://accounts.google.com/gsi/client')
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope,
      callback: (r: TokenResponse) => (r.access_token ? resolve(r.access_token) : reject(new Error(r.error || 'Google sign-in was cancelled'))),
      error_callback: (e: { message?: string }) => reject(new Error(e?.message || 'Google sign-in was cancelled')),
    })
    client.requestAccessToken({ prompt: '' })
  })
}

async function sendToServer(accessToken: string, items: ImportItem[]) {
  const results = { added: 0, duplicates: 0, failed: 0 }
  for (let i = 0; i < items.length; i += 10) {
    const res = await fetch('/api/media/import-google', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessToken, items: items.slice(i, i + 10) }),
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body?.message || `Import failed (${res.status})`)
    results.added += body.added ?? 0
    results.duplicates += body.duplicates ?? 0
    results.failed += body.failed ?? 0
  }
  return results
}

const summary = (r: { added: number; duplicates: number; failed: number }) =>
  `Imported ${r.added} photo(s) into the inbox${r.duplicates ? `, ${r.duplicates} already in the library` : ''}${r.failed ? `, ${r.failed} failed` : ''}.`

export function GoogleImport({ config, onDone }: { config: GoogleConfig; onDone: (message: string, ok: boolean) => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  if (!config.clientId) return null

  const fromDrive = async () => {
    setBusy('Waiting for Google Drive…')
    try {
      const token = await getToken(config.clientId, DRIVE_SCOPE)
      await loadScript('https://apis.google.com/js/api.js')
      await new Promise<void>((r) => window.gapi.load('picker', () => r()))
      const picked: ImportItem[] = await new Promise((resolve) => {
        const g = window.google.picker
        const view = new g.DocsView(g.ViewId.DOCS_IMAGES).setIncludeFolders(true).setSelectFolderEnabled(false)
        const picker = new g.PickerBuilder()
          .addView(view)
          .enableFeature(g.Feature.MULTISELECT_ENABLED)
          .setOAuthToken(token)
          .setDeveloperKey(config.apiKey)
          .setAppId(config.appId)
          .setCallback((d: { action: string; docs?: Array<{ id: string; name: string; mimeType: string }> }) => {
            if (d.action === g.Action.PICKED) resolve((d.docs || []).map((x) => ({ kind: 'drive', id: x.id, name: x.name, mimeType: x.mimeType })))
            if (d.action === g.Action.CANCEL) resolve([])
          })
          .build()
        picker.setVisible(true)
      })
      if (!picked.length) return
      setBusy(`Importing ${picked.length} photo(s)…`)
      onDone(summary(await sendToServer(token, picked)), true)
    } catch (e) {
      onDone((e as Error).message, false)
    } finally {
      setBusy(null)
    }
  }

  const fromPhotos = async () => {
    setBusy('Waiting for Google Photos…')
    const popup = window.open('', 'google-photos-picker', 'width=1000,height=760')
    try {
      const token = await getToken(config.clientId, PHOTOS_SCOPE)
      const auth = { Authorization: `Bearer ${token}` }
      const session = await fetch('https://photospicker.googleapis.com/v1/sessions', { method: 'POST', headers: auth }).then((r) => r.json())
      if (!session?.pickerUri) throw new Error('Google Photos did not start a picking session.')
      if (popup) popup.location.href = `${session.pickerUri}/autoclose`
      else window.open(`${session.pickerUri}/autoclose`, '_blank')
      setBusy('Pick your photos in the Google Photos window, then press Done there.')
      const deadline = Date.now() + 15 * 60 * 1000
      let ready = false
      while (!ready && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 4000))
        const s = await fetch(`https://photospicker.googleapis.com/v1/sessions/${session.id}`, { headers: auth }).then((r) => r.json())
        ready = Boolean(s?.mediaItemsSet)
      }
      if (!ready) throw new Error('Google Photos selection timed out.')
      const items: ImportItem[] = []
      let pageToken = ''
      do {
        const q = new URLSearchParams({ sessionId: session.id, pageSize: '100', ...(pageToken ? { pageToken } : {}) })
        const page = await fetch(`https://photospicker.googleapis.com/v1/mediaItems?${q}`, { headers: auth }).then((r) => r.json())
        for (const m of page.mediaItems || []) {
          if (m.type === 'PHOTO' && m.mediaFile?.baseUrl) items.push({ kind: 'photos', baseUrl: m.mediaFile.baseUrl, name: m.mediaFile.filename || 'photo.jpg', mimeType: m.mediaFile.mimeType || 'image/jpeg' })
        }
        pageToken = page.nextPageToken || ''
      } while (pageToken)
      setBusy(`Importing ${items.length} photo(s)…`)
      const result = await sendToServer(token, items)
      fetch(`https://photospicker.googleapis.com/v1/sessions/${session.id}`, { method: 'DELETE', headers: auth }).catch(() => {})
      onDone(summary(result), true)
    } catch (e) {
      popup?.close()
      onDone((e as Error).message, false)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <button type="button" className="pf-btn" disabled={!!busy} onClick={fromDrive}>From Google Drive</button>
      <button type="button" className="pf-btn" disabled={!!busy} onClick={fromPhotos}>From Google Photos</button>
      {busy && <span className="pf-muted" role="status">{busy}</span>}
    </>
  )
}
