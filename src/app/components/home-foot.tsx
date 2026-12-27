import { Inter } from 'next/font/google'
import Link from 'next/link'
import s from './home-foot.module.css'
import './hero/lab.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

const LINKS = [['/projects/data', 'Data projects'], ['/projects/software', 'Software projects'], ['/blog', 'Blog'], ['/about', 'About'], ['/resume', 'Resume'], ['/stats', 'Site stats'], ['/privacy', 'Privacy']]

/** The end of the home page. Email, GitHub and LinkedIn sit in the contact section right above. */
export default function HomeFoot() {
  return (
    <footer className={`lab ${display.variable} ${s.foot}`}>
      <div>
        <p>© 2026 Melvin Darial Yogiana</p>
        <nav aria-label="Footer">{LINKS.map(([href, name]) => <Link key={href} href={href}>{name}</Link>)}</nav>
      </div>
    </footer>
  )
}
