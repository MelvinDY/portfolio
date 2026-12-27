"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import LiquidGradient from './hero/liquid-gradient'
import type { Palette } from './hero/liquid'
import s from './home-ticket.module.css'
import './hero/lab.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

const POUR: Palette = ['#FF9A62', '#FFC46B', '#FF7FA3', '#FFD9B0', '#F0689A']
type You = { from: string; number: number | null; time: string; via: string; on: string; browser: string }

/* The same few buckets the tracker uses, worked out here from what this browser already says about itself. */
const browser = (ua: string) => /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /firefox\//i.test(ua) ? 'Firefox' : /chrome\/|crios\//i.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other'
const device = (ua: string) => /iPad|Tablet/.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/.test(ua) ? 'Phone' : 'Computer'
const via = () => { try { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); return h === location.hostname.replace(/^www\./, '') ? 'Straight here' : /^google\./.test(h) ? 'Google' : h } catch { return 'Straight here' } }
const zoneCity = () => Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').pop()?.replaceAll('_', ' ') || 'Somewhere'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const Field = ({ k, v }: { k: string; v: string }) => <div><dt>{k}</dt><dd>{v}</dd></div>

/** A pass made out to whoever is looking, holding everything the tracker can tell. */
export default function HomeTicket() {
  const [you, setYou] = useState<You | null>(null)
  const [torn, setTorn] = useState(false)
  const pass = useRef<HTMLDivElement>(null)
  const gate = useRef<HTMLElement>(null)

  useEffect(() => {
    let gone = false
    const ua = navigator.userAgent
    const make = (city: string | null, number: number | null) => { if (!gone) setYou({ from: city || zoneCity(), number, time: new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }), via: via(), on: device(ua), browser: browser(ua) }) }
    const ask = () => fetch('/api/pulse').then(r => r.json()).then(d => make(d?.city ?? null, typeof d?.rank === 'number' ? d.rank : null)).catch(() => make(null, null))
    /* asked for only when the section is close, so a visit that never gets here costs no query */
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); void ask() } }, { rootMargin: '200px' })
    if (gate.current) io.observe(gate.current)
    return () => { gone = true; io.disconnect() }
  }, [])
  const tilt = (e: React.PointerEvent) => {
    const el = pass.current
    if (!el || e.pointerType !== 'mouse' || still()) return
    const b = e.currentTarget.getBoundingClientRect()
    el.style.transform = `rotateX(${((.5 - (e.clientY - b.y) / b.height) * 7).toFixed(2)}deg) rotateY(${(((e.clientX - b.x) / b.width - .5) * 9).toFixed(2)}deg)`
  }

  return (
    <section className={`lab ${display.variable} ${s.sec}`} id="telemetry" ref={gate}>
      <div className={s.gate} onPointerMove={tilt} onPointerLeave={() => { if (pass.current) pass.current.style.transform = '' }}>
        <LiquidGradient palette={POUR} seed={5.3} scale={1.5} />
        <header className={s.sign}>
          <h2>What this site knows about you</h2>
          <p>No cookies and no name. At midnight in Sydney the count starts again, and tomorrow you are a new visitor.</p>
        </header>
        <div className={s.pass} ref={pass} data-ready={!!you || undefined} data-torn={torn || undefined}>
          <div className={s.main}>
            <div className={s.route}><div><span>From</span><strong>{you?.from ?? ' '}</strong></div><svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10H56M48 3l8 7-8 7" /></svg><div><span>To</span><strong>My website</strong></div></div>
            <dl><Field k="Your time" v={you?.time ?? ' '} /><Field k="Came from" v={you?.via ?? ' '} /><Field k="Reading on" v={you?.on ?? ' '} /><Field k="Browser" v={you?.browser ?? ' '} /></dl>
          </div>
          <button type="button" className={s.stub} onClick={() => setTorn(v => !v)} aria-label={torn ? 'Put the stub back' : 'Tear off the stub'}>
            <span>{you?.number == null ? 'Today' : 'Visitor today'}</span>
            <strong>{you ? you.number ?? 'Hi' : ' '}</strong>
            <span>{torn ? 'Put it back' : 'Tear here'}</span>
          </button>
        </div>
        <footer className={s.small}><p>Your city is only shown to you. My database keeps the country, not the city.</p><span><Link className={s.more} href="/privacy">What gets saved</Link><Link className={s.more} href="/stats">See all the numbers</Link></span></footer>
      </div>
    </section>
  )
}
