"use client"

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Volume2, VolumeX } from 'lucide-react'
import LabNav from './lab-nav'
import LiquidGradient from './liquid-gradient'
import { PROJECTS as ALL, type LabProject } from './projects'
import s from './switcher.module.css'

/* In the order they are listed. The first one is what the page opens on. */
const PROJECTS = ['accom', 'podium', 'research', 'peersuade'].flatMap(id => ALL.filter(p => p.id === id))

/** One gradient that takes on the colours of whichever project you point at. */
export default function SwitcherHero() {
  const [i, setI] = useState(0)
  const p = PROJECTS[i]

  return (
    <section className={s.hero} id="top">
      <LabNav tone="light" />
      <div className={s.copy}>
        <h1><span className="sr-only">Melvin Darial Yogiana, Data Analyst. </span>Melvin Yogiana turns raw data into decisions.</h1>
        <ul>
          {PROJECTS.map((x, n) => (
            <li key={x.id}>
              <button type="button" aria-pressed={n === i} onPointerEnter={() => setI(n)} onFocus={() => setI(n)} onClick={() => setI(n)}>
                {x.name}
              </button>
            </li>
          ))}
        </ul>
        <div className={s.about}>
          <p aria-live="polite">{p.line}</p>
          <div className="lab-cta">
            <Link className="lab-btn" href={p.href}>See project</Link>
            <Link className="lab-link" href="/projects/all">All work <ChevronRight size={16} strokeWidth={2} /></Link>
          </div>
        </div>
      </div>

      <div className={s.panel}>
        <LiquidGradient palette={p.palette} seed={5.2} scale={1.6} />
        {PROJECTS.map((x, n) => x.film ? (
          <Film key={x.id} project={x} film={x.film} on={n === i} />
        ) : (
          <span key={x.id} className={s.shot} data-on={n === i || undefined} data-phone={x.phone || undefined} aria-hidden={n !== i}>
            <Image src={x.shot} alt={`${x.name} screenshot`} fill sizes={x.phone ? '300px' : '(max-width: 1000px) 86vw, 720px'} loading="eager" />
          </span>
        ))}
      </div>
    </section>
  )
}

/** Plays from the top each time its project is picked. Stops when it is not, or when it is scrolled away. */
function Film({ project, film, on }: { project: LabProject; film: NonNullable<LabProject['film']>; on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!on) { v.pause(); return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return // the poster stands in
    v.currentTime = 0
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}) // blocked autoplay also falls back to the poster
      else v.pause()
    }, { threshold: 0.15 })
    io.observe(v)
    return () => io.disconnect()
  }, [on])

  const toggleSound = () => {
    const v = ref.current
    if (!v) return
    v.muted = !muted
    setMuted(!muted)
    if (muted) v.currentTime = 0
    v.play().catch(() => {})
  }

  return (
    <>
      <span className={s.film} data-on={on || undefined} aria-hidden={!on}>
        <video ref={ref} src={film.src} poster={film.poster} muted loop playsInline preload="metadata" aria-label={`${project.name} launch film`} />
      </span>
      {on && !film.silent && (
        <button type="button" className={s.sound} onClick={toggleSound}>
          {muted ? <VolumeX size={17} strokeWidth={2} /> : <Volume2 size={17} strokeWidth={2} />}
          {muted ? 'Sound on' : 'Mute'}
        </button>
      )}
    </>
  )
}
