"use client"

import { useEffect, useLayoutEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import DungeonDot from '../components/dungeon-dot'
import LabNav, { NAV } from '../components/hero/lab-nav'
import LiquidGradient from '../components/hero/liquid-gradient'
import PostArt from './art'
import type { Look } from './posts'
import s from './blog.module.css'

export function Page({ current = '/blog', children }: { current?: string; children: React.ReactNode }) {
  return (
    <div className={`${s.paper} lab-paper`}>
      <div className={s.phoneNav}><LabNav tone="light" /></div>
      <span className={s.name}><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
      <nav className={s.rail} aria-label="Main">{NAV.map(l => <Link key={l.href} href={l.href} aria-current={l.href === current ? 'page' : undefined}>{l.label}</Link>)}</nav>
      <main className={`${s.main} ${s.columns}`}>{children}</main>
    </div>
  )
}

export const Picture = ({ look, className, style }: { look: Look; className: string; style?: React.CSSProperties }) => (
  <div data-cover className={`${s.panel} ${className}`} style={style}><LiquidGradient palette={look.on} seed={look.seed} scale={1.3} /><PostArt id={look.art} /></div>
)

/** Which section is being read. The end of the page counts as the last one, which can be too short to reach the top. */
export function useReading(ids: string[]) {
  const [now, setNow] = useState<string>()
  const [ended, setEnded] = useState(false)
  const key = ids.join()
  useEffect(() => {
    if (!key) return
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setNow(e.target.id) }), { rootMargin: '-10% 0px -75% 0px' })
    key.split(',').forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) })
    const end = new IntersectionObserver(([e]) => setEnded(e.isIntersecting))
    const foot = document.getElementById('the-end')
    if (foot) end.observe(foot)
    return () => { io.disconnect(); end.disconnect() }
  }, [key])
  return ended ? ids.at(-1) : now
}

let landed: (() => void) | null = null
/** Tells the link that was pressed that its post is on the page. */
export const useLanded = (id: string) => useLayoutEffect(() => { landed?.(); landed = null }, [id])

/** A link to a post whose cover grows into the top of it. Anything but a plain click is left to the browser. */
export function PostLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const router = useRouter()
  return (
    <Link href={href} className={className} onClick={e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const cover = e.currentTarget.querySelector<HTMLElement>('[data-cover]')
      if (!cover) return
      e.preventDefault()
      document.querySelectorAll<HTMLElement>('[data-cover]').forEach(c => { c.style.viewTransitionName = '' })
      cover.style.viewTransitionName = 'lead'
      document.startViewTransition(() => new Promise<void>(done => {
        const late = setTimeout(done, 1200) // a slow connection gets a plain page change
        landed = () => { clearTimeout(late); cover.style.viewTransitionName = ''; done() }
        router.push(href)
      }))
    }}>{children}</Link>
  )
}
