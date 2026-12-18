'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { GoogleImport, type GoogleConfig } from './GoogleImport'
import './admin.scss'

type Option = { label: string; value: string }
type Project = { id: number | string; title: string }
type Size = { url?: string | null; width?: number | null; height?: number | null }
type Photo = {
  id: number
  filename?: string
  caption?: string | null
  status: 'inbox' | 'approved' | 'rejected'
  project?: number | { id: number; title?: string } | null
  activity?: string | null
  sensitive?: boolean | null
  source?: string | null
  sourceFolder?: string | null
  takenAt?: string | null
  possibleDuplicateOf?: number | { id: number } | null
  url?: string
  sizes?: { thumb?: Size; large?: Size }
}
type UploadItem = { name: string; state: 'waiting' | 'uploading' | 'done' | 'duplicate' | 'error'; message?: string }

const STATUS_TABS: Array<{ label: string; value: string }> = [
  { label: 'Inbox', value: 'inbox' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'All', value: 'all' },
]
const PAGE_SIZE = 48
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

// The host accepts uploads up to about 4.5 MB. Larger photos are shrunk here in the browser first
// (longest side 2560 px, the size the server keeps anyway), keeping the date the photo was taken.
const MAX_UPLOAD = 4 * 1024 * 1024
async function prepareForUpload(file: File): Promise<{ file: File; takenAt?: string }> {
  if (file.size <= MAX_UPLOAD || file.type === 'image/gif') return { file }
  const head = new TextDecoder('latin1').decode(new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer()))
  const m = head.match(/((?:19|20)\d\d):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/)
  const takenAt = m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.000Z` : undefined
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 2560 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close()
  let blob: Blob | null = null
  for (const q of [0.92, 0.85, 0.75, 0.6]) {
    blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', q))
    if (blob && blob.size <= MAX_UPLOAD) break
  }
  if (!blob || blob.size > MAX_UPLOAD) throw new Error('This photo is too large to upload, even after shrinking it.')
  return { file: new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }), takenAt }
}

const idOf = (v: Photo['project'] | Photo['possibleDuplicateOf']) => (v && typeof v === 'object' ? v.id : v ?? null)

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: 'include', ...init })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = body?.errors?.[0]?.message || body?.message || `Request failed (${res.status})`
    throw Object.assign(new Error(msg), { status: res.status, body })
  }
  return body as T
}

function whereQuery(params: Record<string, string | number | undefined | null>) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
  return q.toString()
}

export function InboxClient({ projects, activities, google }: { projects: Project[]; activities: Option[]; google: GoogleConfig }) {
  const [status, setStatus] = useState('inbox')
  const [projectFilter, setProjectFilter] = useState('')
  const [dupesOnly, setDupesOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<{ docs: Photo[]; totalDocs: number; totalPages: number }>({ docs: [], totalDocs: 0, totalPages: 1 })
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [uploads, setUploads] = useState<UploadItem[]>([])
  const [preview, setPreview] = useState<Photo | null>(null)
  const [dupeOf, setDupeOf] = useState<Photo | null>(null)
  const [assignProject, setAssignProject] = useState('')
  const [assignActivity, setAssignActivity] = useState('')
  const folderInput = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = { limit: PAGE_SIZE, page, depth: 0, sort: '-createdAt' }
      if (status !== 'all') params['where[and][0][status][equals]'] = status
      if (projectFilter === 'none') params['where[and][1][project][exists]'] = 'false'
      else if (projectFilter) params['where[and][1][project][equals]'] = projectFilter
      if (dupesOnly) params['where[and][2][possibleDuplicateOf][exists]'] = 'true'
      if (search.trim()) {
        params['where[and][3][or][0][caption][like]'] = search.trim()
        params['where[and][3][or][1][filename][like]'] = search.trim()
        params['where[and][3][or][2][sourceFolder][like]'] = search.trim()
      }
      const res = await api<{ docs: Photo[]; totalDocs: number; totalPages: number }>(`/api/media?${whereQuery(params)}`)
      setData(res)
      setSelected(new Set())
    } catch (e) {
      setNotice({ kind: 'error', text: (e as Error).message })
    } finally {
      setLoading(false)
    }
  }, [status, projectFilter, dupesOnly, search, page])

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  const allOnPage = data.docs.length > 0 && data.docs.every((d) => selected.has(d.id))
  const toggleAll = () => setSelected(allOnPage ? new Set() : new Set(data.docs.map((d) => d.id)))

  const bulkUpdate = async (patch: Partial<Photo> & Record<string, unknown>, label: string) => {
    if (!selected.size) return
    let ids = [...selected]
    // Photos flagged sensitive cannot be approved: leave them out and say so, rather than failing the batch.
    let skipped = 0
    if (patch.status === 'approved') {
      const flagged = new Set(data.docs.filter((d) => d.sensitive).map((d) => d.id))
      skipped = ids.filter((id) => flagged.has(id)).length
      ids = ids.filter((id) => !flagged.has(id))
    }
    const skippedText = skipped ? ` ${skipped} flagged sensitive skipped: clear the flag in the photo's details first.` : ''
    if (!ids.length) {
      setNotice({ kind: 'error', text: `Nothing approved.${skippedText}` })
      return
    }
    try {
      const res = await api<{ docs: Photo[]; errors: Array<{ id: number; message: string }> }>(
        `/api/media?${whereQuery({ 'where[id][in]': ids.join(','), depth: 0 })}`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) },
      )
      const failed = res.errors?.length ?? 0
      setNotice(
        failed || skipped
          ? { kind: 'error', text: `${label}: ${res.docs.length} done${failed ? `, ${failed} refused. ${res.errors[0]?.message ?? ''}` : '.'}${skippedText}` }
          : { kind: 'ok', text: `${label}: ${res.docs.length} photo${res.docs.length === 1 ? '' : 's'} updated.` },
      )
      setSelected(new Set())
    } catch (e) {
      setNotice({ kind: 'error', text: (e as Error).message })
    }
    await load()
  }

  const saveCaption = async (photo: Photo, caption: string) => {
    if ((photo.caption ?? '') === caption) return
    try {
      await api(`/api/media/${photo.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ caption }) })
      setData((d) => ({ ...d, docs: d.docs.map((p) => (p.id === photo.id ? { ...p, caption } : p)) }))
    } catch (e) {
      setNotice({ kind: 'error', text: `Caption not saved: ${(e as Error).message}` })
    }
  }

  const deleteSelected = async () => {
    if (!selected.size) return
    if (!window.confirm(`Delete ${selected.size} photo(s) permanently? This cannot be undone.`)) return
    try {
      await api(`/api/media?${whereQuery({ 'where[id][in]': [...selected].join(',') })}`, { method: 'DELETE' })
      setNotice({ kind: 'ok', text: 'Deleted.' })
      await load()
    } catch (e) {
      setNotice({ kind: 'error', text: (e as Error).message })
    }
  }

  const uploadFiles = async (files: File[]) => {
    const images = files.filter((f) => IMAGE_TYPES.includes(f.type))
    const skipped = files.length - images.length
    const heic = files.filter((f) => /heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name)).length
    if (!images.length) {
      setNotice({ kind: 'error', text: heic ? 'HEIC photos cannot be read yet. On iPhone choose Settings › Camera › Formats › Most Compatible, or export as JPEG.' : 'No photos found in that selection.' })
      return
    }
    const items: UploadItem[] = images.map((f) => ({ name: (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name, state: 'waiting' }))
    setUploads(items)
    let next = 0
    const tally = { done: 0, duplicate: 0, error: 0 }
    const set = (i: number, patch: Partial<UploadItem>) => setUploads((u) => u.map((x, j) => (j === i ? { ...x, ...patch } : x)))
    const worker = async () => {
      while (next < images.length) {
        const i = next++
        const file = images[i]
        const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || ''
        const folder = rel.includes('/') ? rel.split('/').slice(0, -1).join(' / ') : ''
        set(i, { state: 'uploading' })
        try {
          const ready = await prepareForUpload(file)
          const fd = new FormData()
          fd.append('file', ready.file)
          fd.append('_payload', JSON.stringify({ status: 'inbox', source: 'upload', sourceFolder: folder || undefined, takenAt: ready.takenAt }))
          await api('/api/media', { method: 'POST', body: fd })
          tally.done++
          set(i, { state: 'done' })
        } catch (e) {
          const err = e as Error & { status?: number }
          if (err.status === 409) tally.duplicate++
          else tally.error++
          set(i, { state: err.status === 409 ? 'duplicate' : 'error', message: err.message })
        }
      }
    }
    await Promise.all([worker(), worker(), worker()])
    const parts = [`${tally.done} added`, tally.duplicate ? `${tally.duplicate} already in the library (not added again)` : '', tally.error ? `${tally.error} failed (see the list)` : ''].filter(Boolean).join(', ')
    setNotice({ kind: tally.error ? 'error' : 'ok', text: `Upload finished: ${parts}.${skipped ? ` ${skipped} non-photo file(s) skipped${heic ? `, including ${heic} HEIC` : ''}.` : ''}` })
    setStatus('inbox')
    setPage(1)
    await load()
  }

  const openPreview = async (p: Photo) => {
    setPreview(p)
    setDupeOf(null)
    const dupId = idOf(p.possibleDuplicateOf)
    if (dupId) {
      try {
        setDupeOf(await api<Photo>(`/api/media/${dupId}?depth=0`))
      } catch {
        /* the other photo may have been deleted */
      }
    }
  }

  const projectTitle = useMemo(() => new Map(projects.map((p) => [String(p.id), p.title])), [projects])
  const uploadSummary = useMemo(() => {
    const c = { done: 0, duplicate: 0, error: 0, pending: 0 }
    for (const u of uploads) {
      if (u.state === 'done') c.done++
      else if (u.state === 'duplicate') c.duplicate++
      else if (u.state === 'error') c.error++
      else c.pending++
    }
    return c
  }, [uploads])

  return (
    <div className="pf-inbox">
      <header className="pf-inbox__head">
        <div>
          <h1>Photo inbox</h1>
          <p>Every upload lands here, private. Sort, caption and approve: only approved photos can appear on the website.</p>
        </div>
        <div className="pf-inbox__upload">
          <label className="pf-btn pf-btn--primary">
            Upload photos
            <input type="file" accept={IMAGE_TYPES.join(',')} multiple hidden onChange={(e) => { const files = e.target.files ? [...e.target.files] : []; e.target.value = ''; if (files.length) uploadFiles(files) }} />
          </label>
          <button type="button" className="pf-btn" onClick={() => folderInput.current?.click()}>Upload a folder</button>
          <input
            ref={folderInput}
            type="file"
            hidden
            multiple
            // @ts-expect-error non-standard but supported by every current browser
            webkitdirectory=""
            onChange={(e) => { const files = e.target.files ? [...e.target.files] : []; e.target.value = ''; if (files.length) uploadFiles(files) }}
          />
          <GoogleImport config={google} onDone={(text, ok) => { setNotice({ kind: ok ? 'ok' : 'error', text }); load() }} />
        </div>
      </header>

      <div
        className="pf-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          uploadFiles([...e.dataTransfer.files])
        }}
      >
        Drop photos here. Exact copies are refused; near-identical shots are flagged for you to compare.
      </div>

      {uploads.length > 0 && (
        <details className="pf-uploads" open={uploadSummary.pending > 0}>
          <summary>
            Uploads: {uploadSummary.done} added, {uploadSummary.duplicate} already in the library, {uploadSummary.error} failed
            {uploadSummary.pending ? `, ${uploadSummary.pending} in progress` : ''}
          </summary>
          <ul>
            {uploads.map((u, i) => (
              <li key={i} data-state={u.state}>
                {u.name} <span>{u.state === 'waiting' ? 'waiting' : u.state === 'uploading' ? 'uploading…' : u.state === 'done' ? 'added' : u.message}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {notice && (
        <div className={`pf-notice pf-notice--${notice.kind}`} role="status">
          {notice.text}
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      <div className="pf-filters">
        <div className="pf-tabs" role="tablist">
          {STATUS_TABS.map((t) => (
            <button key={t.value} type="button" role="tab" aria-selected={status === t.value} onClick={() => { setStatus(t.value); setPage(1) }}>
              {t.label}
            </button>
          ))}
        </div>
        <label>
          <span className="pf-sr">Project</span>
          <select value={projectFilter} onChange={(e) => { setProjectFilter(e.target.value); setPage(1) }}>
            <option value="">All projects</option>
            <option value="none">Not assigned to a project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
        <label className="pf-check">
          <input type="checkbox" checked={dupesOnly} onChange={(e) => { setDupesOnly(e.target.checked); setPage(1) }} /> Possible duplicates only
        </label>
        <label className="pf-grow">
          <span className="pf-sr">Search</span>
          <input type="search" placeholder="Search caption, file or folder name" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
        </label>
      </div>

      <div className="pf-bulk" aria-label="Bulk actions">
        <label className="pf-check"><input type="checkbox" checked={allOnPage} onChange={toggleAll} /> Select page</label>
        <span>{selected.size} selected</span>
        <button type="button" className="pf-btn pf-btn--primary" disabled={!selected.size} onClick={() => bulkUpdate({ status: 'approved' }, 'Approved')}>Approve</button>
        <button type="button" className="pf-btn" disabled={!selected.size} onClick={() => bulkUpdate({ status: 'inbox' }, 'Moved to inbox')}>Back to inbox</button>
        <button type="button" className="pf-btn" disabled={!selected.size} onClick={() => bulkUpdate({ status: 'rejected' }, 'Rejected')}>Reject</button>
        <button type="button" className="pf-btn" disabled={!selected.size} onClick={() => bulkUpdate({ sensitive: true, status: 'inbox' }, 'Flagged as sensitive')}>Flag sensitive</button>
        <span className="pf-bulk__group">
          <select aria-label="Project to assign" value={assignProject} onChange={(e) => setAssignProject(e.target.value)}>
            <option value="">Assign project…</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <button type="button" className="pf-btn" disabled={!selected.size || !assignProject} onClick={() => bulkUpdate({ project: Number(assignProject) }, 'Project assigned')}>Apply</button>
        </span>
        <span className="pf-bulk__group">
          <select aria-label="Activity to assign" value={assignActivity} onChange={(e) => setAssignActivity(e.target.value)}>
            <option value="">Set activity…</option>
            {activities.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
          <button type="button" className="pf-btn" disabled={!selected.size || !assignActivity} onClick={() => bulkUpdate({ activity: assignActivity }, 'Activity set')}>Apply</button>
        </span>
        <button type="button" className="pf-btn pf-btn--danger" disabled={!selected.size} onClick={deleteSelected}>Delete</button>
      </div>

      <p className="pf-count">{loading ? 'Loading…' : `${data.totalDocs} photo${data.totalDocs === 1 ? '' : 's'}`}</p>

      {!loading && data.docs.length === 0 ? (
        <div className="pf-empty">
          {status === 'inbox' ? 'The inbox is empty. Upload photos above, or drop a whole project folder.' : 'No photos match these filters.'}
        </div>
      ) : (
        <ul className="pf-grid">
          {data.docs.map((p) => {
            const proj = idOf(p.project)
            return (
              <li key={p.id} className={`pf-card${selected.has(p.id) ? ' is-selected' : ''}`} data-status={p.status}>
                <label className="pf-card__select">
                  <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Select ${p.filename}`} />
                </label>
                <button type="button" className="pf-card__img" onClick={() => openPreview(p)} aria-label={`Preview ${p.filename}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.sizes?.thumb?.url || p.url} alt="" loading="lazy" />
                  {p.possibleDuplicateOf ? <span className="pf-badge pf-badge--warn">Possible duplicate</span> : null}
                  {p.sensitive ? <span className="pf-badge pf-badge--danger">Sensitive</span> : null}
                </button>
                <div className="pf-card__body">
                  <input
                    className="pf-caption"
                    defaultValue={p.caption ?? ''}
                    placeholder="Add a caption"
                    aria-label="Caption"
                    onBlur={(e) => saveCaption(p, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                  />
                  <small>
                    {p.status === 'approved' ? 'Approved' : p.status === 'rejected' ? 'Rejected' : 'Inbox'}
                    {proj ? ` · ${projectTitle.get(String(proj)) ?? 'Project ' + proj}` : ' · No project'}
                    {p.takenAt ? ` · ${new Date(p.takenAt).toLocaleDateString()}` : ''}
                  </small>
                  {p.sourceFolder ? <small className="pf-muted">Folder: {p.sourceFolder}</small> : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {data.totalPages > 1 && (
        <nav className="pf-pager" aria-label="Pages">
          <button type="button" className="pf-btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.totalPages}</span>
          <button type="button" className="pf-btn" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      )}

      {preview && (
        <div className="pf-modal" role="dialog" aria-modal="true" aria-label="Photo preview" onClick={() => setPreview(null)}>
          <div className="pf-modal__inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="pf-modal__close" aria-label="Close" onClick={() => setPreview(null)}>×</button>
            <div className={dupeOf ? 'pf-compare' : ''}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview.sizes?.large?.url || preview.url} alt="" />
                <figcaption>{preview.filename}{dupeOf ? ' (new)' : ''}</figcaption>
              </figure>
              {dupeOf && (
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dupeOf.sizes?.large?.url || dupeOf.url} alt="" />
                  <figcaption>Already in library: {dupeOf.filename} ({dupeOf.status})</figcaption>
                </figure>
              )}
            </div>
            <div className="pf-modal__actions">
              <a className="pf-btn" href={`/admin/collections/media/${preview.id}`}>Open full editor</a>
              {dupeOf && (
                <button type="button" className="pf-btn pf-btn--danger" onClick={async () => {
                  try {
                    await api(`/api/media/${preview.id}`, { method: 'DELETE' })
                    setPreview(null)
                    setNotice({ kind: 'ok', text: 'Duplicate deleted.' })
                    load()
                  } catch (e) {
                    setNotice({ kind: 'error', text: (e as Error).message })
                  }
                }}>Delete this copy</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
