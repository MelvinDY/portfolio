"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Bars, Cohorts, Drawn, Labour, Lasted, Life } from '../projects/data/charts'
import Guess from '../projects/data/guess'
import { Page, Panel } from '../projects/data/parts'
import { STUDIES, type Study } from '../projects/data/studies'
import s from '../projects/data/data.module.css'

/**
 * One layout, four studies. It opens with a question, then the reading runs down the right
 * while the contents stay put on the left. The first chart of a section and every line chart
 * sit on the study's own colour; the rest stay on white, so a long study keeps its calm.
 */

export interface Bar {
  label: string
  value: string
  /** Width as a percentage of the widest bar. */
  pct: number
  lead?: boolean
}

export type Block =
  | { t: 'h'; id?: string; text: string }
  | { t: 'p'; text: string }
  | { t: 'lede'; text: string }
  | { t: 'stats'; items: { figure: string; caption: string }[] }
  | { t: 'bars'; title: string; unit: string; bars: Bar[]; read?: string }
  | { t: 'line'; title: string; unit: string; pts: [number, number][]; pts2?: [number, number][]; legend?: [string, string]; xLabels: string[]; yTop?: string; yBottom?: string; baseline?: number; baselineLabel?: string; dots?: boolean; read?: string }
  | { t: 'fig'; src: string; alt: string; page?: string; caption: string }
  | { t: 'note'; text: string }
  | { t: 'flow'; items: { stage: string; tool: string; what: string }[] }
  | { t: 'list'; items: string[] }
  | { t: 'pull'; text: string }

export interface CaseStudyProps {
  kicker: string
  hookLead: string
  hookTail: string
  sub: string
  meta: ReadonlyArray<readonly [string, string]>
  contents: ReadonlyArray<readonly [string, string]>
  blocks: Block[]
  links: { label: string; href: string; primary?: boolean }[]
  nextStudy: { href: string; title: string }
}

/** Charts that have a better, hands-on version than plain bars or a picture. */
const LIVE: Partial<Record<string, () => React.JSX.Element>> = {
  '/projects/labour-market/ft-gap-convergence.png': Labour,
  'View velocity over a video’s life on Trending': Life,
  'How long a gap lasts before it closes': Lasted,
  'Customers still active at month six, by signup cohort': Cohorts,
}

const draw = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x * 100} ${100 - y * 100}`).join('')

/** x and y both run 0 to 1, y measured up. */
function Line({ b }: { b: Extract<Block, { t: 'line' }> }) {
  const foot = 100 - (b.baseline ?? 0) * 100, d = draw(b.pts)
  return (
    <Drawn title={b.title} read={<p className={s.unit}>{b.unit}</p>}>
      {b.legend && <p className={s.key}>{b.legend.map(l => <span key={l}><i />{l}</span>)}</p>}
      <div className={s.plot}>
        {b.baseline !== undefined && <i className={s.grid} style={{ top: `${foot}%` }} />}
        <svg className={s.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.between} d={`${d}L${b.pts[b.pts.length - 1][0] * 100} ${foot}L${b.pts[0][0] * 100} ${foot}Z`} />
          {b.pts2 && <path className={s.soft} d={draw(b.pts2)} />}<path className={s.strong} d={d} />
        </svg>
        {b.yTop && <span className={s.mark} style={{ top: 0 }}>{b.yTop}</span>}
        {b.yBottom && <span className={s.mark} style={{ top: '100%' }}>{b.yBottom}</span>}
        {b.baselineLabel && <span className={s.mark} style={{ top: `${foot}%` }}>{b.baselineLabel}</span>}
        {b.dots && b.pts.map(([x, y]) => <i key={x} className={s.dot} style={{ left: `${x * 100}%`, top: `${100 - y * 100}%` }} />)}
      </div>
      <p className={s.axis} aria-hidden="true">{b.xLabels.map((l, i) => <span key={l} style={{ left: `${i / (b.xLabels.length - 1) * 100}%` }}>{l}</span>)}</p>
    </Drawn>
  )
}

function Chart({ b, of, seed, colour }: { b: Extract<Block, { t: 'bars' | 'line' | 'fig' }>; of: Study; seed: number; colour: boolean }) {
  const Live = LIVE[b.t === 'fig' ? b.src : b.title]
  const note = b.t === 'fig' ? b.caption : b.read
  if (b.t === 'fig' && !Live) return <figure className={s.block}><Image className={s.screen} src={b.src} alt={b.alt} width={1992} height={1152} sizes="(max-width: 900px) 92vw, 900px" /><figcaption>{b.caption}</figcaption></figure>
  const chart = Live ? <Live /> : b.t === 'line' ? <Line b={b} /> : b.t === 'bars' ? <Drawn title={b.title} read={<p className={s.unit}>{b.unit}</p>}><Bars rows={b.bars.map(x => ({ name: x.label, size: x.pct / 100, says: x.value, strong: x.lead }))} /></Drawn> : null
  const size = Live || b.t === 'line' ? s.lined : s.low
  return <div className={s.block}>{colour || Live || b.t === 'line' ? <Panel of={of} seed={seed} className={size}>{chart}</Panel> : <div className={`${s.panel} ${s.white} ${size}`}>{chart}</div>}{note && <p>{note}</p>}</div>
}

function Blocks({ blocks, of }: { blocks: Block[]; of: Study }) {
  return <>{blocks.map((b, i) => {
    switch (b.t) {
      case 'h': return <h2 key={i} id={b.id}>{b.text}</h2>
      case 'p': return <p key={i}>{b.text}</p>
      case 'lede': return <p key={i} className={s.lede}>{b.text}</p>
      case 'stats': return <ul key={i} className={s.stats}>{b.items.map(x => <li key={x.figure}><b>{x.figure}</b>{x.caption}</li>)}</ul>
      case 'note': return <aside key={i} className={s.note}>{b.text}</aside>
      case 'flow': return <ol key={i} className={s.steps} style={{ '--n': b.items.length } as React.CSSProperties} data-many={b.items.length > 5 || undefined}><i className={s.run} aria-hidden="true" />{b.items.map(f => <li key={f.stage}><b>{f.stage}</b><span>{f.tool}</span><span>{f.what}</span></li>)}</ol>
      case 'list': return <ol key={i} className={s.points}>{b.items.map(x => <li key={x}>{x}</li>)}</ol>
      case 'pull': return <blockquote key={i} className={s.pull}>{b.text}</blockquote>
      default: {
        const from = blocks.slice(0, i).findLastIndex(x => x.t === 'h')
        return <Chart key={i} b={b} of={of} seed={i} colour={!blocks.slice(from, i).some(x => x.t === 'bars' || x.t === 'line')} />
      }
    }
  })}</>
}

/** Which section is being read. */
function useReading(ids: string[]) {
  const [now, setNow] = useState<string>()
  const key = ids.join()
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setNow(e.target.id) }), { rootMargin: '-10% 0px -75% 0px' })
    key.split(',').forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) })
    // The last section is too short to reach the top, so the end of the page counts as being in it.
    const end = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNow(key.split(',').at(-1)) })
    const foot = document.getElementById('next-study')
    if (foot) end.observe(foot)
    return () => { io.disconnect(); end.disconnect() }
  }, [key])
  return now
}

export default function CaseStudy(p: CaseStudyProps) {
  const now = useReading(p.contents.map(c => c[0]))
  const at = STUDIES.findIndex(x => STUDIES.find(y => y.href === p.nextStudy.href) === STUDIES[(STUDIES.indexOf(x) + 1) % STUDIES.length])
  const of = STUDIES[at], next = STUDIES[(at + 1) % STUDIES.length]
  return (
    <Page>
      <article className={`${s.chapter} ${s.study}`}>
        <div className={s.words}>
          <h1>{of.name}</h1>
          <p>{of.from}.</p>
          <nav className={s.contents} aria-label="In this study">{p.contents.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={now === id ? 'true' : undefined}>{label}</a>)}</nav>
          <div className={s.sources}>{p.links.map(l => <a key={l.href} className={s.out} href={l.href} target="_blank" rel="noopener noreferrer">{l.label} <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></a>)}</div>
        </div>
        <div className={s.reading}>
          <Guess of={of} finding={`${p.hookLead} ${p.hookTail}`} />
          <p className={s.sub}>{p.sub}</p>
          <dl className={s.meta}>{p.meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <Blocks blocks={p.blocks} of={of} />
          <Link id="next-study" className={s.onward} href={next.href}><span>Next study</span><b>{next.name} <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" /></b></Link>
        </div>
      </article>
    </Page>
  )
}
