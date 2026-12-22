"use client"

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, X } from 'lucide-react'
import { GAP } from '../gap-data'
import LabNav from '../../components/hero/lab-nav'
import type { Palette } from '../../components/hero/liquid'
import LiquidGradient from '../../components/hero/liquid-gradient'
import { PROJECTS, type LabProject } from '../../components/hero/projects'
import { useDrag } from '../use-drag'
import s from './frame.module.css'

/* Bright all the way through, so near-black type holds on every part of it. */
const DAWN: Palette = ['#F0692F', '#F8A05F', '#F8B9CF', '#ACA6F4', '#FFE4D2']

const LOW = 20, HIGH = 34
const GAP_LINE = GAP.map((d, i) =>
  `${i ? 'L' : 'M'}${((i / (GAP.length - 1)) * 100).toFixed(1)} ${(((HIGH - d.points) / (HIGH - LOW)) * 40).toFixed(1)}`,
).join('')

/** The desktop idea again: a liquid wallpaper in a white frame, nothing frosted. */
export default function FrameHero() {
  const [open, setOpen] = useState<LabProject | null>(null)
  const dock = useRef<HTMLElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)

  const close = useCallback(() => {
    setOpen(null)
    opener.current?.focus({ preventScroll: true })
  }, [])

  /* Dock magnification, written straight to style so nothing re-renders. */
  const swell = (x: number | null) => {
    const left = dock.current?.getBoundingClientRect().left ?? 0
    dock.current?.querySelectorAll<HTMLElement>('button').forEach(b => {
      const near = x === null ? 0 : Math.max(0, 1 - Math.abs(x - left - b.offsetLeft - b.offsetWidth / 2) / 130)
      b.style.setProperty('--k', String(near * near * (3 - 2 * near)))
    })
  }

  return (
    <section className={s.frame}>
      <div className={s.canvas}>
        <LiquidGradient palette={DAWN} seed={2.4} scale={1.5} />
        <LabNav tone="light" />

        <div className={s.home}>
          <div className={s.hello}>
            <h1>Hi, I&rsquo;m Melvin.</h1>
            <p>Data analyst in Sydney. I build the pipeline, then the thing people read it in.</p>
            <div className="lab-cta">
              <Link className="lab-btn" href="/projects/all">View work</Link>
              <Link className="lab-link" href="/resume">Resume <ChevronRight size={16} strokeWidth={2} /></Link>
            </div>
          </div>
          <div className={s.widgets}>
            <Link href="/about" className={`${s.widget} ${s.photo}`}>
              <Image src="/melvin.jpg" alt="Melvin with a cat wearing an otter hat. About Melvin." fill sizes="200px" priority />
            </Link>
            <Link href="/projects/data/labour-market" className={s.widget}>
              <span>Full-time work gap</span>
              <svg viewBox="0 -3 100 46" preserveAspectRatio="none" aria-hidden="true"><path d={GAP_LINE} /></svg>
              <strong>{GAP[GAP.length - 1].points.toFixed(1)}</strong>
              <span>points in 2026</span>
            </Link>
          </div>
        </div>

        {open && <Window key={open.id} project={open} onClose={close} />}

        <nav
          ref={dock} className={s.dock} aria-label="Projects"
          onPointerMove={e => { if (e.pointerType === 'mouse') swell(e.clientX) }}
          onPointerLeave={() => swell(null)}
        >
          {PROJECTS.map(p => (
            <button
              key={p.id} type="button" aria-label={p.name} aria-expanded={p.id === open?.id}
              onClick={e => {
                if (p.id === open?.id) return close()
                opener.current = e.currentTarget
                setOpen(p)
              }}
            >
              <span className={s.icon} style={{ background: `linear-gradient(150deg, ${p.palette[1]}, ${p.palette[0]})` }}>
                <p.icon strokeWidth={1.75} />
              </span>
              <span className={s.tip} aria-hidden="true">{p.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  )
}

function Window({ project: p, onClose }: { project: LabProject; onClose: () => void }) {
  const { target, handlers } = useDrag<HTMLDivElement>(-60)

  useEffect(() => {
    target.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, target])

  return (
    <div ref={target} className={s.window} role="dialog" aria-label={p.name} tabIndex={-1}>
      <div className={s.bar} {...handlers}>
        <button type="button" onClick={onClose} aria-label={`Close ${p.name}`}><X size={14} strokeWidth={2.25} /></button>
        <h2>{p.name}</h2>
      </div>
      <div className={s.shot}>
        {p.phone && <LiquidGradient palette={p.palette} seed={1} />}
        <span data-phone={p.phone || undefined}>
          <Image src={p.shot} alt={`${p.name} screenshot`} fill sizes={p.phone ? '220px' : '800px'} />
        </span>
      </div>
      <div className={s.info}>
        <p>{p.line}</p>
        <Link className="lab-btn" href={p.href}>Open project</Link>
      </div>
    </div>
  )
}
