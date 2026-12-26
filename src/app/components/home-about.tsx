"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import Figure, { act } from './figure'
import s from './home-about.module.css'

/* Same face as the hero above it. */
const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

/** The introduction, with small figures standing in the line. They pop in once, then take turns to move. */
export default function HomeAbout() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const figures = [...el.querySelectorAll(`.${s.fig}`)]
    let timer: ReturnType<typeof setInterval> | undefined, turn = 0
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer)
      if (!e.isIntersecting) return
      el.dataset.seen = ''
      if (!still) timer = setInterval(() => act(figures[turn++ % figures.length]), 1700)
    }, { threshold: 0.3 })
    io.observe(el)
    const over = (e: Event) => act(e.currentTarget as Element)
    if (!still) figures.forEach(f => f.addEventListener('pointerenter', over))
    return () => { io.disconnect(); clearInterval(timer); figures.forEach(f => f.removeEventListener('pointerenter', over)) }
  }, [])
  return (
    <section id="about" ref={ref} className={`lab ${display.variable} ${s.about}`}>
      <h2 className="sr-only">About</h2>
      <p>
        I’m <Figure className={s.fig} of="me" /> Melvin, a pricing analyst at Blackwoods.
        I studied Computer Science at <Figure className={s.fig} of="unsw" /> UNSW and fell for two things at once:
        finding the story in <Figure className={s.fig} of="data" /> data, and
        building the <Figure className={s.fig} of="laptop" /> software that shows it to people.
        Then I go home to <Figure className={s.fig} of="cats" /> Pebble and Purin.
      </p>
      <div className="lab-cta">
        <Link className="lab-btn" href="/about">More about me</Link>
        <Link className="lab-link" href="/resume">Resume</Link>
      </div>
    </section>
  )
}
