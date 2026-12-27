"use client"

import Image from 'next/image'
import { Lead, Second } from './charts'
import { Links, Page, Panel } from './parts'
import { STUDIES } from './studies'
import s from './data.module.css'

/** One study at a time. The finding stays put while its charts go past. */
export default function DataProjects() {
  return (
    <Page title="Data">
      {STUDIES.map(x => (
        <section key={x.id} className={s.chapter} aria-label={x.name}>
          <div className={s.words}><h2>{x.name}</h2><p>{x.story}</p><p className={s.from}>{x.from}.</p><Links of={x} /></div>
          <div className={s.pictures}>
            <Panel of={x} className={s.tall}><Lead id={x.id} /></Panel>
            {x.id === 'labour-market'
              ? <div className={s.pair}>{[['overview', 'The report’s overview page, with national unemployment and employment'], ['state', 'The report’s state page, with all eight states and territories']].map(([f, alt]) => <Image key={f} className={s.screen} src={`/projects/labour-market/pbi-${f}.png`} alt={alt} width={1992} height={1152} sizes="(max-width: 900px) 92vw, 560px" />)}</div>
              : <Panel of={x} seed={9}><Second id={x.id} /></Panel>}
          </div>
        </section>
      ))}
    </Page>
  )
}
