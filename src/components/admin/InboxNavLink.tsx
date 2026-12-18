import Link from 'next/link'
import React from 'react'

export function InboxNavLink() {
  return (
    <div className="pf-navlinks">
      <Link className="nav__link" href="/admin/inbox">
        <span className="nav__link-label">Photo inbox</span>
      </Link>
      <Link className="nav__link" href="/" target="_blank">
        <span className="nav__link-label">View website ↗</span>
      </Link>
    </div>
  )
}
