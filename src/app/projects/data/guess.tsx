"use client"

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import LiquidGradient from '../../components/hero/liquid-gradient'
import { Piece } from '../../components/work-art'
import type { Study } from './studies'
import s from './data.module.css'

const PIECE = { 'labour-market': 'labour', youtube: 'youtube', grocery: 'grocery', saas: 'saas' } as const

/** From your guess to the real number, leaving a mark where you were. */
function Settle({ of: x, mine, done }: { of: Study; mine: number; done: () => void }) {
  const track = useRef<HTMLDivElement>(null), number = useRef<HTMLSpanElement>(null), finish = useRef(done)
  useEffect(() => { finish.current = done })
  useEffect(() => {
    const o = { v: mine }
    const paint = () => { track.current?.style.setProperty('--at', `${o.v / x.top}`); if (number.current) number.current.textContent = `${Math.round(o.v)}` }
    const tl = gsap.timeline({ onComplete: () => finish.current() })
    tl.to(o, { v: x.answer, duration: mine === x.answer ? .1 : 1.1, ease: 'power3.inOut', onUpdate: paint }).to({}, { duration: .9 })
    return () => { tl.kill() }
  }, [x, mine])
  return (
    <>
      <p className={s.mine} aria-hidden="true"><span ref={number}>{mine}</span><small>{x.unit}</small></p>
      <div ref={track} className={s.settle} style={{ '--at': mine / x.top, '--was': mine / x.top } as React.CSSProperties} aria-hidden="true"><i /><em /></div>
    </>
  )
}

/** The study opens by asking. Your guess settles on the real number, then the animation acts it out. */
export default function Guess({ of: x, finding }: { of: Study; finding: string }) {
  const [mine, setMine] = useState(x.top / 2)
  const [step, setStep] = useState<'ask' | 'settle' | 'show'>('ask')
  const verdict = useRef<HTMLDivElement>(null)
  const off = Math.abs(mine - x.answer)
  useEffect(() => { if (step === 'show') verdict.current?.focus({ preventScroll: true }) }, [step])
  return (
    <>
      <div className={`${s.panel} ${s.tall} ${s.opening}`}>
        <LiquidGradient palette={x.on} seed={x.seed} scale={1.3} />
        {step === 'show' ? <Piece id={PIECE[x.id]} className={s.show} /> : (
          <div className={s.ask}>
            <h2 id="question">{x.ask}</h2>
            {step === 'settle' ? <Settle of={x} mine={mine} done={() => setStep('show')} /> : <>
              <p className={s.mine} aria-hidden="true"><span>{mine}</span><small>{x.unit}</small></p>
              <input className={s.slider} type="range" min={0} max={x.top} value={mine} aria-labelledby="question" aria-valuetext={`${mine} ${x.unit}`} style={{ '--at': mine / x.top } as React.CSSProperties} onChange={e => setMine(+e.target.value)} />
            </>}
            <button type="button" className={s.pill} aria-disabled={step === 'settle' || undefined} onClick={() => { if (step === 'ask') setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'show' : 'settle') }}>Show the answer</button>
          </div>
        )}
      </div>
      {step === 'show' && <div ref={verdict} tabIndex={-1} className={s.verdict}><b>You said {mine}. It is {x.answer}{off === 0 ? ', spot on.' : off <= 5 ? ', so close.' : '.'}</b><span>{finding}</span></div>}
    </>
  )
}
