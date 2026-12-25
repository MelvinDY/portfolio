"use client"

import Link from 'next/link'
import { NAV } from '../components/hero/lab-nav'
import s from './about.module.css'

/** A client file because NAV lives in one, and a server component cannot read plain values out of it. */
export default function Rail() {
  return (
    <nav className={s.rail} aria-label="Main">
      {NAV.map(n => <Link key={n.href} href={n.href} aria-current={n.href === '/about' ? 'page' : undefined}>{n.label}</Link>)}
    </nav>
  )
}
