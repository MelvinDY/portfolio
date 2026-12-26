"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NAV } from './hero/lab-nav'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

/** The hero's own menu, brought back once the hero has scrolled away. */
export default function HomeBar({ always = false }: { always?: boolean }) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(always)
  useEffect(() => {
    const hero = document.getElementById('top')
    if (always || !hero) return
    const io = new IntersectionObserver(([e]) => { setShown(!e.isIntersecting); if (e.isIntersecting) setOpen(false) }, { rootMargin: '-64px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [always])
  return (
    <header className={`lab ${display.variable} lab-nav lab-bar`} data-tone="light" data-open={open || undefined} data-shown={shown || undefined}>
      <div className="lab-nav-row">
        <span className="lab-brand"><Link href="/">Melvin Yogiana<i>.</i></Link></span>
        <nav className="lab-links" aria-label="Main">{NAV.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}</nav>
        <button type="button" className="lab-burger" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
          {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>
      {open && <nav className="lab-sheet" aria-label="Main">{NAV.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}</nav>}
    </header>
  )
}
