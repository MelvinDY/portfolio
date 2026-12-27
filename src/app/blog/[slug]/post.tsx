"use client"

import { useMemo } from 'react'
import Link from 'next/link'
import type { BlogPost } from '../../types/blog'
import { Page, Picture, PostLink, useLanded, useReading } from '../parts'
import { lookOf } from '../posts'
import s from '../blog.module.css'
import Body, { headings, processContent } from './body'

export default function Post({ post, next }: { post: BlogPost; next: Pick<BlogPost, 'id' | 'title' | 'excerpt'> }) {
  useLanded(post.id)
  const content = useMemo(() => processContent(post.content ?? ''), [post.content])
  const toc = useMemo(() => headings(content), [content])
  const now = useReading(toc.map(t => t.id))
  return (
    <Page>
      <div className={s.words}>
        <Link className={s.back} href="/blog">All posts</Link>
        <p>{post.date}<br />{post.readTime}<br />{post.tags.join(', ')}</p>
        {toc.length > 1 && <nav className={s.contents} aria-label="In this post">{toc.map(t => <a key={t.id} href={`#${t.id}`} aria-current={now === t.id ? 'true' : undefined}>{t.text}</a>)}</nav>}
      </div>
      <article className={s.reading}>
        <Picture key={post.id} look={lookOf(post.id, post.excerpt)} className={s.lead} style={{ viewTransitionName: 'lead' }} />
        <h1>{post.title}</h1>
        {content ? <Body content={content} /> : <p>{post.excerpt}</p>}
        <div id="the-end">
          <PostLink className={s.next} href={`/blog/${next.id}`}>
            <div><Picture look={lookOf(next.id, next.excerpt)} className={s.cover} /></div>
            <span>Next post<b>{next.title}</b></span>
          </PostLink>
        </div>
      </article>
    </Page>
  )
}
