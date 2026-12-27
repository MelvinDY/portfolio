"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import LiquidGradient from './hero/liquid-gradient'
import type { Palette } from './hero/liquid'
import { liquidType } from './hero/liquid-type'
import s from './home-foot.module.css'
import './hero/lab.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

const LINKS = [['/projects/data', 'Data projects'], ['/projects/software', 'Software projects'], ['/projects/all', 'All projects'], ['/blog', 'Blog'], ['/about', 'About'], ['/resume', 'Resume'], ['/stats', 'Site stats'], ['/privacy', 'Privacy']]

const SKY: Record<'morning' | 'afternoon' | 'evening' | 'night', Palette> = {
  morning: ['#FFC9A3', '#FFE0C7', '#CFE6FA', '#FFB9B0', '#FFF6EC'],
  afternoon: ['#8CC4EE', '#B5DBF5', '#DDEFFB', '#74B2E6', '#F1F9FE'],
  evening: ['#F7A06B', '#F8B9CF', '#FBC49C', '#C2B4F2', '#FFE4D2'],
  night: ['#232B57', '#34407A', '#4B4F96', '#1B2146', '#6E66B0'],
}
const part = (h: number) => (h < 5 || h >= 21 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening')

const clock = () => {
  const d = new Date(), parts = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).formatToParts(d)
  return { hour: d.getHours(), time: parts.filter(p => p.type === 'hour' || p.type === 'minute').map(p => p.value).join(':') }
}

/** The visitor's time in the same liquid as the 404 page. It only exists while the footer is near the screen. */
function Clock({ time }: { time: string }) {
  const ref = useRef<HTMLCanvasElement>(null), scene = useRef<ReturnType<typeof liquidType>>(null), first = useRef(time)
  const [plain, setPlain] = useState(false) // no WebGL: ordinary type instead
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let gone = false, seen = false, frame = 0
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), t0 = performance.now(), font = getComputedStyle(el).fontFamily
    const tick = (now: number) => { frame = 0; scene.current?.draw(calm.matches ? 1 : (now - t0) / 1000); if (!calm.matches) go() }
    const go = () => { if (!frame && !gone && seen && scene.current) frame = requestAnimationFrame(tick) }
    const ro = new ResizeObserver(() => { const s = scene.current, w = el.clientWidth, h = el.clientHeight; if (!s || !w) return; const d = Math.min(1.5, devicePixelRatio); el.width = Math.round(w * d); el.height = Math.round(h * d); s.size(w, h); go() })
    let asked = false
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !asked) {
        asked = true
        document.fonts.load(`700 100px ${font}`).catch(() => {}).then(() => {
          if (gone) return
          scene.current = liquidType(el, font, { text: first.current, clear: true, high: .5, wide: (w, h) => Math.min(w < 700 ? .94 : .8, 1.75 * h / w) })
          if (scene.current) ro.observe(el); else setPlain(true)
        })
      }
      go()
    }, { rootMargin: '200px' })
    io.observe(el); calm.addEventListener('change', go)
    return () => { gone = true; cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); calm.removeEventListener('change', go); scene.current?.end(); scene.current = null }
  }, [])
  useEffect(() => {
    if (first.current === time) return
    first.current = time
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    scene.current?.say(time, still)
    if (still) scene.current?.draw(1)
  }, [time])
  return plain ? <span className={s.plain} aria-hidden="true">{time}</span> : <canvas ref={ref} className={s.clock} aria-hidden="true" />
}

/** The home page ends with the visitor's own time over their own sky. Email, GitHub and LinkedIn sit in the contact section right above. */
export default function HomeFoot() {
  const [at, setAt] = useState<ReturnType<typeof clock>>()
  useEffect(() => {
    const tick = () => setAt(was => { const now = clock(); return was?.time === now.time ? was : now })
    const first = setTimeout(tick), t = setInterval(tick, 1000)
    return () => { clearTimeout(first); clearInterval(t) }
  }, [])
  const now = at ? part(at.hour) : 'afternoon'
  return (
    <footer className={`lab ${display.variable} ${s.foot}`} data-night={now === 'night' || undefined}>
      <div className={s.sky}><LiquidGradient palette={SKY[now]} seed={5.2} scale={1.9} /></div>
      {at && <Clock time={at.time} />}
      <div className={s.in}>
        <div className={s.hi} data-in={!!at || undefined}>
          <h2>Good {now === 'night' ? 'evening' : now}.</h2>
          <p><span className="sr-only">{at?.time}. </span>That’s the time where you are, and the sky to match.</p>
        </div>
        <div className={s.end}><p>© 2026 Melvin Darial Yogiana</p><nav aria-label="Footer">{LINKS.map(([href, name]) => <Link key={href} href={href}>{name}</Link>)}</nav></div>
      </div>
    </footer>
  )
}
