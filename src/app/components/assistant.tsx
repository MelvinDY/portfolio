"use client"

import dynamic from 'next/dynamic'
import { ArrowUp, CornerDownRight, RotateCcw, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import LiquidGradient from './hero/liquid-gradient'
import type { Palette } from './hero/liquid'
import './hero/lab.css'
import './assistant-dock.css'
import s from './assistant.module.css'

const Answer = dynamic(() => import('./chat-answer'), { ssr: false })

const NAME = 'Melvinsights'
const ASKS = ['What does Melvin do now?', 'What projects has he worked on?', 'What awards has he won?', 'Can I email him?']
const ORB: Palette = ['#FF6A3D', '#FF5C93', '#FFB45C', '#7C6BFF', '#6FC3FF']
type Turn = { q: string; a: string; bad?: boolean }

/** The conversation. The last few turns go along with each question, so follow-ups make sense. */
function useAsk() {
  const [talk, setTalk] = useState<Turn[]>([])
  const [left, setLeft] = useState<number>()
  const round = useRef(0) // goes up on "start over", so a late answer has nowhere to land
  const busy = talk.length > 0 && !talk[talk.length - 1].a
  const ask = async (text: string) => {
    const q = text.trim(), mine = round.current
    if (!q || busy || left === 0) return
    const history = talk.filter(t => t.a && !t.bad).slice(-4).map(t => ({ q: t.q, a: t.a.slice(0, 4000) }))
    const reply = (a: string, bad?: boolean) => { if (mine === round.current) setTalk(v => v.map((t, i) => i === v.length - 1 ? { q, a, bad } : t)) }
    setTalk(v => [...v, { q, a: '' }])
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history }) })
      const data = await res.json()
      if (res.status === 429) { setLeft(0); reply(data.message, true) }
      else if (!res.ok || !data.message) throw new Error(`chat ${res.status}`)
      else { reply(data.message); if (typeof data.remaining === 'number') setLeft(data.remaining) }
    } catch { reply('That didn’t go through. Please try again.', true) }
  }
  return { talk, busy, left, ask, clear: () => { round.current++; setTalk([]) } }
}

/** The assistant: a button, and a panel down the right side that the page moves over for. */
export default function Assistant() {
  const game = usePathname().startsWith('/dungeon') // the game fills the screen and wants its keys to itself
  const { talk, busy, left, ask, clear } = useAsk()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const box = useRef<HTMLDialogElement>(null), list = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), opener = useRef<HTMLButtonElement>(null)
  const out = left === 0

  const show = useCallback(() => {
    const d = box.current
    if (!d || d.open) return
    void import('./chat-answer')
    if (matchMedia('(max-width: 833px)').matches) d.showModal(); else d.show() // a phone has no room for both
    setOpen(true)
    if (matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true })
  }, [])
  const hide = useCallback(() => box.current?.close(), [])

  useEffect(() => {
    if (game) return
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (box.current?.open) hide(); else show() }
      else if (e.key === 'Escape' && !document.querySelector('dialog:modal')) hide()
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [show, hide, game])
  useEffect(() => { // the page makes room, then anything measuring the window measures again
    if (!open) return
    const root = document.documentElement, again = () => window.dispatchEvent(new Event('resize'))
    root.dataset.ask = ''
    const t = setTimeout(again, 520)
    return () => { clearTimeout(t); delete root.dataset.ask; setTimeout(again, 520) }
  }, [open])
  useEffect(() => { // newest question at the top, its answer below
    const el = list.current, last = el?.lastElementChild as HTMLElement | null | undefined
    if (el && last && talk.length) el.scrollTo({ top: last.offsetTop, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [talk.length])

  if (game) return null
  return (
    <>
      <button type="button" ref={opener} data-ask-button data-print-hide className={s.launch} data-open={open || undefined} onClick={show} aria-haspopup="dialog" aria-expanded={open}>
        <span className={s.orb}><LiquidGradient palette={ORB} seed={3.1} scale={1.1} /></span>Ask {NAME}
      </button>
      <dialog ref={box} data-print-hide className={s.panel} aria-label={NAME} data-lenis-prevent onClose={() => { setOpen(false); opener.current?.focus({ preventScroll: true }) }}>
        <header>
          <h2>{NAME}</h2>
          {talk.length > 0 && <button type="button" onClick={() => { clear(); field.current?.focus({ preventScroll: true }) }} aria-label="Start over"><RotateCcw size={19} strokeWidth={1.75} /></button>}
          <button type="button" onClick={hide} aria-label="Close"><X size={21} strokeWidth={1.75} /></button>
        </header>
        <div className={s.thread} ref={list} aria-live="polite">
          {talk.length === 0 && (
            <div className={s.start}>
              <p>Welcome to {NAME}.</p>
              {ASKS.map(q => <button key={q} type="button" onClick={() => ask(q)}><CornerDownRight size={18} strokeWidth={1.75} aria-hidden="true" />{q}</button>)}
            </div>
          )}
          {talk.map((t, i) => (
            <div key={i} className={s.turn}>
              <p>{t.q}</p>
              {t.a ? <div className={s.prose}><Answer text={t.a} /></div> : <span className={s.think} role="status" aria-label="Thinking"><LiquidGradient palette={ORB} seed={3.1} scale={1.1} /></span>}
            </div>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); if (text.trim() && !busy) { ask(text); setText('') } }}>
          <input ref={field} value={text} onChange={e => setText(e.target.value)} maxLength={500} disabled={out} placeholder={out ? 'No questions left today' : 'Ask about Melvin'} aria-label="Your question" autoComplete="off" enterKeyHint="send" />
          <button aria-label="Ask" disabled={out || busy || !text.trim()}><ArrowUp size={21} strokeWidth={1.75} /></button>
        </form>
        <p className={s.note}>AI can be wrong.{left !== undefined && ` ${left === 1 ? '1 question' : `${left} questions`} left today.`}</p>
      </dialog>
    </>
  )
}
