import { Inter } from 'next/font/google'
import SwitcherHero from './switcher-hero'
import './lab.css'

/* The optical-size axis makes Inter read like a display face at large sizes. */
const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

/** The home page's opening screen. */
export default function HomeHero() {
  return (
    <div className={`lab ${display.variable}`}>
      <SwitcherHero loader />
    </div>
  )
}
