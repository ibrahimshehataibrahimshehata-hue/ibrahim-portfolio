import { projectCategories } from './options'

export type NavItem = { label: string; href: string; children?: { label: string; href: string; note?: string }[]; footer?: { label: string; href: string } }

export const nav: NavItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Experience', href: '/experience' },
  {
    label: 'Projects',
    href: '/projects',
    children: projectCategories.map((c) => ({ label: c.label, href: `/projects?category=${c.value}` })),
    footer: { label: 'Photo gallery: every approved site photo, filterable by project and activity', href: '/gallery' },
  },
  {
    label: 'Credentials',
    href: '/certificates',
    children: [
      { label: 'Certificates & training', href: '/certificates', note: 'CSWIP 3.1 and all courses' },
      { label: 'Technical skills', href: '/skills', note: 'Materials, execution, quality, software' },
      { label: 'My CV', href: '/cv', note: 'Read online or download as PDF' },
    ],
  },
  { label: 'Videos', href: '/videos' },
  { label: 'Profiles', href: '/profiles' },
  { label: 'Contact', href: '/contact' },
]
