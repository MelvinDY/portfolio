"use client"

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import DungeonDot from '../../components/dungeon-dot'
import { NAV } from '../../components/hero/lab-nav'
import LiquidGradient from '../../components/hero/liquid-gradient'
import { PROJECTS } from '../../components/hero/projects'
import s from './gallery.module.css'

const FILTERS = ['All', 'Data', 'Software'] as const

/** Paper, a quiet rail, and the work. Each project sits on its own gradient. */
export default function GalleryHero() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const shown = PROJECTS.filter(p => filter === 'All' || p.kind === filter)

  return (
    <div className={`${s.page} lab-paper`}>
      <header className={s.rail}>
        <span className={s.brand}><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
        <nav aria-label="Main">
          {NAV.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}
        </nav>
      </header>

      <main className={s.main}>
        <h1>Data analyst in Sydney. I turn raw data into decisions, <span>and build the software people read them in.</span></h1>

        <div className={s.filters} role="group" aria-label="Filter projects">
          {FILTERS.map(f => (
            <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div className={s.grid}>
          {shown.map((p, i) => (
            <Link key={p.id} href={p.href} className={s.card} data-phone={p.phone || undefined} style={{ animationDelay: `${i * 60}ms` }}>
              <div className={s.tile}>
                <LiquidGradient palette={p.palette} seed={PROJECTS.indexOf(p) * 1.9} scale={1.2} />
                <span className={s.shot}>
                  <Image src={p.shot} alt="" fill sizes={p.phone ? '260px' : '(max-width: 833px) 90vw, 520px'} priority={i < 3} />
                </span>
              </div>
              <p><strong>{p.name}</strong><span>{p.tag}</span></p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
