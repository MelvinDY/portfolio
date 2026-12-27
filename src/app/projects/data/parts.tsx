"use client"

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import DungeonDot from '../../components/dungeon-dot'
import LabNav, { NAV } from '../../components/hero/lab-nav'
import LiquidGradient from '../../components/hero/liquid-gradient'
import type { Study } from './studies'
import s from './data.module.css'

/** A chart on its own liquid colour. */
export function Panel({ of, seed = 0, className = '', children }: { of: Study; seed?: number; className?: string; children: React.ReactNode }) {
  return <div className={`${s.panel} ${className}`}><LiquidGradient palette={of.on} seed={of.seed + seed} scale={1.3} />{children}</div>
}

export function Links({ of }: { of: Study }) {
  return (
    <p className={s.links}>
      <Link className={s.pill} href={of.href} aria-label={`Read the ${of.name} study`}>Read the study</Link>
      <a className={s.out} href={of.code} target="_blank" rel="noopener noreferrer" aria-label={`${of.name} on GitHub`}>GitHub <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></a>
    </p>
  )
}

export function Page({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className={`${s.paper} lab-paper`}>
      <div className={s.phoneNav}><LabNav tone="light" /></div>
      <span className={s.name}><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
      <nav className={s.rail} aria-label="Main">
        {NAV.map(n => <Link key={n.href} href={n.href} aria-current={n.href === '/projects/data' ? 'page' : undefined}>{n.label}</Link>)}
      </nav>
      <main className={s.main}>{title && <h1 className="sr-only">{title}</h1>}{children}</main>
    </div>
  )
}
