"use client"

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Volume2, VolumeX } from 'lucide-react'
import LabNav from './lab-nav'
import HeroLoader from './hero-loader'
import { PLAY_FIRST_FILM } from './hero-boot'
import InlineScript from '../inline-script'
import { PROJECTS as ALL, type LabProject } from './projects'
import s from './switcher.module.css'

/* In the order they are listed. The first one is what the page opens on. */
const PROJECTS = ['accom', 'podium', 'research', 'peersuade'].flatMap(id => ALL.filter(p => p.id === id))

/** One panel that plays the film of whichever project you point at. */
export default function SwitcherHero({ loader = false }: { loader?: boolean }) {
  const [i, setI] = useState(0)
  /* The other films wait until the first is playing, so it has the network to itself. */
  const [rest, setRest] = useState(false)
  const p = PROJECTS[i]

  useEffect(() => {
    (window as unknown as { __heroLive?: boolean }).__heroLive = true // the loader waits for this
    const t = setTimeout(() => setRest(true), 4000) // in case the first film never starts
    return () => clearTimeout(t)
  }, [])

  return (
    <section className={s.hero} id="top">
      {loader && <HeroLoader />}
      <LabNav tone="light" />
      <div className={s.copy}>
        <h1><span className="sr-only">Melvin Darial Yogiana, Data Analyst. </span>Melvin Yogiana turns raw data into decisions.</h1>
        <ul onPointerEnter={() => setRest(true)}>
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

      {/* The films cover the panel edge to edge, so all that shows behind them is a colour while one loads. */}
      <div className={s.panel} data-hero-panel="" style={{ background: `linear-gradient(135deg, ${p.palette.slice(0, 4).join(', ')})` }}>
        {PROJECTS.map((x, n) => x.film ? (
          <Film key={x.id} project={x} film={x.film} on={n === i} first={n === 0} load={n === 0 || rest || n === i} onPlaying={() => setRest(true)} />
        ) : (
          <span key={x.id} className={s.shot} data-on={n === i || undefined} data-phone={x.phone || undefined} aria-hidden={n !== i}>
            <Image src={x.shot} alt={`${x.name} screenshot`} fill sizes={x.phone ? '300px' : '(max-width: 1000px) 86vw, 720px'} loading="eager" />
          </span>
        ))}
        <InlineScript html={PLAY_FIRST_FILM} />
      </div>
    </section>
  )
}

/** Plays from the top each time its project is picked. Stops when it is not, or when it is scrolled away. */
function Film({ project, film, on, first, load, onPlaying }: {
  project: LabProject; film: NonNullable<LabProject['film']>; on: boolean; first: boolean; load: boolean; onPlaying: () => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!on) { v.pause(); return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return // the poster stands in
    if (v.paused) v.currentTime = 0 // the first film is already running by the time React arrives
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
        <video ref={ref} src={film.src} poster={load ? film.poster : undefined} muted loop playsInline preload={first ? 'auto' : load ? 'metadata' : 'none'}
          data-first-film={first ? '' : undefined} onPlaying={onPlaying} aria-label={`${project.name} launch film`} />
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
