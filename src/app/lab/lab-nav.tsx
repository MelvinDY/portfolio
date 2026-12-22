"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import DungeonDot from '../components/dungeon-dot'

/* Same destinations, order and labels as LightHeader. */
export const NAV = [
  { href: '/projects/data', label: 'Data' },
  { href: '/projects/software', label: 'Software' },
  { href: '/projects/all', label: 'All Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
  { href: '/resume', label: 'Resume' },
]

export default function LabNav({ tone }: { tone: 'light' | 'dark' }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="lab-nav" data-tone={tone} data-open={open || undefined}>
      <div className="lab-nav-row">
        <span className="lab-brand">
          <Link href="/">Melvin Yogiana</Link>
          {/* The full stop is still the door to the dungeon. */}
          <DungeonDot />
        </span>
        <nav className="lab-links" aria-label="Main">
          {NAV.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}
        </nav>
        <button
          type="button"
          className="lab-burger"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(o => !o)}
        >
          {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
        </button>
      </div>
      {open && (
        <nav className="lab-sheet" aria-label="Main">
          {NAV.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}
        </nav>
      )}
    </header>
  )
}
