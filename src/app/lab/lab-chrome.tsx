"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const VERSIONS = [
  { href: '/lab/frame', label: 'Frame' },
  { href: '/lab/gallery', label: 'Gallery' },
  { href: '/lab/switcher', label: 'Switcher' },
  { href: '/lab/name', label: 'Name' },
]

/** Review-only switcher. Goes away with the versions that lose. */
export default function LabChrome() {
  const pathname = usePathname()
  return (
    <nav className="lab-switch" aria-label="Hero versions">
      {VERSIONS.map(v => (
        <Link key={v.href} href={v.href} aria-current={pathname === v.href ? 'page' : undefined}>
          {v.label}
        </Link>
      ))}
    </nav>
  )
}
