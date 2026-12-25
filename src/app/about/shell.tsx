import Link from 'next/link'
import DungeonDot from '../components/dungeon-dot'
import LabNav from '../components/hero/lab-nav'
import { socials, timeline } from '../data/about'
import Rail from './rail'
import s from './about.module.css'

/** Paper, a name, a quiet list of pages. Everything else is the page's own. */
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${s.paper} lab-paper`}>
      <div className={s.phoneNav}><LabNav tone="light" /></div>
      <header className={s.top}>
        <span><Link href="/">Melvin Yogiana</Link><DungeonDot /></span>
        <span>Pricing Analyst</span>
      </header>
      <Rail />
      <main className={s.main}>{children}</main>
    </div>
  )
}

export function Contact() {
  return (
    <p>
      Say hello by {socials.filter(x => x.label === 'Email').map(x => <a key={x.label} href={x.href}>email</a>)}, or find me
      on <a href={socials[1].href} target="_blank" rel="noopener noreferrer">LinkedIn</a> and <a href={socials[0].href} target="_blank" rel="noopener noreferrer">GitHub</a>.
      The full history is in my <Link href="/resume">resume</Link>.
    </p>
  )
}

export function Years() {
  return (
    <ol className={s.years}>
      {timeline.map(t => <li key={t.id}><span data-now={t.when === 'Now' || undefined}>{t.when}</span><div><b>{t.what}</b><span>{t.as}</span></div></li>)}
    </ol>
  )
}
