"use client"

import Image from 'next/image'
import LiquidGradient from '../../components/hero/liquid-gradient'
import Figure from '../../components/figure'
import { Piece } from '../../components/work-art'
import PostArt from '../../blog/art'
import { lookOf } from '../../blog/posts'
import { STUDIES, type StudyId } from '../../projects/data/studies'
import { PAGES, type Look, type PieceId, type Tile } from './pages'
import s from './card.module.css'

const PIECE: Record<StudyId, PieceId> = { 'labour-market': 'labour', youtube: 'youtube', grocery: 'grocery', saas: 'saas' }

function lookFor(id: string, post?: { id: string; title: string }): Look {
  if (post) {
    const { art, on, seed } = lookOf(post.id, '')
    return { art, on, seed, title: post.title }
  }
  const study = STUDIES.find(x => `data-${x.id}` === id)
  return study ? { title: study.name, on: study.on, seed: study.seed, tiles: [[{ piece: PIECE[study.id] }]] } : PAGES[id]
}

function Pic({ of }: { of: Tile }) {
  if ('piece' in of) return <div className={s.tile}><Piece id={of.piece} /></div>
  if ('cover' in of) {
    const look = lookOf(of.cover, '')
    return <div className={s.tile} style={{ aspectRatio: 1 }}><LiquidGradient palette={look.on} seed={look.seed} scale={1.3} /><PostArt id={look.art} /></div>
  }
  return <div className={s.tile} style={{ aspectRatio: of.r }}>{of.on && <LiquidGradient palette={of.on} seed={6.2} scale={1.3} />}<Image src={of.photo} alt="" width={768} height={Math.round(768 / of.r)} unoptimized /></div>
}

export default function Card({ id, post }: { id: string; post?: { id: string; title: string } }) {
  const c = lookFor(id, post)
  return (
    <div className={s.card} data-card>
      <LiquidGradient palette={c.on} seed={c.seed} scale={1.5} />
      <div className={s.words}>
        {!c.me && <p className={s.name}>Melvin Yogiana<i>.</i></p>}
        <h1 data-long={c.title.length > 75 ? 2 : c.title.length > 30 ? 1 : undefined}>{c.title}</h1>
        {c.line && <p className={s.line}>{c.line}</p>}
      </div>
      {c.me && <Figure className={s.me} of="me" />}
      {c.art && <div className={s.art}><PostArt id={c.art} /></div>}
      {c.tiles && <div className={s.tiles} data-photos={id === 'about' || undefined} data-one={c.tiles.flat().length === 1 || undefined}>{c.tiles.map((col, i) => <div key={i}>{col.map((t, j) => <Pic key={j} of={t} />)}</div>)}</div>}
    </div>
  )
}
