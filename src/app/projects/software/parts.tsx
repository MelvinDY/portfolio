"use client"

import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import LoopFilm from '../../about/loop-film'
import DungeonDot from '../../components/dungeon-dot'
import LabNav, { NAV } from '../../components/hero/lab-nav'
import LiquidGradient from '../../components/hero/liquid-gradient'
import type { Shot } from '../../data/project-details'
import { BUILDS, MORE, type Build } from './builds'
import s from './software.module.css'

export function LeadPicture({ b, on = true }: { b: Build; on?: boolean }) {
  const { lead } = b
  if ('film' in lead) return <span className={s.lead} style={{ aspectRatio: lead.r }}><LoopFilm id={lead.film} label={`${b.name} film`} on={on} /></span>
  return (
    <span className={`${s.lead} ${s.liquid}`} style={{ aspectRatio: lead.r }}>
      <LiquidGradient palette={lead.on} seed={lead.seed} scale={1.3} />
      <span className={lead.phone ? s.phones : s.one}>
        {lead.shots.map(src => <Image key={src} src={src} alt={b.shots.find(x => x.src === src)?.alt ?? ''} width={lead.phone ? 1080 : 2215} height={lead.phone ? 2400 : 1231} sizes={lead.phone ? '260px' : '(max-width: 900px) 90vw, 760px'} />)}
      </span>
    </span>
  )
}

/** A real screen, whole, with a white edge. */
export function Screen({ shot, phone, sizes }: { shot: Shot; phone: boolean; sizes: string }) {
  return <Image className={phone ? s.handset : s.screen} src={shot.src} alt={shot.alt} width={phone ? 1080 : 1504} height={phone ? 2400 : /dora/.test(shot.src) ? 838 : /research/.test(shot.src) ? 868 : /ratemyaccom\/(?!front)/.test(shot.src) ? 875 : 812} sizes={sizes} />
}

export function Links({ b }: { b: Build }) {
  return <>{b.links.map(l => <a key={l.href} className={s.out} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></a>)}</>
}

/** Which write-up is open. It lives in the address, so a link can open one and Back closes it. The picture you press grows into it. */
export function useWriteUp() {
  const [id, setId] = useState<string | null>(null)
  const now = useRef<string | null>(null)
  const pushed = useRef(false)

  const swap = useCallback((next: string | null) => {
    const from = now.current
    if (next === from) return
    now.current = next
    const card = (x: string | null) => x ? document.querySelector<HTMLElement>(`[data-lead="${x}"]`) : null
    const set = () => {
      flushSync(() => setId(next))
      if (!next) document.querySelector<HTMLElement>(`[data-open="${from}"]`)?.focus({ preventScroll: true }) // the page is only focusable again once the write-up has gone
    }
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) set()
    else {
      const start = from ? null : card(next), end = next ? null : card(from)
      if (start) start.style.viewTransitionName = 'lead'
      const t = document.startViewTransition(() => { if (start) start.style.viewTransitionName = ''; set(); if (end) end.style.viewTransitionName = 'lead' })
      t.finished.finally(() => { if (end) end.style.viewTransitionName = '' })
    }
  }, [])

  useEffect(() => {
    const asked = () => { const h = window.location.hash.slice(1); return BUILDS.some(b => b.id === h) ? h : null }
    const read = () => { if (!window.location.hash) pushed.current = false; swap(asked()) }
    queueMicrotask(() => { now.current = asked(); setId(now.current) }) // arriving by link: nothing to grow from, so it is simply there
    window.addEventListener('popstate', read); window.addEventListener('hashchange', read)
    return () => { window.removeEventListener('popstate', read); window.removeEventListener('hashchange', read) }
  }, [swap])

  const open = useCallback((next: string) => {
    if (now.current) window.history.replaceState(null, '', `#${next}`)
    else { window.history.pushState(null, '', `#${next}`); pushed.current = true }
    swap(next)
  }, [swap])
  const close = useCallback(() => {
    if (pushed.current) window.history.back()
    else { window.history.replaceState(null, '', window.location.pathname + window.location.search); swap(null) }
  }, [swap])
  return { build: BUILDS.find(b => b.id === id), open, close }
}

function WriteUp({ b, open, close }: { b: Build; open: (id: string) => void; close: () => void }) {
  const top = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const next = BUILDS[(BUILDS.indexOf(b) + 1) % BUILDS.length]
  useEffect(() => { top.current?.scrollTo(0, 0); back.current?.focus({ preventScroll: true }) }, [b])
  useEffect(() => {
    const was = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) close() }
    window.addEventListener('keydown', key)
    return () => { document.body.style.overflow = was; window.removeEventListener('keydown', key) }
  }, [close])
  return (
    <div className={`${s.paper} ${s.record}`} ref={top} data-dock data-lenis-prevent>
      <button type="button" ref={back} className={s.back} onClick={close}><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" /> Software</button>
      <article className={s.article}>
        <div className={s.hero} style={{ viewTransitionName: 'lead', '--r': b.lead.r } as React.CSSProperties}><LeadPicture key={b.id} b={b} /></div>
        <div className={s.intro}>
          <div><h2>{b.name}</h2><p>{b.story}</p><p className={s.links}><Links b={b} /></p></div>
          <dl>{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Made with</dt><dd>{b.stack.join(', ')}</dd></div></dl>
        </div>
        <h3>Choices that shaped it</h3>
        <ul className={s.choices}>{b.choices.map(c => <li key={c.what}><b>{c.what}</b><p>{c.why}.</p><p>{c.got}.</p></li>)}</ul>
        {b.shots.length > 0 && <>
          <h3>Screens</h3>
          <div className={b.phone ? s.handsets : s.screens}>
            {b.shots.map(x => <figure key={x.src}><Screen shot={x} phone={b.phone} sizes={b.phone ? '(max-width: 900px) 45vw, 260px' : '(max-width: 900px) 92vw, 900px'} /><figcaption>{x.caption}</figcaption></figure>)}
          </div>
        </>}
        <button type="button" className={s.next} onClick={() => open(next.id)}><span>Next</span><b>{next.name} <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" /></b></button>
      </article>
    </div>
  )
}

export function More() {
  return (
    <section className={s.more} aria-label="More software">
      <h2>More</h2>
      <ul>{MORE.map(m => <li key={m.name}><a href={m.href} target="_blank" rel="noopener noreferrer"><b>{m.name} <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" /></b><span>{m.note}</span></a></li>)}</ul>
    </section>
  )
}

/** The page's frame, plus whichever write-up is open over it. */
export function Page({ up, children }: { up: ReturnType<typeof useWriteUp>; children: React.ReactNode }) {
  return (
    <>
      <div className={`${s.paper} lab-paper`} inert={up.build ? true : undefined}>
        <div className={s.phoneNav}><LabNav tone="light" /></div>
        <span className={s.name}><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
        <nav className={s.rail} aria-label="Main">
          {NAV.map(n => <Link key={n.href} href={n.href} aria-current={n.href === '/projects/software' ? 'page' : undefined}>{n.label}</Link>)}
        </nav>
        <main className={s.main}><h1 className="sr-only">Software</h1>{children}</main>
      </div>
      {up.build && <WriteUp b={up.build} open={up.open} close={up.close} />}
    </>
  )
}
