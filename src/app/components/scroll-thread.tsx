"use client"

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import s from './scroll-thread.module.css'

/** A line of liquid colour under the home menu that fills as the page goes by. Place it after HomeBar: it comes and goes with it. */
export default function ScrollThread() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let max = 1, was = -1
    const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); was = -1 }
    // on the clock that also drives the smooth scrolling, so the line never trails the page by a frame
    const tick = () => {
      if (scrollY === was) return
      was = scrollY
      ref.current?.style.setProperty('--at', Math.min(1, Math.max(0, was / max)).toFixed(4))
    }
    const ro = new ResizeObserver(measure)
    ro.observe(document.body); addEventListener('resize', measure); measure()
    gsap.ticker.add(tick)
    return () => { ro.disconnect(); removeEventListener('resize', measure); gsap.ticker.remove(tick) }
  }, [])
  return <div ref={ref} className={s.thread} data-dock aria-hidden="true" />
}
