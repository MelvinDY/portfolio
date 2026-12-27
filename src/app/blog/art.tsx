"use client"

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const INK = '#1d1d1f'
type Q = (sel: string) => SVGElement[]
type Art = { art: React.ReactNode; play: (tl: gsap.core.Timeline, q: Q) => void; pose: number }
const n = (count: number) => Array.from({ length: count }, (_, i) => i)
const out = 'power3.out', io = 'power3.inOut'

/* One idea from each post, drawn with as few shapes as it takes. Two inks only: near-black and white. */
const ART = {
  /* Men and women stack up. "Persons", already the sum of both, lands on top and doubles the total. */
  double: {
    art: <><rect className="a" x="125" y="292" width="150" height="58" rx="10" fill="#fff" /><rect className="b" x="125" y="212" width="150" height="72" rx="10" fill="#fff" /><rect className="c" x="125" y="66" width="150" height="138" rx="10" fill={INK} /></>,
    play: (tl, q) => tl.from(q('.a'), { y: 160, opacity: 0, duration: .7, ease: out }).from(q('.b'), { y: -90, opacity: 0, duration: .7, ease: out }, .5)
      .from(q('.c'), { y: -170, opacity: 0, duration: .8, ease: 'power3.in' }, 1.7).to(q('.a,.b,.c'), { y: 7, duration: .12, yoyo: true, repeat: 1 }, 2.5).to(q('.a,.b,.c'), { opacity: 0, duration: .5 }, 5),
    pose: .75,
  },
  /* Eight asked for, six came back. */
  eight: {
    art: <>{n(8).map(i => { const x = 34 + (i % 4) * 85, y = 118 + Math.floor(i / 4) * 85; return <g key={i}><rect x={x + 2} y={y + 2} width="73" height="73" rx="12" fill="none" stroke="#fff" strokeWidth="4" />{i < 6 && <rect className="f" x={x} y={y} width="77" height="77" rx="13" fill={INK} />}</g> })}</>,
    play: (tl, q) => tl.from(q('.f'), { scale: 0, transformOrigin: '50% 50%', duration: .7, stagger: .16, ease: out }, .5).to(q('.f'), { opacity: 0, duration: .5 }, 5),
    pose: .7,
  },
  /* One table, one row at a time. */
  rows: {
    art: <svg x="50" y="70" width="300" height="260" viewBox="0 0 300 260" overflow="hidden"><g className="t">{n(9).map(i => <g key={i} transform={`translate(0 ${i * 52})`}>
      <rect width="64" height="38" rx="9" fill="#fff" /><rect x="74" width="132" height="38" rx="9" fill="#fff" /><rect x="216" width="84" height="38" rx="9" fill={i % 4 === 2 ? INK : '#fff'} /></g>)}</g></svg>,
    play: (tl, q) => { for (const i of n(4)) tl.to(q('.t'), { y: -52 * (i + 1), duration: .6, ease: io }, .5 + i * 1.1) },
    pose: 0,
  },
  /* Twelve levels: one Fighter, one Wizard, ten Bard. */
  ring: {
    art: <>{n(12).map(i => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; const x = Math.round(200 + Math.cos(a) * 124), y = Math.round(200 + Math.sin(a) * 124); return <g key={i}><circle cx={x} cy={y} r="23" fill="none" stroke="#fff" strokeWidth="4" /><circle className="f" cx={x} cy={y} r="25" fill={i < 2 ? '#fff' : INK} /></g> })}</>,
    play: (tl, q) => tl.from(q('.f'), { scale: 0, transformOrigin: '50% 50%', duration: .6, stagger: { each: .17 }, ease: out }, .4).to(q('.f'), { opacity: 0, duration: .5 }, 5),
    pose: .7,
  },
  /* 60% of the way in 10% of the time. x is time, y is how finished it is. */
  curve: {
    art: <><path d="M56 336H344" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path className="l" d="M56 336L85 168L344 56" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" /><circle className="d" cx="56" cy="336" r="15" fill={INK} stroke="#fff" strokeWidth="6" /></>,
    play: (tl, q) => tl.fromTo(q('.l'), { strokeDashoffset: 1 }, { strokeDashoffset: 1 - .3766, duration: .4, ease: 'none' }, .6).to(q('.d'), { x: 29, y: -168, duration: .4, ease: 'none' }, .6)
      .to(q('.l'), { strokeDashoffset: 0, duration: 3.6, ease: 'none' }, 1).to(q('.d'), { x: 288, y: -280, duration: 3.6, ease: 'none' }, 1).to(q('.l,.d'), { opacity: 0, duration: .5 }, 5.6),
    pose: .9,
  },
  /* Five tools covered, one of them in depth. */
  depth: {
    art: <>{[78, 62, 88, 46, 268].map((h, i) => <rect key={i} className="b" x={40 + i * 66} y="66" width="56" height={h} rx="10" fill={i === 4 ? INK : '#fff'} />)}</>,
    play: (tl, q) => tl.from(q('.b'), { scaleY: 0, transformOrigin: '50% 0%', duration: 1, stagger: .28, ease: io }, .3).to(q('.b'), { opacity: 0, duration: .5 }, 5),
    pose: .7,
  },
  /* Five voters between two sides. */
  voters: {
    art: <><path d="M112 98a102 102 0 0 0 0 204z" fill="#fff" /><path d="M288 98a102 102 0 0 1 0 204z" fill={INK} />{n(5).map(i => <circle key={i} className="v" cx="200" cy={88 + i * 56} r="21" fill={INK} />)}</>,
    play: (tl, q) => { const v = q('.v')
      v.forEach((c, i) => tl.to(c, { x: i % 2 ? 44 : -44, fill: i % 2 ? INK : '#fff', duration: .7, ease: io }, .4 + i * .14))
      tl.to(v[2], { x: 44, fill: INK, duration: .8, ease: io }, 2.3).to(v[4], { x: 30, duration: .5, ease: io }, 3).to(v[4], { x: -44, duration: .6, ease: io }, 3.6).to(v, { x: 0, fill: INK, duration: .8, stagger: .05, ease: io }, 5) },
    pose: .75,
  },
  /* Two people typing in one file. */
  pair: {
    art: <>{[[62, 176], [62, 236], [62, 276], [62, 206], [62, 150]].map(([x, w], i) => <rect key={i} className={`l l${i}`} x={x} y={74 + i * 54} width={w} height="26" rx="8" fill={i < 2 ? '#fff' : i === 2 ? 'none' : INK} />)}
      <rect className="l m1" x="62" y="182" width="136" height="26" rx="8" fill="#fff" /><rect className="l m2" x="206" y="182" width="132" height="26" rx="8" fill={INK} />
      <rect className="p1" x="44" y="68" width="6" height="38" rx="3" fill="#fff" /><rect className="p2" x="44" y="284" width="6" height="38" rx="3" fill={INK} /></>,
    play: (tl, q) => {
      const type = (sel: string, caret: string, w: number, y: number, at: number) => tl.set(q(caret), { x: 12, y }, at).fromTo(q(sel), { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: .8, ease: 'steps(9)' }, at).to(q(caret), { x: w + 24, duration: .8, ease: 'steps(9)' }, at)
      tl.set(q('.l'), { scaleX: 0, transformOrigin: '0 50%' }, 0)
      type('.l0', '.p1', 176, 0, .3); type('.l4', '.p2', 150, 0, .5); type('.l1', '.p1', 236, 54, 1.4); type('.l3', '.p2', 206, -54, 1.6); type('.m1', '.p1', 136, 108, 2.5)
      tl.set(q('.p2'), { x: 156, y: -108 }, 2.7).fromTo(q('.m2'), { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: .8, ease: 'steps(9)' }, 3.3).to(q('.p2'), { x: 300, duration: .8, ease: 'steps(9)' }, 3.3).to(q('.l'), { opacity: 0, duration: .5 }, 5.2)
    },
    pose: .86,
  },
  /* A page putting itself together. */
  page: {
    art: <><rect className="b" x="50" y="58" width="90" height="22" rx="8" fill={INK} /><rect className="b" x="250" y="58" width="100" height="22" rx="8" fill="#fff" /><rect className="b" x="50" y="96" width="300" height="132" rx="14" fill="#fff" /><rect className="b" x="50" y="242" width="190" height="100" rx="14" fill={INK} /><rect className="b" x="254" y="242" width="96" height="100" rx="14" fill="#fff" /></>,
    play: (tl, q) => { const from = [[-60, -80], [70, -80], [130, 0], [-120, 70], [90, 90]]; q('.b').forEach((b, i) => tl.from(b, { x: from[i][0], y: from[i][1], opacity: 0, duration: .9, ease: out }, .3 + i * .2)); tl.to(q('.b'), { opacity: 0, duration: .5 }, 5) },
    pose: .7,
  },
  /* A day goes round. At midnight whoever was in the middle is someone new. */
  midnight: {
    art: <><circle cx="200" cy="200" r="134" fill="none" stroke="#fff" strokeWidth="10" /><path d="M200 48v36" stroke={INK} strokeWidth="8" strokeLinecap="round" /><circle className="h" cx="200" cy="66" r="19" fill={INK} stroke="#fff" strokeWidth="7" />
      <rect className="a" x="146" y="146" width="108" height="108" rx="54" fill={INK} /><rect className="b" x="146" y="146" width="108" height="108" rx="20" fill="#fff" /></>,
    play: (tl, q) => { tl.set(q('.a'), { scale: 1, transformOrigin: '50% 50%' }, 0).set(q('.b'), { scale: 0, transformOrigin: '50% 50%' }, 0)
      ;['.a', '.b'].forEach((now, i) => { const next = i ? '.a' : '.b', at = i * 3.6
        tl.fromTo(q('.h'), { rotation: 0, svgOrigin: '200 200' }, { rotation: 360, svgOrigin: '200 200', duration: 3, ease: 'power1.inOut', immediateRender: false }, at).to(q(now), { scale: 0, transformOrigin: '50% 50%', duration: .3, ease: 'power2.in' }, at + 2.95).fromTo(q(next), { scale: 0 }, { scale: 1, transformOrigin: '50% 50%', duration: .5, ease: out, immediateRender: false }, at + 3.25) }) },
    pose: .25,
  },
  hello: {
    art: <><text x="200" y="228" textAnchor="middle" fontSize="92" fontWeight="600" letterSpacing="-5" fill={INK}>{'Hello'.split('').map((c, i) => <tspan key={i} className="c">{c}</tspan>)}</text><rect className="p" x="318" y="150" width="6" height="92" rx="3" fill="#fff" /></>,
    play: (tl, q) => tl.set(q('.c'), { opacity: 0 }, 0).to(q('.c'), { opacity: 1, duration: .01, stagger: .2 }, .6).fromTo(q('.p'), { x: -242 }, { x: 0, duration: 1, ease: 'steps(5)' }, .6).to(q('.p'), { opacity: 0, duration: .01, repeat: 5, yoyo: true, repeatDelay: .45 }, 2),
    pose: .45,
  },
} satisfies Record<string, Art>
export type ArtId = keyof typeof ART

/** One post as a short loop. It runs only while on screen and holds its finished picture when motion is off. */
export default function PostArt({ id }: { id: ArtId }) {
  const ref = useRef<SVGSVGElement>(null)
  const a: Art = ART[id]
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const { play, pose }: Art = ART[id], tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: .5 })
    const ctx = gsap.context(() => play(tl, sel => [...svg.querySelectorAll<SVGElement>(sel)]))
    tl.progress(1).progress(pose)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => { tl.kill(); ctx.revert() }
    tl.progress(0)
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) tl.play(); else tl.pause() }, { threshold: .15 })
    seen.observe(svg)
    return () => { seen.disconnect(); tl.kill(); ctx.revert() }
  }, [id])
  return <svg ref={ref} viewBox="0 0 400 400" aria-hidden="true">{a.art}</svg>
}
