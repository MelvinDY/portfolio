import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { notFound } from 'next/navigation'
import LabChrome from './lab-chrome'
import '../components/hero/lab.css'

/* Hero explorations. Not linked from the site, not indexed, and a 404 on the
   production deployment. Local and Vercel preview builds can see them. */

/* The optical-size axis is what makes Inter read like a display face at 80px
   instead of enlarged body text. On Apple hardware the stack in components/hero/lab.css
   resolves to the real San Francisco first; SF cannot be served as a webfont. */
const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

export const metadata: Metadata = {
  title: 'Hero lab',
  robots: { index: false, follow: false },
}

export default function LabLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return (
    <div className={`lab ${display.variable}`}>
      {children}
      <LabChrome />
    </div>
  )
}
