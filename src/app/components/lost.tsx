"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { liquidType } from './hero/liquid-type'
import './hero/lab.css'
import s from './lost.module.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })
const PAGES: Record<string, string> = { '/projects/all': 'All projects', '/projects/data': 'Data projects', '/projects/software': 'Software projects', '/projects/data/youtube': 'YouTube project', '/projects/data/grocery': 'Grocery project', '/blog': 'Blog', '/about': 'About', '/resume': 'Resume', '/stats': 'Site stats', '/privacy': 'Privacy' }

/** How many typos apart two addresses are. Two swapped letters count as one. */
function typos(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i && j ? 0 : i + j))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}
/** The page someone probably wanted, or null when nothing is close enough to suggest honestly. */
function guess(path: string) {
  const p = path.toLowerCase().replace(/\/+$/, '')
  if (p.length < 4) return null
  const whole = (r: string) => typos(p, r), tail = (r: string) => p.lastIndexOf('/') ? 99 : typos(p, r.slice(r.lastIndexOf('/')))
  const [best] = Object.keys(PAGES).map(r => ({ r, d: Math.min(whole(r), tail(r)) })).sort((a, b) => a.d - b.d)
  if (best.d <= Math.max(1, Math.floor(p.length * .2))) return best.r
  return p.startsWith('/blog/') ? '/blog' : /^\/projects?\//.test(p) ? '/projects/all' : null
}

const none = () => () => {}

/** Holds still at `REST` when less motion is asked for. */
const REST = 1

/** The 404 page: a liquid number, one sentence, and one button to the page someone probably mistyped, or home. */
export default function Lost() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [plain, setPlain] = useState(false) // no WebGL: ordinary type instead
  // only the browser knows which address was asked for: the 404 itself is one prebuilt page
  const near = guess(useSyncExternalStore(none, () => location.pathname, () => ''))
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let gone = false, frame = 0, scene: ReturnType<typeof liquidType> = null
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), font = getComputedStyle(el).fontFamily, t0 = performance.now()
    const tick = (now: number) => { frame = 0; scene?.draw(calm.matches ? REST : (now - t0) / 1000); if (!calm.matches && !gone) frame = requestAnimationFrame(tick) }
    const go = () => { if (!frame && !gone) frame = requestAnimationFrame(tick) }
    const ro = new ResizeObserver(() => { if (!scene || !el.clientWidth) return; const d = Math.min(1.5, devicePixelRatio); el.width = Math.round(el.clientWidth * d); el.height = Math.round(el.clientHeight * d); scene.size(el.clientWidth, el.clientHeight); go() })
    document.fonts.load(`700 100px ${font}`).catch(() => {}).then(() => { if (gone) return; scene = liquidType(el, font, { text: '404', wide: (w, h) => Math.min(w < 700 ? 1.06 : .86, 1.35 * h / w) }); if (scene) ro.observe(el); else setPlain(true) })
    calm.addEventListener('change', go)
    return () => { gone = true; cancelAnimationFrame(frame); ro.disconnect(); calm.removeEventListener('change', go); scene?.end() }
  }, [])
  return (
    <div className={`lab ${display.variable}`}>
      <main className={s.frame}>
        <div className={s.screen}>
          {plain ? <span className={s.plain} aria-hidden="true">404</span> : <canvas ref={ref} className={s.film} aria-hidden="true" />}
          <Link href="/" className={s.brand}>Melvin Yogiana</Link>
          <div className={s.say}><h1>This page doesn’t exist.</h1><Link href={near ?? '/'} className={s.btn}>{near ? `Go to ${PAGES[near]}` : 'Go home'}</Link></div>
        </div>
      </main>
    </div>
  )
}
