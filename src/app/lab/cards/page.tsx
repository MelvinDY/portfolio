import Image from 'next/image'
import { getAllPosts } from '@/app/lib/blog'
import { STUDIES } from '../../projects/data/studies'
import { PAGES } from './pages'
import s from './card.module.css'

/** Every share picture as saved, for looking over. */
export default function Cards() {
  const ids = [...Object.keys(PAGES), ...STUDIES.map(x => `data-${x.id}`), ...getAllPosts().map(p => `blog-${p.id}`)]
  return <main className={s.all}><h1 className="sr-only">Share pictures</h1>{ids.map(id => <Image key={id} src={`/share/${id}.jpg`} alt={id} width={1200} height={630} unoptimized />)}</main>
}
