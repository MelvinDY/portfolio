"use client"

import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Page } from '../blog/parts'
import blog from '../blog/blog.module.css'
import LiquidGradient from '../components/hero/liquid-gradient'
import type { Palette } from '../components/hero/liquid'
import { fmt } from './format'
import { busiest, hourName, span, top, useStats, type Stats } from './data'
import { Columns, Note, Query, Ranges, Rows, Visits, Wait } from './parts'
import parts from './parts.module.css'
import s from './widgets.module.css'

const ORANGE: Palette = ['#FF8A4C', '#FFB26B', '#F2622E', '#FFD0A0', '#FF9A8A'], PINK: Palette = ['#F7A9C0', '#FBC7D4', '#F08FAE', '#FFE3E8', '#F9B79F'], GREEN: Palette = ['#A8DF8E', '#CDEFA9', '#86CFA0', '#EAF9D2', '#9ADBC2'], YELLOW: Palette = ['#FFD04F', '#FFE28A', '#FFBE3D', '#FFF1BF', '#FFC56E'], NIGHT: Palette = ['#4353C9', '#6B78E8', '#2F3BA0', '#8F9BFF', '#5B4FD0'], SKY: Palette = ['#A6CFFF', '#CFE4FF', '#8AB8F5', '#EEF6FF', '#BFC4FF']

/** One fact on a tile. Pressing it opens everything behind the fact. */
function Tile({ on, seed, tall, light, say, more, children }: { on: Palette; seed: number; tall: number; light?: boolean; say: string; more: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className={s.tile} style={{ '--tall': `${tall}px` } as CSSProperties} data-light={light || undefined} onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        <LiquidGradient palette={on} seed={seed} scale={1.3} />
        <span className={s.art}>{children}</span>
        <span className={s.say}>{say}</span>
      </button>
      <dialog ref={ref} className={parts.sheet} aria-label={say} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}><div><button type="button" className={parts.close} onClick={() => ref.current?.close()}>Close</button><section><h2 className={s.h}>{say}</h2></section>{more}</div></dialog>
    </>
  )
}
const Big = ({ children }: { children: ReactNode }) => <strong className={s.big}>{children}</strong>

/** Twenty-four spokes, midnight at the top, longer where the site is busier. */
function Clock({ hours }: { hours: number[] }) {
  const max = Math.max(1, ...hours), hot = busiest(hours)
  return <svg viewBox="-110 -110 220 220" className={s.clock} aria-hidden="true">{hours.map((n, h) => <line key={h} x1="0" x2="0" y1="-38" y2={-42 - (n / max) * 62} transform={`rotate(${h * 15})`} strokeWidth="9" strokeLinecap="round" opacity={h === hot ? 1 : .42} />)}</svg>
}
function Tiles({ d }: { d: Stats }) {
  const page = top(d.pages), place = top(d.countries), site = top(d.sites), device = top(d.devices), h = busiest(d.hours), max = Math.max(1, ...d.days.map(x => x.n))
  const pct = Math.round((device.n / d.devices.of) * 100), cells = 100, full = Math.round((page.n / d.pages.of) * cells)
  return (
    <div className={s.wall}>
      <div>
        <Tile on={ORANGE} seed={1.2} tall={400} say={`${fmt(d.views)} page views in ${span(d.range)}`} more={<><Columns rows={d.days} /><Query stats={d} ids={['series', 'totals']} /></>}>
          <Big>{fmt(d.views)}</Big><span className={s.bars}>{d.days.map((x, i) => <i key={i} style={{ height: `${Math.max(2, (x.n / max) * 100)}%` }} />)}</span>
        </Tile>
        <Tile on={NIGHT} seed={3.1} tall={330} light say={`Busiest around ${hourName(h)} in Sydney`} more={<><Columns rows={d.hours.map((n, i) => ({ name: `around ${hourName(i)}`, short: hourName(i), n }))} best={h} /><Query stats={d} ids={['heatmap']} /></>}><Clock hours={d.hours} /></Tile>
        <Tile on={SKY} seed={4.4} tall={210} say={`${pct}% on a ${device.name.toLowerCase()}`} more={<><Rows cut={d.devices} /><Query stats={d} ids={['devices']} /></>}><Big>{pct}%</Big><span className={s.split}><i style={{ width: `${pct}%` }} /></span></Tile>
      </div>
      <div>
        <Tile on={GREEN} seed={5.2} tall={250} say={`Countries reached. Most often ${place.name.replace(/^United/, 'the United')}`} more={<><Rows cut={d.countries} /><Query stats={d} ids={d.countries.sql} /></>}><Big>{d.places}</Big></Tile>
        <Tile on={PINK} seed={2.3} tall={450} say={`${fmt(page.n)} of ${fmt(d.pages.of)} views were for ${page.name === 'Home' ? 'the home page' : page.name}`} more={<><Rows cut={d.pages} /><Query stats={d} ids={['pages']} /></>}><Big>{fmt(page.n)}</Big><span className={s.cells}>{Array.from({ length: cells }, (_, i) => <i key={i} data-on={i < full || undefined} />)}</span></Tile>
        <Tile on={YELLOW} seed={6.1} tall={240} say={site.name === 'No link recorded' ? 'Visitors with no link recorded' : `Visitors sent by ${site.name}`} more={<><Rows cut={d.sites} /><Query stats={d} ids={['referrers']} /></>}><Big>{fmt(site.n)}</Big></Tile>
      </div>
    </div>
  )
}
export default function Widgets() {
  const { range, setRange, stats, failed, waiting } = useStats()
  return (
    <Page current="/stats">
      <div className={blog.words}>
        <h1>Site stats</h1>
        <p>{stats ? `${fmt(stats.visitors)} visitors in ${span(stats.range)}. ` : ''}Press a tile for the full picture.</p>
        <Ranges range={range} set={setRange} />
      </div>
      <div className={s.main} data-waiting={waiting && !!stats || undefined}>
        {failed || !stats ? <Wait failed={failed} /> : stats.views ? <Tiles d={stats} /> : <p>Nobody has visited in {span(stats.range)} yet.</p>}
        <Visits />
        <Note />
      </div>
    </Page>
  )
}
