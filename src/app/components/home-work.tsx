import { Inter } from 'next/font/google'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { Film, Piece } from './work-art'
import type { PIECES } from './work-motion'
import s from './home-work.module.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

type Work = { id: keyof typeof PIECES | 'research'; name: string; note: string; href: string }

const COLUMNS: { title: string; href: string; items: Work[] }[] = [
  { title: 'Data', href: '/projects/data', items: [
    { id: 'labour', name: 'Labour Market', note: 'Live ABS data', href: '/projects/data/labour-market' },
    { id: 'youtube', name: 'YouTube Trending', note: '40,000 videos', href: '/projects/data/youtube' },
    { id: 'grocery', name: 'Woolworths vs Coles', note: 'How often prices match', href: '/projects/data/grocery' },
    { id: 'saas', name: 'SaaS Revenue', note: 'Simulated data', href: '/projects/data/saas' },
  ] },
  { title: 'Software', href: '/projects/software', items: [
    { id: 'accom', name: 'Rate My Accom', note: 'Student housing reviews', href: '/projects/software' },
    { id: 'podium', name: 'Podium', note: 'With UNSW and Atlassian', href: '/projects/software' },
    { id: 'research', name: 'Research Dashboard', note: 'Investment research', href: '/projects/software' },
    { id: 'peersuade', name: 'Peersuade', note: 'UNIHACK 2026', href: '/projects/software' },
  ] },
]

function Tile({ id, name, note, href }: Work) {
  return (
    <Link href={href} className={s.tile}>
      {id === 'research' ? <Film /> : <Piece id={id} />}
      <span className={s.cap}><b>{name}</b><i>/</i><span>{note}</span></span>
    </Link>
  )
}

/** Data down the left, software down the right, no two the same size. */
export default function HomeWork() {
  return (
    <section className={`lab ${display.variable} ${s.work}`} id="work">
      <h2 className="sr-only">Work</h2>
      <div className={s.wall}>
        {COLUMNS.map(c => (
          <div key={c.title} className={s.col}>
            <h3><Link href={c.href}>{c.title} <ChevronRight strokeWidth={2} /></Link></h3>
            {c.items.map(w => <Tile key={w.id} {...w} />)}
          </div>
        ))}
      </div>
    </section>
  )
}
