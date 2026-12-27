"use client"

import { BUILDS } from './builds'
import { LeadPicture, Links, More, Page, Screen, useWriteUp } from './parts'
import s from './software.module.css'

/** One project at a time. The words stay put while its film and screens go past. */
export default function SoftwareProjects() {
  const up = useWriteUp()
  return (
    <Page up={up}>
      {BUILDS.map(b => {
        const used = 'shots' in b.lead ? b.lead.shots : []
        const rest = b.shots.filter(x => !used.includes(x.src)).slice(0, b.phone ? 3 : 2)
        return (
          <section key={b.id} className={s.chapter} aria-label={b.name}>
            <div className={s.words}>
              <h2>{b.name}</h2>
              <p>{b.story}</p>
              <p className={s.links}><button type="button" className={s.pill} data-open={b.id} onClick={() => up.open(b.id)}>How it was made</button><Links b={{ ...b, links: b.links.slice(0, 1) }} /></p>
            </div>
            <div className={s.pictures}>
              <div data-lead={b.id}><LeadPicture b={b} on={!up.build} /></div>
              {rest.length > 0 && <div className={b.phone ? s.trio : rest.length > 1 ? s.pair : undefined}>{rest.map(x => <Screen key={x.src} shot={x} phone={b.phone} sizes={b.phone ? '240px' : '(max-width: 900px) 92vw, 800px'} />)}</div>}
            </div>
          </section>
        )
      })}
      <More />
    </Page>
  )
}
