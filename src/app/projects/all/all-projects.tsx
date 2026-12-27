"use client"

import { useState } from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import DungeonDot from '../../components/dungeon-dot'
import LabNav, { NAV } from '../../components/hero/lab-nav'
import LiquidGradient from '../../components/hero/liquid-gradient'
import { Film, Piece } from '../../components/work-art'
import { WORKS, type Art, type Work } from './works'
import s from './all.module.css'

const SETS = { All: WORKS, Data: WORKS.filter(w => w.kind === 'Data'), Software: WORKS.filter(w => w.kind === 'Software') }
type Kind = keyof typeof SETS

function Picture({ art }: { art: Art }) {
  if ('piece' in art) return <Piece id={art.piece} className={s.art} />
  if ('film' in art) return <Film className={s.art} />
  const { img } = art
  return (
    <span className={`${s.art} ${s.liquid}`} style={{ aspectRatio: `800 / ${art.h}` }} aria-hidden="true">
      <LiquidGradient palette={art.on} seed={art.seed} scale={1.3} />
      {img && <Image className={s[img.kind]} src={img.src} alt="" width={img.w} height={img.h} style={{ width: img.size }} sizes="(max-width: 900px) 45vw, 400px" />}
      {art.word && <b className={s.word}>{art.word}</b>}
    </span>
  )
}

function Tile({ w }: { w: Work }) {
  const here = w.href.startsWith('/')
  const inside = (
    <>
      <Picture art={w.art} />
      <span className={s.cap}><b>{w.name}{!here && <ArrowUpRight size={14} strokeWidth={1.75} aria-label="opens in a new tab" />}</b><span>{w.note}</span></span>
    </>
  )
  const same = { className: s.tile, style: { viewTransitionName: `work-${w.id}` } }
  return here
    ? <Link href={w.href} {...same}>{inside}</Link>
    : <a href={w.href} target="_blank" rel="noopener noreferrer" {...same}>{inside}</a>
}

/** Every project as a picture, no two the same size. Choosing a kind moves the ones that stay. */
export default function AllProjects() {
  const [kind, setKind] = useState<Kind>('All')
  const choose = (k: Kind) => {
    if (k === kind) return
    const go = () => flushSync(() => setKind(k))
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) go()
    else document.startViewTransition(go)
  }
  return (
    <div className={`${s.paper} lab-paper`}>
      <div className={s.phoneNav}><LabNav tone="light" /></div>
      <span className={s.name}><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
      <nav className={s.rail} aria-label="Main">
        {NAV.map(n => <Link key={n.href} href={n.href} aria-current={n.href === '/projects/all' ? 'page' : undefined}>{n.label}</Link>)}
      </nav>
      <main className={s.main}>
        <h1 className="sr-only">All projects</h1>
        <div className={s.kinds} role="group" aria-label="Show">
          {(Object.keys(SETS) as Kind[]).map(k => <button key={k} type="button" aria-pressed={k === kind} onClick={() => choose(k)}>{k}<span>{SETS[k].length}</span></button>)}
        </div>
        <div className={s.wall}>{SETS[kind].map(w => <Tile key={w.id} w={w} />)}</div>
      </main>
    </div>
  )
}
