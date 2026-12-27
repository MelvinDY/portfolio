"use client"

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Inter } from 'next/font/google'
import s from './home-awards.module.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })

/* w, h: the cut-out. at / phone: centre x, centre y and width, as shares of the sheet's width (y of its height). turn: tilt.
   side: which top corner peels (45 right, -45 left). edge: how far into the fold square the shape begins on that side. */
type Sticker = { id: string; w: number; h: number; at: [number, number, number]; phone: [number, number, number]; turn: number; side: 45 | -45; edge: number; open?: boolean }

const STICKERS: Sticker[] = [
  { id: 'oval', w: 428, h: 277, at: [29, 88, 13.5], phone: [80, 93, 27], turn: 8, side: 45, edge: 15.5 },
  { id: 'checker', w: 507, h: 156, at: [86, 90, 21], phone: [27, 94, 40], turn: -7, side: 45, edge: 8.1 },
  { id: 'pink', w: 380, h: 388, at: [86, 62, 12.5], phone: [84, 78, 23], turn: 10, side: -45, edge: 16.7 },
  { id: 'smiley', w: 347, h: 351, at: [63.5, 16, 9.5], phone: [52, 29.5, 17], turn: -12, side: 45, edge: 15.6 },
  { id: 'asterisk', w: 370, h: 355, at: [33.5, 52, 9.5], phone: [56.5, 89, 14], turn: 14, side: 45, edge: 14.6 },
  { id: 'sparkle', w: 336, h: 339, at: [66, 47, 8.5], phone: [80, 61, 15], turn: 6, side: 45, edge: 24.1 },
  { id: 'student', w: 382, h: 400, at: [15.5, 71, 21.5], phone: [75, 42, 42], turn: 5, side: 45, edge: 15.5 },
  { id: 'fun', w: 349, h: 358, at: [47, 27, 22.5], phone: [26, 39, 43], turn: 6, side: 45, edge: 15.1 },
  { id: 'first', w: 422, h: 244, at: [18, 23, 28], phone: [29, 13, 51], turn: -7, side: 45, edge: 8.4 },
  { id: 'bin', w: 639, h: 353, at: [51.5, 73, 34], phone: [37, 70, 66], turn: -4, side: 45, edge: 6, open: true },
  { id: 'best', w: 330, h: 338, at: [82, 27, 21.5], phone: [78, 14, 38], turn: 8, side: -45, edge: 16 },
]

type Note = { name: string; where?: string; text: string; link?: { label: string; href: string } }
const PEERSUADE = { label: 'Peersuade on Devpost', href: 'https://devpost.com/software/peersuade' }
const NOTES: Record<string, Note> = {
  first: { name: 'First Place', where: 'CSESoc Flagship Hackathon, 2025', text: 'Won with OnlyCode, a gamified peer-to-peer coding platform.', link: { label: 'OnlyCode on GitHub', href: 'https://github.com/tangkenzee/OnlyCode' } },
  fun: { name: 'Most Fun Idea', where: 'UNIHACK, 2026', text: 'Won with Peersuade, a real-time persuasion game.', link: PEERSUADE },
  best: { name: 'Best Design', where: 'UNIHACK, 2026', text: 'The second win for Peersuade, a real-time persuasion game.', link: PEERSUADE },
  student: { name: 'International Student Award', where: 'UNSW, 2025', text: 'For academic and community contribution.' },
  bin: { name: 'Golden Rubbish Bin', where: 'Terrible Ideas Hackathon, 2025', text: 'Most Absurd Idea with Best Execution, for Stall Wars, a two-player toilet-themed arcade game.', link: { label: 'Stall Wars on GitHub', href: 'https://github.com/MelvinDY/Stall_Wars' } },
  smiley: { name: 'Smiley', text: 'Not an award. It just looks happy to be here.' },
  asterisk: { name: 'Asterisk', text: 'Not an award, just a good shape.' },
  pink: { name: 'Pink burst', text: 'Not an award, just a good shape.' },
  sparkle: { name: 'Sparkle', text: 'Not an award, just a good shape.' },
  oval: { name: 'Blue oval', text: 'Not an award, just a good shape.' },
  checker: { name: 'Checkerboard', text: 'Not an award, just a good shape.' },
}

const share = (v: number) => Math.min(1, Math.max(0, v)).toFixed(3)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const image = (id: string) => `/projects/awards/st-${id}.webp`

/** The printed face plus its foil. The colours slide with --mx and --my. */
const Face = ({ id }: { id: string }) => (
  <span className={s.face} style={{ backgroundImage: `url(${image(id)})` }}><i className={s.foil} /><i className={s.tint} /><i className={s.glare} /></span>
)

/** Awards as stickers on a laptop lid. They can be peeled, moved and picked up for a closer look. */
export default function HomeAwards() {
  const board = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const big = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const [moved, setMoved] = useState(false)
  const [look, setLook] = useState<Sticker | null>(null)

  useEffect(() => {
    const box = board.current
    if (!box) return
    const warm: HTMLImageElement[] = [] // the live faces, fetched ahead so the first hover never blinks
    /* draw each live sticker once, hidden behind its flat picture, so the graphics card has the foil ready before the first hover */
    let timer: ReturnType<typeof setTimeout> | undefined
    const queue = [...box.querySelectorAll<HTMLElement>('[data-sticker]')].reverse()
    const rehearse = () => {
      box.querySelector<HTMLElement>('[data-warm]')?.removeAttribute('data-warm')
      const el = queue.shift()
      if (el) { el.dataset.warm = ''; timer = setTimeout(rehearse, 90) }
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { box.dataset.seen = ''; io.disconnect(); warm.push(...STICKERS.map(k => { const i = new Image(); i.src = image(k.id); i.decode().catch(() => {}); return i })); timer = setTimeout(rehearse, 1700) } }, { threshold: .2 })
    io.observe(box)

    let top = 20, frame = 0, last: PointerEvent | null = null
    let held: { el: HTMLElement; id: number; x: number; y: number; dx: number; dy: number; x0: number; y0: number; W: number; H: number } | null = null
    const place = (el: HTMLElement, dx: number, dy: number, W = box.clientWidth, H = box.clientHeight) => { el.dataset.dx = `${dx}`; el.dataset.dy = `${dy}`; el.style.translate = `calc(-50% + ${dx * W}px) calc(-50% + ${dy * H}px)` }
    const down = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-sticker]')
      dragged.current = false
      if (!el || e.button) return
      el.setPointerCapture(e.pointerId)
      const at = getComputedStyle(el), W = box.clientWidth, H = box.clientHeight
      held = { el, id: e.pointerId, x: e.clientX, y: e.clientY, dx: +(el.dataset.dx || 0), dy: +(el.dataset.dy || 0), x0: parseFloat(at.left) / W, y0: parseFloat(at.top) / H, W, H }
    }
    /* at most one update a frame, however fast the mouse reports */
    const move = (e: PointerEvent) => { last = e; frame ||= requestAnimationFrame(step) }
    const step = () => {
      const e = last
      frame = 0
      if (!e) return
      if (!held || e.pointerId !== held.id) {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-sticker]')
        if (el) { el.style.setProperty('--tx', share(e.offsetX / el.offsetWidth)); el.style.setProperty('--ty', share(e.offsetY / el.offsetHeight)) }
        return
      }
      const { el, W, H, x0, y0 } = held
      if (!dragged.current) { // a small wobble is still a click
        if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 7) return
        dragged.current = true; el.dataset.held = ''; el.style.zIndex = `${++top}`; setMoved(true)
      }
      const clamp = (v: number, c: number) => Math.min(.97 - c, Math.max(.03 - c, v)), dx = clamp(held.dx + (e.clientX - held.x) / W, x0), dy = clamp(held.dy + (e.clientY - held.y) / H, y0)
      place(el, dx, dy, W, H)
      el.style.setProperty('--tx', share(x0 + dx)); el.style.setProperty('--ty', share(y0 + dy))
    }
    const up = () => { if (frame) { cancelAnimationFrame(frame); step() } if (held) delete held.el.dataset.held; held = null }
    const fit = new ResizeObserver(() => box.querySelectorAll<HTMLElement>('[data-dx]').forEach(el => place(el, +el.dataset.dx!, +el.dataset.dy!)))
    fit.observe(box)
    box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up)
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); io.disconnect(); fit.disconnect(); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up) }
  }, [])

  /* the big sticker flies out of its place on the sheet, and back into it */
  const fly = (k: Sticker, back: boolean) => {
    const el = board.current?.querySelector<HTMLElement>(`[data-sticker="${k.id}"]`), from = el?.getBoundingClientRect(), to = big.current?.getBoundingClientRect()
    if (!el || !from || !to || still()) return null
    const away = { transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) rotate(${k.turn}deg) scale(${el.offsetWidth / to.width})` }
    return big.current!.animate(back ? [{ transform: 'none' }, away] : [away, { transform: 'none' }], { duration: back ? 300 : 620, easing: back ? 'cubic-bezier(.5, 0, .3, 1)' : 'cubic-bezier(.2, 1.25, .4, 1)', fill: back ? 'forwards' : 'none' })
  }
  useEffect(() => { if (look && !dialog.current?.open) { dialog.current?.showModal(); fly(look, false) } }, [look])
  const shut = () => {
    const d = dialog.current
    if (!look || !d || 'leaving' in d.dataset) return
    const end = () => { delete d.dataset.leaving; delete d.dataset.live; d.close(); flushSync(() => setLook(null)); board.current?.querySelector<HTMLElement>(`[data-sticker="${look.id}"]`)?.focus({ preventScroll: true }) }, run = fly(look, true)
    if (!run) return end()
    d.dataset.leaving = ''; run.onfinish = () => { end(); run.cancel() }
  }
  const tilt = (e: React.PointerEvent) => {
    const d = dialog.current!, x = e.clientX / innerWidth, y = e.clientY / innerHeight
    d.dataset.live = ''; d.style.setProperty('--mx', x.toFixed(3)); d.style.setProperty('--my', y.toFixed(3))
  }
  const tidy = () => {
    board.current?.querySelectorAll<HTMLElement>('[data-dx]').forEach(el => { delete el.dataset.dx; delete el.dataset.dy; el.style.translate = ''; el.style.zIndex = '' })
    setMoved(false)
  }

  const note = look && NOTES[look.id]
  return (
    <section className={`lab ${display.variable} ${s.sec}`} id="awards">
      <header className={s.head}>
        <h2>Awards, as stickers</h2>
        <p>Pick one for a closer look, or drag it somewhere better.</p>
        <button type="button" className={s.tidy} onClick={tidy} disabled={!moved}>Put them back</button>
      </header>

      <div className={s.frame}>
        <div className={s.board} ref={board}>
          {STICKERS.map((k, n) => {
            const d = Math.hypot(k.w, k.h)
            const vars = { '--x': `${k.at[0]}%`, '--y': `${k.at[1]}%`, '--w': k.at[2], '--px': `${k.phone[0]}%`, '--py': `${k.phone[1]}%`, '--pw': k.phone[2], '--turn': `${k.turn}deg`, '--side': `${k.side}deg`, '--edge': k.edge, '--n': n, '--ar': `${k.w} / ${k.h}`, '--sq': `${d / k.w * 100}%`, '--in': `${k.w / d * 100}%`, '--src': `url(${image(k.id)})`, '--rest': `url(/projects/awards/rest-${k.id}.webp)` } as React.CSSProperties
            return (
              <div key={k.id} style={vars}>
                <button type="button" className={s.sticker} data-sticker={k.id} data-open={k.open || undefined} data-out={look?.id === k.id || undefined} aria-haspopup="dialog" aria-label={`${NOTES[k.id].name}${NOTES[k.id].where ? `, ${NOTES[k.id].where}` : ''}`} onClick={() => { if (!dragged.current) setLook(k); dragged.current = false }}>
                  <span className={s.slap}>
                    <span className={s.rest} />
                    <span className={s.live}>
                      <span className={s.fold}>
                        <span className={s.front}><span className={s.shade} /><Face id={k.id} /></span>
                        <span className={s.flap}><span className={s.back} /></span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <dialog ref={dialog} className={s.look} data-lenis-prevent aria-labelledby="sticker-name" onCancel={e => { e.preventDefault(); shut() }} onClick={e => { if (!(e.target as HTMLElement).closest('[data-keep]')) shut() }} onPointerMove={tilt}>
        {look && note && (
          <div className={s.inner} style={{ '--ar': `${look.w} / ${look.h}`, '--wide': look.w / look.h, '--src': `url(${image(look.id)})` } as React.CSSProperties}>
            <div className={s.stage}><div className={s.big} ref={big} data-keep><div className={s.tilt}><span className={s.shade} /><Face id={look.id} /></div></div></div>
            <div className={s.note} data-keep>
              <h3 id="sticker-name">{note.name}</h3>
              {note.where && <p className={s.where}>{note.where}</p>}
              <p>{note.text}</p>
              {note.link && <a href={note.link.href} target="_blank" rel="noreferrer">{note.link.label}</a>}
              <button type="button" onClick={shut}>Stick it back</button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
