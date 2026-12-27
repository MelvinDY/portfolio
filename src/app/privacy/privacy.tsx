"use client"

import Link from 'next/link'
import type { Palette } from '../components/hero/liquid'
import { LAST_UPDATED, links, processors, storedFields } from '../data/privacy'
import { Page, Picture, useReading } from '../blog/parts'
import s from '../blog/blog.module.css'
import type { Item } from './page'

const ON: Palette = ['#9FB4C7', '#C2D1DE', '#E3EBF1', '#8BA3BA', '#F7FAFC']
const id = (q: string) => q.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, '-')

/** The same page as a post: questions stay on the left, answers go past on the right. */
export default function Privacy({ items }: { items: Item[] }) {
  const now = useReading(items.map(i => id(i.q)))
  return (
    <Page current="/privacy">
      <div className={s.words}>
        <b>Privacy</b>
        <p>Last updated {LAST_UPDATED}</p>
        <nav className={s.contents} aria-label="Questions">{items.map(i => <a key={i.q} href={`#${id(i.q)}`} aria-current={now === id(i.q) ? 'true' : undefined}>{i.q}</a>)}</nav>
      </div>
      <article className={s.reading}>
        <Picture look={{ art: 'midnight', on: ON, seed: 3.8, line: '' }} className={s.lead} />
        <h1>The questions, and the actual answers.</h1>
        <div className={s.body}>
          {items.map(i => [
            <h2 key={i.q} id={id(i.q)}>{i.q}</h2>,
            ...i.a.map(p => <p key={p}>{p}</p>),
            i.fields && <dl key="fields" className={s.white}>{storedFields.map(f => <div key={f.field}><dt><code>{f.field}</code></dt><dd>{f.note}</dd></div>)}</dl>,
            i.processors && <dl key="who" className={s.white}>{processors.map(p => <div key={p.name}><dt>{p.name}</dt><dd>{p.role}</dd><dd>{p.data}</dd></div>)}</dl>,
          ])}
        </div>
        <p id="the-end" className={s.after}>{links.map(l => <Link key={l.href} href={l.href}>{l.label}</Link>)}</p>
      </article>
    </Page>
  )
}
