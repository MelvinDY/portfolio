"use client"

import { useEffect, useRef } from 'react'

/** A project's film, muted. Loads near the screen, and plays only while it is on screen and wanted. */
export default function LoopFilm({ id, label, on = true }: { id: string; label: string; on?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [on])
  return <video ref={ref} src={`/projects/${id}/launch-panel.mp4`} poster={`/projects/${id}/launch-panel-poster.jpg`} muted loop playsInline preload="none" aria-label={label} />
}
