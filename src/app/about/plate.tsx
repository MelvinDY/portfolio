import LiquidGradient from '../components/hero/liquid-gradient'
import type { Palette } from '../components/hero/liquid'
import s from './about.module.css'

/** One picture on liquid colour. */
export default function Plate({ palette, seed, tall, children }: { palette: Palette; seed: number; tall?: boolean; children: React.ReactNode }) {
  return (
    <div className={`${s.plate} ${tall ? s.tall : ''}`}>
      <LiquidGradient palette={palette} seed={seed} scale={1.3} />
      {children}
    </div>
  )
}
