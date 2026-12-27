import { notFound } from 'next/navigation'
import { getAllPosts } from '@/app/lib/blog'
import { STUDIES } from '../../../projects/data/studies'
import Card from '../card'
import { PAGES } from '../pages'

/** One share picture, drawn at 1200 by 630 and saved from here into public/share. */
export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = getAllPosts().find(p => `blog-${p.id}` === id)
  const known = id in PAGES || STUDIES.some(s => `data-${s.id}` === id)
  if (!post && !known) notFound()
  return <Card id={id} post={post && { id: post.id, title: post.title }} />
}
