import Link from 'next/link'
import type { ServerProps } from 'payload'
import React from 'react'

import './admin.scss'

export async function DashboardIntro({ payload, user }: ServerProps) {
  if (!user) return null
  const isOwner = (user as { role?: string }).role === 'owner'
  const [inbox, dupes, draftProjects, newMessages] = await Promise.all([
    payload.count({ collection: 'media', where: { status: { equals: 'inbox' } }, overrideAccess: true }),
    payload.count({ collection: 'media', where: { status: { equals: 'inbox' }, possibleDuplicateOf: { exists: true } }, overrideAccess: true }),
    payload.count({ collection: 'projects', where: { _status: { equals: 'draft' } }, overrideAccess: true }),
    isOwner ? payload.count({ collection: 'messages', where: { status: { equals: 'new' } }, overrideAccess: true }) : Promise.resolve({ totalDocs: 0 }),
  ])
  const tiles = [
    { label: 'Photos waiting for review', value: inbox.totalDocs, href: '/admin/inbox', note: dupes.totalDocs ? `${dupes.totalDocs} possible duplicates` : 'Nothing is public until you approve it' },
    { label: 'Draft projects', value: draftProjects.totalDocs, href: '/admin/collections/projects?where[_status][equals]=draft', note: 'Not visible on the website' },
    ...(isOwner ? [{ label: 'New messages', value: newMessages.totalDocs, href: '/admin/collections/messages?where[status][equals]=new', note: 'From the contact form' }] : []),
  ]
  const actions = [
    { label: 'Add a project', href: '/admin/collections/projects/create' },
    { label: 'Upload photos', href: '/admin/inbox' },
    { label: 'Upload a new CV', href: '/admin/collections/documents/create' },
    { label: 'Add a certificate', href: '/admin/collections/certificates/create' },
    { label: 'Add a YouTube video', href: '/admin/collections/videos/create' },
    { label: 'Edit the homepage', href: '/admin/globals/home-page' },
    { label: 'Contact details and CV', href: '/admin/globals/site-settings' },
  ]
  return (
    <div className="pf-dash">
      <div className="pf-dash__tiles">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="pf-dash__tile">
            <strong>{t.value}</strong>
            <span>{t.label}</span>
            <small>{t.note}</small>
          </Link>
        ))}
      </div>
      <div className="pf-dash__actions">
        {actions.map((a) => (
          <Link key={a.href} href={a.href} className="pf-btn">{a.label}</Link>
        ))}
      </div>
    </div>
  )
}
