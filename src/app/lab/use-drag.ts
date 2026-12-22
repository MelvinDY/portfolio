import { useRef, type PointerEvent } from 'react'

/** Drag an element by moving its `translate`. No state, so nothing re-renders. */
export function useDrag<T extends HTMLElement>(minY = -Infinity) {
  const target = useRef<T>(null)
  const at = useRef({ x: 0, y: 0 })
  const from = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const end = () => { from.current = null }
  return {
    target,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.pointerType !== 'mouse' || (e.target as Element).closest('button, a')) return
        e.currentTarget.setPointerCapture(e.pointerId)
        from.current = { px: e.clientX, py: e.clientY, ...at.current }
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const f = from.current
        if (!f || !target.current) return
        at.current = { x: f.x + e.clientX - f.px, y: Math.max(minY, f.y + e.clientY - f.py) }
        target.current.style.translate = `${at.current.x}px ${at.current.y}px`
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  }
}
