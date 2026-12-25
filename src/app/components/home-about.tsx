"use client"

import { Inter } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import s from './home-about.module.css'

/* Same face as the hero above it. */
const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

const RATIO = { me: 0.868, unsw: 0.974, data: 0.935, laptop: 1.038, cats: 1.212 } // width over height of each picture

/** One small turn each, by part. Parts of a figure share a canvas, so they line up at rest. */
const ACTS: Record<string, [Keyframe[], KeyframeAnimationOptions]> = {
  me: [[{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'translateY(-5%) rotate(-5deg)' }, { transform: 'none' }], { duration: 1100 }],
  // turns edge-on and comes back from the other side, so the name is never seen mirrored
  unsw: [[{ transform: 'perspective(400px) rotateY(0deg)', easing: 'ease-in' }, { transform: 'perspective(400px) rotateY(90deg)', offset: .4 }, { transform: 'perspective(400px) rotateY(-90deg)', offset: .4, easing: 'ease-out' }, { transform: 'perspective(400px) rotateY(12deg)', offset: .8 }, { transform: 'perspective(400px) rotateY(0deg)' }], { duration: 1100 }],
  bar1: [[{ transform: 'none' }, { transform: 'scaleY(.3)' }, { transform: 'scaleY(1.12)' }, { transform: 'none' }], { duration: 850 }],
  bar2: [[{ transform: 'none' }, { transform: 'scaleY(.3)' }, { transform: 'scaleY(1.08)' }, { transform: 'none' }], { duration: 850, delay: 110 }],
  bar3: [[{ transform: 'none' }, { transform: 'scaleY(.3)' }, { transform: 'scaleY(1.05)' }, { transform: 'none' }], { duration: 850, delay: 220 }],
  donut: [[{ transform: 'none' }, { transform: 'rotate(360deg)' }], { duration: 1200 }],
  laptop: [[{ transform: 'none', offset: 0 }, { transform: 'none', offset: .62 }, { transform: 'scale(.95)', offset: .7 }, { transform: 'none', offset: 1 }], { duration: 1300 }],
  cursor: [[{ transform: 'none' }, { transform: 'translate(12%, 10%)', offset: .25 }, { transform: 'translate(-22%, -14%)', offset: .55 }, { transform: 'translate(-22%, -14%) scale(.8)', offset: .68 }, { transform: 'translate(-22%, -14%)', offset: .8 }, { transform: 'none' }], { duration: 1300 }],
  cats: [[{ transform: 'none' }, { transform: 'scale(1.06, .9)' }, { transform: 'translateY(-10%) scale(.96, 1.06) rotate(-3deg)' }, { transform: 'scale(1.04, .94)' }, { transform: 'none' }], { duration: 950 }],
}

const act = (figure: Element) => figure.querySelectorAll<HTMLElement>('[data-part]').forEach(part => {
  if (part.getAnimations().length) return
  const [frames, timing] = ACTS[part.dataset.part!]
  part.animate(frames, { easing: 'ease-in-out', ...timing })
})

/* The figures only repeat what the words say, so screen readers skip them. */
const Fig = ({ parts, ratio }: { parts: string[]; ratio: number }) => (
  <span className={s.fig} style={{ aspectRatio: ratio }} aria-hidden="true">
    {parts.map(p => <Image key={p} data-part={p} src={`/intro/${p}.webp`} alt="" fill unoptimized />)}
  </span>
)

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
        I’m <Fig parts={['me']} ratio={RATIO.me} /> Melvin, a pricing analyst at Blackwoods.
        I studied Computer Science at <Fig parts={['unsw']} ratio={RATIO.unsw} /> UNSW and fell for two things at once:
        finding the story in <Fig parts={['bar1', 'bar2', 'bar3', 'donut']} ratio={RATIO.data} /> data, and
        building the <Fig parts={['laptop', 'cursor']} ratio={RATIO.laptop} /> software that shows it to people.
        Then I go home to <Fig parts={['cats']} ratio={RATIO.cats} /> Pebble and Purin.
      </p>
      <div className="lab-cta">
        <Link className="lab-btn" href="/about">More about me</Link>
        <Link className="lab-link" href="/resume">Resume</Link>
      </div>
    </section>
  )
}
