"use client"

import Image from 'next/image'
import s from './figure.module.css'

const PARTS = { me: ['me'], unsw: ['unsw'], data: ['bar1', 'bar2', 'bar3', 'donut'], laptop: ['laptop', 'cursor'], cats: ['cats'] }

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

/** Plays a figure's turn, unless it is mid-turn or the reader asked for less motion. */
export const act = (figure: Element) => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && figure.querySelectorAll<HTMLElement>('[data-part]').forEach(part => {
  if (part.getAnimations().length) return
  const [frames, timing] = ACTS[part.dataset.part!]
  part.animate(frames, { easing: 'ease-in-out', ...timing })
})

/** One of the 3D set. Decorative: the words beside it say the same thing. Size it by height. */
export default function Figure({ of, className = '' }: { of: keyof typeof PARTS; className?: string }) {
  return (
    <span className={`${s.fig} ${className}`} style={{ aspectRatio: RATIO[of] }} aria-hidden="true">
      {PARTS[of].map(p => <Image key={p} data-part={p} src={`/intro/${p}.webp`} alt="" fill unoptimized />)}
    </span>
  )
}
