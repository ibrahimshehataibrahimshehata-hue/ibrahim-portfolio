import Link from 'next/link'

import { btnGhost, btnPrimary } from '../../components/site/ui'

export default function NotFound() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-accent">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">This line is not on the drawing</h1>
        <p className="mx-auto mt-3 max-w-md text-mut">The page may have moved, or the link is mistyped. Try one of these instead:</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/" className={btnPrimary}>Home</Link>
          <Link href="/projects" className={btnGhost}>Projects</Link>
          <Link href="/search" className={btnGhost}>Search</Link>
          <Link href="/contact" className={btnGhost}>Contact</Link>
        </div>
      </div>
    </section>
  )
}
