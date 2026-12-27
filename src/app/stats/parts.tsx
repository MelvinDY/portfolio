"use client"

import { useEffect, useRef, useState } from 'react'
import { highlight } from './highlight'
import { ago, countryName, fmt, type SqlMeta } from './format'
import { RANGES, pageName, top, type Cut, type Range, type Stats } from './data'
import s from './parts.module.css'

export const Ranges = ({ range, set }: { range: Range; set: (r: Range) => void }) => (
  <div className={s.ranges} role="group" aria-label="How far back">{RANGES.map(([id, name]) => <button key={id} type="button" aria-pressed={range === id} onClick={() => set(id)}>{name}</button>)}</div>
)

/** The statement that really ran, one press away from the numbers it made. */
export function Query({ stats, ids }: { stats: Stats; ids: string[] }) {
  const ref = useRef<HTMLDialogElement>(null)
  const list = ids.map(i => stats.sql.get(i)).filter((q): q is SqlMeta => !!q)
  if (!list.length) return null
  return (
    <>
      <button type="button" className={s.link} onClick={() => ref.current?.showModal()}>See the query</button>
      <dialog ref={ref} className={s.sheet} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div>
          <button type="button" className={s.close} onClick={() => ref.current?.close()}>Close</button>
          {list.map(q => (
            <section key={q.id}>
              <h2>{q.title}</h2>
              {q.note && <p>{q.note}</p>}
              <pre>{q.text.split('\n').map((l, i) => <code key={i}>{highlight(l, String(i))}{'\n'}</code>)}</pre>
              <p>Took {Math.round(q.ms ?? 0)} ms and returned {q.rowCount} {q.rowCount === 1 ? 'row' : 'rows'}.</p>
            </section>
          ))}
        </div>
      </dialog>
    </>
  )
}

/** One bar for each day or hour. */
export function Columns({ rows, best }: { rows: { name: string; short: string; n: number }[]; best?: number }) {
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(1, ...rows.map(r => r.n)), peak = best ?? rows.findIndex(r => r.n === max), on = at ?? peak, mid = Math.floor(rows.length / 2)
  return (
    <figure className={s.columns} onPointerLeave={() => setAt(null)}>
      <figcaption>{rows[on] && <><b>{fmt(rows[on].n)}</b> {rows[on].n === 1 ? 'view' : 'views'}, {rows[on].name}</>}</figcaption>
      <div>{rows.map((r, i) => <i key={i} data-on={i === on || undefined} onPointerEnter={() => setAt(i)}><span style={{ height: `${(r.n / max) * 100}%` }} /></i>)}</div>
      <p aria-hidden="true"><span>{rows[0]?.short}</span><span>{rows[mid]?.short}</span><span>{rows.at(-1)?.short}</span></p>
      <table className="sr-only"><tbody>{rows.map((r, i) => <tr key={i}><th>{r.name}</th><td>{r.n}</td></tr>)}</tbody></table>
    </figure>
  )
}
export function Rows({ cut }: { cut: Cut }) {
  const max = Math.max(1, ...cut.rows.map(r => r.n))
  return <dl className={s.rows}>{cut.rows.map((r, i) => <div key={r.name + i}><dt>{r.name}</dt><dd><i style={{ width: `${(r.n / max) * 100}%` }} data-on={r === top(cut) || undefined} /><span>{fmt(r.n)}</span></dd></div>)}</dl>
}

type Visit = { at: string; age: number; path: string; country: string | null; device: string | null; browser: string | null; you: boolean }
/** Asks again every ten seconds, only while it is on screen and only for ten minutes. */
export function useVisits() {
  const ref = useRef<HTMLDivElement>(null)
  const [visits, setVisits] = useState<Visit[]>()
  const [live, setLive] = useState(0)
  useEffect(() => {
    let seen = false, asked = 0, last = 0
    const ask = () => {
      if (!seen || document.hidden || asked >= 60 || Date.now() - last < 9000) return
      asked++; last = Date.now()
      fetch('/api/stats/live').then(r => r.json()).then(d => { if (Array.isArray(d.feed)) { setVisits(d.feed); setLive(d.live ?? 0) } }).catch(() => {})
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask() }), t = setInterval(ask, 10000)
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); clearInterval(t) }
  }, [])
  return { ref, visits, live }
}
export function Visits({ show = 6 }: { show?: number }) {
  const { ref, visits, live } = useVisits()
  const [all, setAll] = useState(false)
  return (
    <div ref={ref} className={s.visits}>
      <h2>{live > 0 ? `${live} ${live === 1 ? 'person is' : 'people are'} here right now` : 'Latest visits'}</h2>
      {visits && !visits.length && <p>Nobody in the last 24 hours. You may be next.</p>}
      <ol>{visits?.slice(0, all ? undefined : show).map((v, i) => <li key={`${v.at}${v.path}${i}`} data-you={v.you || undefined}><b>{pageName(v.path)}</b><span>{[v.country && countryName(v.country), v.browser].filter(Boolean).join(', ')}{v.you && ', this is you'}</span><span>{v.age < 60 ? 'now' : `${ago(v.age)} ago`}</span></li>)}</ol>
      {visits && visits.length > show && <button type="button" className={s.link} onClick={() => setAll(a => !a)}>{all ? 'Show fewer' : `Show all ${visits.length}`}</button>}
    </div>
  )
}
export const Note = () => <p className={s.note}>I count visits myself, without cookies. Everyone gets a new number at midnight in Sydney, so somebody who comes back tomorrow counts as a new visitor. All times are Sydney time.</p>
export const Wait = ({ failed }: { failed: boolean }) => <p className={s.wait} role="status">{failed ? 'The numbers can’t be reached right now. Please try again in a minute.' : 'Counting the visits'}</p>
