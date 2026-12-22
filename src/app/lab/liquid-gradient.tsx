"use client"

import { useEffect, useRef } from 'react'
import { pour, type Palette } from './liquid'

/** Fills its positioned parent. Changing `palette` flows to the new colours. */
export default function LiquidGradient({ palette, seed = 0, scale = 1.5 }: { palette: Palette; seed?: number; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const handle = useRef<ReturnType<typeof pour>>(null)
  const first = useRef(palette)

  useEffect(() => {
    if (!ref.current) return
    handle.current = pour(ref.current, first.current, seed, scale)
    return () => { handle.current?.dispose(); handle.current = null }
  }, [seed, scale])

  useEffect(() => { handle.current?.recolour(palette) }, [palette])

  return (
    <div className="lab-liquid" aria-hidden="true" style={{ background: `linear-gradient(135deg, ${palette.slice(0, 4).join(', ')})` }}>
      <canvas ref={ref} />
    </div>
  )
}
