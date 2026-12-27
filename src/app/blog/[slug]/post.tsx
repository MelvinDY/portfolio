"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import type { BlogPost } from '../../types/blog'
import { Page, Picture, PostLink, useLanded } from '../parts'
import { lookOf } from '../posts'
import s from '../blog.module.css'
import Body, { headings, processContent } from './body'

/** Which section is being read. The end of the page counts as the last one, which can be too short to reach the top. */
function useReading(ids: string[]) {
  const [now, setNow] = useState<string>()
  const key = ids.join()
  useEffect(() => {
    if (!key) return
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setNow(e.target.id) }), { rootMargin: '-10% 0px -75% 0px' })
    key.split(',').forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) })
    const end = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNow(key.split(',').at(-1)) })
    const foot = document.getElementById('next-post')
    if (foot) end.observe(foot)
    return () => { io.disconnect(); end.disconnect() }
  }, [key])
  return now
}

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
        <div id="next-post">
          <PostLink className={s.next} href={`/blog/${next.id}`}>
            <div><Picture look={lookOf(next.id, next.excerpt)} className={s.cover} /></div>
            <span>Next post<b>{next.title}</b></span>
          </PostLink>
        </div>
      </article>
    </Page>
  )
}
