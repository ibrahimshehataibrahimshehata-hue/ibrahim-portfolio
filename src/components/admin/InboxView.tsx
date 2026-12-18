import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import React from 'react'

import { InboxClient } from './InboxClient'
import { photoActivities } from '../../lib/options'

export async function InboxView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Finbox')

  const projects = await req.payload.find({
    collection: 'projects',
    depth: 0,
    pagination: false,
    draft: true,
    select: { title: true },
    sort: 'title',
    overrideAccess: true,
  })

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <InboxClient
          projects={projects.docs.map((p) => ({ id: p.id, title: (p as { title?: string }).title || `Project ${p.id}` }))}
          activities={[...photoActivities]}
          google={{
            clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
            apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '',
            appId: process.env.NEXT_PUBLIC_GOOGLE_APP_ID || '',
          }}
        />
      </Gutter>
    </DefaultTemplate>
  )
}
