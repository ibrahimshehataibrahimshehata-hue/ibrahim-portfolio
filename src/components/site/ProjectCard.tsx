import Link from 'next/link'

import { asImage } from '../../lib/data'
import { fmtYear } from '../../lib/format'
import { labelOf, countries, projectCategories } from '../../lib/options'
import type { Project } from '../../payload-types'
import { PhotoSlot, Picture } from './Picture'

export function projectMeta(p: Project) {
  const cat = p.categories?.[0] ? labelOf(projectCategories, p.categories[0]) : null
  const place = [p.city, p.country ? labelOf(countries, p.country) : null].filter(Boolean).join(', ')
  return [cat, place].filter(Boolean).join(' · ')
}

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  const img = asImage(project.heroImage)
  const years = [fmtYear(project.startDate), project.endDate ? fmtYear(project.endDate) : project.startDate ? 'present' : ''].filter(Boolean)
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className={`relative overflow-hidden bg-steel-2 ${large ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        {img ? (
          <Picture image={img} className="block h-full w-full" imgClassName="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" sizes={large ? '(min-width:1024px) 60vw, 100vw' : '(min-width:1024px) 30vw, 100vw'} />
        ) : (
          <PhotoSlot dark label="Project photo after approval" className="h-full" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13.5px] text-mut">{projectMeta(project)}</p>
        <h3 className={`mt-1.5 font-extrabold ${large ? 'text-2xl' : 'text-xl'}`}>
          <Link href={`/projects/${project.slug}`} className="no-underline after:absolute after:inset-0 hover:underline">
            {project.headline || project.title}
          </Link>
        </h3>
        <p className="mt-2 text-[14.5px] text-mut">
          {project.headline ? project.title : null}
          {project.client ? `${project.headline ? ' · ' : ''}Client: ${project.client}` : ''}
          {project.position ? ` · My role: ${project.position}` : ''}
        </p>
        {years.length > 0 && <p className="mt-auto pt-3 text-[13px] text-mut">{years.join(' – ')}</p>}
      </div>
    </article>
  )
}
