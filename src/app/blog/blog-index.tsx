"use client"

import { useState } from 'react'
import type { PostCard } from '../types/blog'
import { Page, Picture, PostLink } from './parts'
import { lookOf, TOPICS } from './posts'
import s from './blog.module.css'

const SHAPE = ['4 / 5', '1 / 1', '5 / 4', '4 / 5', '3 / 2', '5 / 4', '1 / 1', '4 / 3', '4 / 5', '3 / 2']

/** Every post has a cover of its own size, showing the one thing that happens in it. */
export default function BlogIndex({ posts }: { posts: PostCard[] }) {
  const [topic, setTopic] = useState('all')
  const shown = posts.filter(p => topic === 'all' || p.tags.split(',').includes(topic))
  return (
    <Page>
      <header className={s.words}>
        <h1>Blog</h1>
        <p>Build notes on data and web work, hackathon weekends, and the occasional lesson learned the hard way.</p>
        <div className={s.topics} role="group" aria-label="Topic">{TOPICS.map(([id, label]) => <button key={id} type="button" aria-pressed={topic === id} onClick={() => setTopic(id)}>{label}</button>)}</div>
      </header>
      <div className={s.covers}>
        {[0, 1].map(side => (
          <ul key={side}>
            {shown.map((p, i) => {
              if (i % 2 !== side) return null
              const look = lookOf(p.href.replace('/blog/', ''), p.excerpt)
              return (
                <li key={p.href} style={{ order: i }}>
                  <PostLink href={p.href}>
                    <div style={{ aspectRatio: SHAPE[i % SHAPE.length] }}><Picture look={look} className={s.cover} /></div>
                    <b>{p.title}</b>
                    <p>{look.line}</p>
                    <p className={s.meta}><span>{p.date}</span><span>{p.rt}</span></p>
                  </PostLink>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    </Page>
  )
}
