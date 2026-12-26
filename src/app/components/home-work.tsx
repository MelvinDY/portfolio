"use client"

import { useEffect, useRef } from 'react'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import gsap from 'gsap'
import { ChevronRight } from 'lucide-react'
import { PIECES } from './work-motion'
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

/** One project as a short looping animation. It runs only while it is on screen. */
function Piece({ id }: { id: keyof typeof PIECES }) {
  const ref = useRef<SVGSVGElement>(null)
  const { h, bg, art } = PIECES[id]
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const { play, pose } = PIECES[id], tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: .4 })
    const ctx = gsap.context(() => play(tl, sel => [...svg.querySelectorAll<SVGElement>(sel)]))
    tl.progress(pose) // the still, for anyone who asked for less motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => { tl.kill(); ctx.revert() }
    tl.progress(0)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) tl.play(); else tl.pause() }, { threshold: .15 })
    io.observe(svg)
    return () => { io.disconnect(); tl.kill(); ctx.revert() }
  }, [id])
  return <svg ref={ref} viewBox={`0 0 800 ${h}`} style={{ background: bg }} aria-hidden="true" data-piece={id}>{art}</svg>
}

/** The one piece that is real 3D, so it is a rendered loop. The poster is its finished picture. */
function Film() {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: .15 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} src="/projects/research-dashboard/rings.mp4" poster="/projects/research-dashboard/rings.jpg" width={960} height={960} muted loop playsInline preload="none" aria-hidden="true" data-piece="research" />
}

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
