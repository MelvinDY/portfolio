"use client"

import { useEffect, useId, useRef, useState } from 'react'
import { MEN, WOMEN } from '../../data/full-time-rates'
import { AISLES, COHORTS, LASTED, LIFE, SIGNALS, TIERS, type StudyId } from './studies'
import s from './data.module.css'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Draws itself the first time it is properly on screen. Without scripts, or with less motion asked for, it is simply there. */
export function Drawn({ title, read, children }: { title: string; read?: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || still()) return
    el.dataset.draw = 'wait'
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.draw = 'go'; io.disconnect() } }, { threshold: .35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <figure ref={ref} className={s.chart}><figcaption className={s.head}><b>{title}</b>{read}</figcaption>{children}</figure>
}

/** A slider laid over the plot: point, drag or use the arrow keys. */
function Scrub({ max, at, set, label, say }: { max: number; at: number; set: (n: number) => void; label: string; say: string }) {
  return <input className={s.scrub} type="range" min={0} max={max} step={1} value={at} aria-label={label} aria-valuetext={say} onChange={e => set(+e.target.value)}
    onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); set(Math.max(0, Math.min(max, Math.round((e.clientX - r.left) / r.width * max)))) }} />
}

/* Full-time work, 1978 to 2026 */
const LO = 48, HI = 98, TURN = 39, X = (i: number) => i / (MEN.length - 1) * 100, Y = (v: number) => (HI - v) / (HI - LO) * 100
const line = (r: number[]) => r.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(v).toFixed(2)}`).join('')
export function Labour() {
  const [i, set] = useState(TURN)
  const year = 1978 + i, gap = (MEN[i] - WOMEN[i]).toFixed(1)
  return (
    <Drawn title="Workers in full-time jobs" read={<p className={s.read}><b>{year}</b><span>Men {MEN[i].toFixed(1)}%</span><span>Women {WOMEN[i].toFixed(1)}%</span><span>{gap} points apart</span></p>}>
      <div className={s.plot}>
        <svg className={s.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.between} d={`${line(MEN)}${[...WOMEN].map((v, k) => [v, k]).reverse().map(([v, k]) => `L${X(k).toFixed(2)} ${Y(v).toFixed(2)}`).join('')}Z`} />
          <path className={s.soft} d={line(MEN)} /><path className={s.strong} d={line(WOMEN)} />
        </svg>
        <span className={s.tag} style={{ top: `${Y(MEN[8])}%`, left: `${X(8)}%` }}>Men</span>
        <span className={s.tag} style={{ top: `${Y(WOMEN[8])}%`, left: `${X(8)}%` }}>Women</span>
        <i className={s.rule} style={{ left: `${X(i)}%`, top: `${Y(MEN[i])}%`, height: `${Y(WOMEN[i]) - Y(MEN[i])}%` }} />
        <i className={`${s.dot} ${s.dotSoft}`} style={{ left: `${X(i)}%`, top: `${Y(MEN[i])}%` }} /><i className={s.dot} style={{ left: `${X(i)}%`, top: `${Y(WOMEN[i])}%` }} />
        <Scrub max={MEN.length - 1} at={i} set={set} label="Year" say={`${year}: men ${MEN[i]}%, women ${WOMEN[i]}%, ${gap} points apart`} />
      </div>
      <p className={s.axis} aria-hidden="true"><span style={{ left: 0 }}>1978</span><span style={{ left: `${X(TURN)}%` }}>2017</span><span style={{ left: '100%' }}>2026</span></p>
    </Drawn>
  )
}

/* A video's life on the board */
const LX = (h: number) => h / 48 * 100, LY = (v: number) => 100 - v * 92
/* Smoothed through the nine measured points without ever rising past one, so the peak drawn is the peak measured. */
const PTS = LIFE.map(([h, v]) => [LX(h), LY(v)])
const lean = PTS.map((_, i) => {
  if (!i || i === PTS.length - 1) return 0
  const a = (PTS[i][1] - PTS[i - 1][1]) / (PTS[i][0] - PTS[i - 1][0]), b = (PTS[i + 1][1] - PTS[i][1]) / (PTS[i + 1][0] - PTS[i][0])
  return a * b <= 0 ? 0 : 2 * a * b / (a + b)
})
const curve = PTS.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`
  const [px, py] = PTS[i - 1], d = (x - px) / 3
  return `C${px + d} ${py + lean[i - 1] * d} ${x - d} ${y - lean[i] * d} ${x} ${y}`
}).join('')
export function Life() {
  const [i, set] = useState(2)
  const cut = useId()
  const [h, v] = LIFE[i], hour = Math.round(h), pace = v === 1 ? 'As fast as it gets' : `${Math.round(v * 100)}% of its top speed`
  return (
    <Drawn title="How fast a trending video gains views" read={<p className={s.read}><b>Hour {hour}</b><span>{pace}</span></p>}>
      <div className={s.plot}>
        <svg className={s.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <clipPath id={cut}><rect width={LX(38)} height="100" /></clipPath>
          <path className={s.between} d={`${curve}L100 100L0 100Z`} />
          <path className={s.soft} d={curve} /><path className={s.strong} d={curve} clipPath={`url(#${cut})`} />
        </svg>
        <i className={s.rule} style={{ left: `${LX(38)}%`, top: '34%', height: '66%' }} /><span className={s.tag} style={{ left: `${LX(38)}%`, top: '34%' }}>38 hours</span>
        <i className={s.dot} style={{ left: `${LX(h)}%`, top: `${LY(v)}%` }} />
        <Scrub max={LIFE.length - 1} at={i} set={set} label="Hours since posting" say={`Hour ${hour}: ${pace}`} />
      </div>
      <p className={s.axis} aria-hidden="true"><span style={{ left: 0 }}>Posted</span><span style={{ left: '50%' }}>24 hours</span><span style={{ left: '100%' }}>48</span></p>
    </Drawn>
  )
}

export function Bars({ rows }: { rows: { name: string; size: number; says: string; strong?: boolean }[] }) {
  return <ul className={s.bars}>{rows.map((r, i) => <li key={r.name} data-strong={r.strong || undefined}><span>{r.name}</span><i aria-hidden="true"><em style={{ scale: `${Math.max(.006, r.size)} 1`, '--i': i } as React.CSSProperties} /></i><b>{r.says}</b></li>)}</ul>
}

function Aisles() {
  const [gap, setGap] = useState(false)
  return (
    <Drawn title={gap ? 'Average price difference' : 'Products with exactly the same price'} read={
      <span className={s.toggle}><button type="button" aria-pressed={!gap} onClick={() => setGap(false)}>Same price</button><button type="button" aria-pressed={gap} onClick={() => setGap(true)}>Price gap</button></span>}>
      <Bars rows={AISLES.map(([name, same, apart]) => ({ name, size: gap ? apart / 8.62 : same / 62.5, says: gap ? `$${apart.toFixed(2)}` : `${same}%`, strong: name === 'Pantry' || name === 'Household' }))} />
    </Drawn>
  )
}

const DOTS = (from: number, to: number) => [...Array(100).keys()].slice(from, to).map(n => `M${5 + n % 10 * 10} ${95 - Math.floor(n / 10) * 10}h.01`).join('')
export function Cohorts() {
  return (
    <Drawn title="Still a customer at month six, by the month they joined in 2024">
      <ul className={s.cohorts}>{COHORTS.map(([month, kept, promo]) => (
        <li key={month} data-strong={promo || undefined}>
          <svg viewBox="0 0 100 100" aria-hidden="true"><path className={s.gone} d={DOTS(kept, 100)} /><path className={s.kept} d={DOTS(0, kept)} /></svg>
          <span>{month}{promo && ', discount'}</span><b>{kept}%</b>
        </li>
      ))}</ul>
    </Drawn>
  )
}

export function Lasted() {
  const all = LASTED.reduce((n, x) => n + x[1], 0), top = 28839
  return (
    <Drawn title="How many days a price gap lasts">
      <ul className={s.columns}>{LASTED.map(([days, n], i) => (
        <li key={days} data-strong={n === top || undefined}><b>{Math.round(n / all * 100)}%</b><i aria-hidden="true"><em style={{ scale: `1 ${n / top}`, '--i': i } as React.CSSProperties} /></i><span>{days}<span className="sr-only"> days</span></span></li>
      ))}</ul>
    </Drawn>
  )
}

/** The main chart for each study. */
export function Lead({ id }: { id: StudyId }) {
  return id === 'labour-market' ? <Labour /> : id === 'youtube' ? <Life /> : id === 'grocery' ? <Aisles /> : <Cohorts />
}

/** A second chart that explains the first. Labour Market shows its real report instead. */
export function Second({ id }: { id: Exclude<StudyId, 'labour-market'> }) {
  if (id === 'grocery') return <Lasted />
  if (id === 'youtube') return <Drawn title="What predicts how long a video lasts"><Bars rows={SIGNALS.map(([name, n], i) => ({ name, size: n / .31, says: n.toFixed(2), strong: !i || name === 'Subscriber count' }))} /></Drawn>
  return <Drawn title="Revenue kept from the same customers a year later"><Bars rows={TIERS.map(([name, n]) => ({ name, size: n / 103, says: `${n}%`, strong: name === 'Basic' }))} /></Drawn>
}
