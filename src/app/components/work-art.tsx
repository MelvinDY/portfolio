"use client"

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { PIECES } from './work-motion'

/** One project as a short looping animation. It runs only while it is on screen. */
export function Piece({ id, className }: { id: keyof typeof PIECES; className?: string }) {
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
  return <svg ref={ref} className={className} viewBox={`0 0 800 ${h}`} style={{ background: bg }} aria-hidden="true" data-piece={id}>{art}</svg>
}

/** The one piece that is real 3D, so it is a rendered loop. The poster is its finished picture. */
export function Film({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: .15 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} className={className} src="/projects/research-dashboard/rings.mp4" poster="/projects/research-dashboard/rings.jpg" width={960} height={960} muted loop playsInline preload="none" aria-hidden="true" data-piece="research" />
}
