"use client"

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import LabNav from '../../components/hero/lab-nav'
import LiquidGradient from '../../components/hero/liquid-gradient'
import type { Palette } from '../../components/hero/liquid'
import { PROJECTS } from '../../components/hero/projects'
import { useDrag } from '../use-drag'
import s from './name.module.css'

/* No pale tones here: every letter has to stay readable against white. */
const POUR: Palette = ['#E8562A', '#F28A4B', '#EE8FB0', '#8F7BE6', '#F4A97A']

const shot = (id: string) => PROJECTS.find(p => p.id === id)!.shot

/**
 * The gradient, seen only through the letters. The sheet over it is white with
 * black type, blended with `screen`: white stays white, black lets it through.
 */
export default function NameHero() {
  return (
    <section className={s.hero}>
      <div className={s.type}>
        <LiquidGradient palette={POUR} seed={3.1} scale={2} />
        <h1>Melvin<br />Yogiana</h1>
      </div>
      <LabNav tone="light" />

      <Print className={s.p1}><Image src={shot('labour')} alt="Labour market report in Power BI" fill sizes="340px" priority /></Print>
      <Print className={s.p2}><Image src="/melvin.jpg" alt="Melvin with a cat wearing an otter hat" fill sizes="220px" priority /></Print>
      <Print className={s.p3}><Image src={shot('haven')} alt="Haven, an Android app for couples" fill sizes="180px" priority /></Print>

      <div className={s.foot}>
        <p>Data analyst in Sydney. I turn raw data into decisions, and build the software people read them in.</p>
        <div className="lab-cta">
          <Link className="lab-btn" href="/projects/all">View work</Link>
          <Link className="lab-link" href="/resume">Resume <ChevronRight size={16} strokeWidth={2} /></Link>
        </div>
      </div>
    </section>
  )
}

/** A white-bordered print lying on the page. Pick it up and move it. */
function Print({ className, children }: { className: string; children: ReactNode }) {
  const { target, handlers } = useDrag<HTMLDivElement>()
  return (
    <div ref={target} className={`${s.print} ${className}`} onDragStart={e => e.preventDefault()} {...handlers}>
      <span>{children}</span>
    </div>
  )
}
