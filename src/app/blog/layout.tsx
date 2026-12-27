import { Inter } from 'next/font/google'
import '../components/hero/lab.css'
import './grow.css'

/* The optical-size axis makes Inter read like a display face at large sizes. */
const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className={`lab ${display.variable}`}>{children}</div>
}
