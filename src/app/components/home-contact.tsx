"use client"

import { Inter } from 'next/font/google'
import { useEffect, useRef, useState } from 'react'
import Figure, { act } from './figure'
import LiquidGradient from './hero/liquid-gradient'
import type { Palette } from './hero/liquid'
import s from './home-contact.module.css'
import './hero/lab.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

const EMAIL = 'melvindarialyogiana@gmail.com'
type Note = { name: string; email: string; message: string }

const POUR: Palette = ['#B9A7FF', '#FFC4DD', '#A9D0FF', '#FFE0C2', '#9A8CF5']
const ASK = [
  { key: 'message', label: 'Your message', max: 5000 },
  { key: 'name', label: 'Your name', max: 100 },
  { key: 'email', label: 'Your email', max: 254 },
] as const

/** Posts to the site's own email route, which checks, rate-limits and forwards it to the inbox. */
export function useSend() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')
  const send = async (note: Note) => {
    setStatus('sending'); setError('')
    try {
      const res = await fetch('/api/email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(note) })
      const data = await res.json().catch(() => ({}))
      if (res.ok) { setStatus('sent'); return true }
      setError(data.error || 'That did not send. Please email me instead.')
    } catch { setError('That did not send. Check your connection and try again.') }
    setStatus('error')
    return false
  }
  return { status, error, send, reset: () => { setStatus('idle'); setError('') } }
}

/** Three questions asked as a text conversation, then one real email. */
export default function HomeContact() {
  const { status, error, send, reset } = useSend()
  const [said, setSaid] = useState<string[]>([])
  const [typing, setTyping] = useState(false)
  const thread = useRef<HTMLDivElement>(null), face = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement & HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const step = said.length, [message, name, email] = said
  const mine = ['Hi, I’m Melvin. What’s on your mind?', 'Thanks for that. What’s your name?', `Nice to meet you, ${name}. Where can I write back?`, 'Got it. Shall I send this to my inbox?']

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { thread.current?.scrollTo({ top: thread.current.scrollHeight }) }, [step, typing, status])
  useEffect(() => { if (step > 0) field.current?.focus({ preventScroll: true }) }, [step])

  const say = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = field.current?.value.trim()
    if (!text) return
    setSaid(v => [...v, text])
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { setTyping(true); clearTimeout(timer.current); timer.current = setTimeout(() => { setTyping(false); if (face.current) act(face.current) }, 750) }
  }
  const enter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }
  const over = () => { setSaid([]); reset() }
  const ask = ASK[step]

  return (
    <section className={`lab ${display.variable} ${s.sec}`} id="contact">
      <div className={s.talk}>
        <LiquidGradient palette={POUR} seed={1.9} scale={1.5} />
        <div className={s.intro}>
          <div ref={face}><Figure of="me" className={s.big} /></div>
          <h2>Text me</h2>
          <p>The questions are automatic, but your answers come to me as an email.</p>
          <p className={s.links}>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href="https://github.com/MelvinDY" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/melvin-yogiana/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
        <div className={s.phone}>
          <div className={s.thread} ref={thread} role="log" aria-label="Conversation" data-lenis-prevent tabIndex={0}>
            {mine.slice(0, step + 1).map((m, i) => (
              <div key={i} className={s.turn}>
                {i === step && typing ? <p className={s.dots} aria-label="Typing"><i /><i /><i /></p> : <p className={s.me}>{m}</p>}
                {said[i] && <p className={s.you}>{said[i]}</p>}
              </div>
            ))}
            {status === 'sent' && <p className={s.me}>Sent. Thank you, {name}.</p>}
            {status === 'error' && <p className={s.me} role="alert">{error}</p>}
          </div>
          {ask ? (
            <form className={s.say} onSubmit={say}>
              {ask.key === 'message'
                ? <textarea key="message" ref={field} rows={1} aria-label={ask.label} placeholder={ask.label} maxLength={ask.max} required onKeyDown={enter} />
                : <input key={ask.key} ref={field} type={ask.key === 'email' ? 'email' : 'text'} aria-label={ask.label} placeholder={ask.label} maxLength={ask.max} autoComplete={ask.key} required />}
              <button className={s.btn}>Reply</button>
            </form>
          ) : (
            <div className={s.say} data-end>
              {status !== 'sent' && <button type="button" className={s.btn} disabled={typing || status === 'sending'} onClick={() => send({ message, name, email })}>{status === 'sending' ? 'Sending' : status === 'error' ? 'Try again' : 'Yes, send it'}</button>}
              <button type="button" className={s.quiet} disabled={status === 'sending'} onClick={over}>{status === 'sent' ? 'Send another' : 'Start over'}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
