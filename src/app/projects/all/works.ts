import type { Palette } from '../../components/hero/liquid'
import { dataProjects, softwareProjects, type IndexedProject } from '../../data/project-index'

/** What the picture is made of: a moving piece, the rendered film, or something real on liquid colour. */
export type Art =
  | { piece: 'labour' | 'youtube' | 'grocery' | 'saas' | 'accom' | 'podium' | 'peersuade' }
  | { film: true }
  | { on: Palette; seed: number; h: number; img?: { src: string; w: number; h: number; size: string; kind: 'phone' | 'screen' | 'sticker' }; word?: string }

export interface Work { id: string; kind: 'Data' | 'Software'; name: string; note: string; href: string; art: Art }

/* Short names for the wall, in an order that lets two or three columns finish close together. */
const WALL: [id: string, name: string, note: string, art: Art][] = [
  ['labour-market', 'Labour Market', 'Live ABS data', { piece: 'labour' }],
  ['portfolio', 'This site', 'You are here', { on: ['#E59AAE', '#F3BFC4', '#F8DDCB', '#B7A6E4', '#FDF0E8'], seed: 8.1, h: 620, img: { src: '/projects/site/home.webp', w: 1360, h: 850, size: '80%', kind: 'screen' } }],
  ['saas', 'SaaS Revenue', 'Simulated data', { piece: 'saas' }],
  ['peersuade', 'Peersuade', 'UNIHACK 2026', { piece: 'peersuade' }],
  ['grocery', 'Woolworths vs Coles', 'How often prices match', { piece: 'grocery' }],
  ['ratemyaccom', 'Rate My Accom', 'Student housing reviews', { piece: 'accom' }],
  ['onlycode', 'OnlyCode', 'First place, CSESoc 2025', { on: ['#7C8FE0', '#B3C0F2', '#F3C9BE', '#F0A98A', '#FBEDE4'], seed: 6.2, h: 600, img: { src: '/projects/awards/st-first.webp', w: 422, h: 244, size: '66%', kind: 'sticker' } }],
  ['stall-wars', 'Stall Wars', 'Golden Rubbish Bin', { on: ['#8FCFC0', '#C5E8D5', '#F6E7A8', '#7FB6DE', '#F4FBF2'], seed: 9.3, h: 500, img: { src: '/projects/awards/st-bin.webp', w: 639, h: 353, size: '74%', kind: 'sticker' } }],
  ['confluence-qa', 'Podium', 'With UNSW and Atlassian', { piece: 'podium' }],
  ['ignite', 'Ignite', 'Team of 10', { on: ['#E8562A', '#F58A4B', '#F9C08A', '#E9778A', '#FFE3CC'], seed: 7.4, h: 520, word: 'Ignite' }],
  ['research-dashboard', 'Research Dashboard', 'Investment research', { film: true }],
  ['dora', 'DORA', 'Snowflake warehouse', { on: ['#3D8FE0', '#7CC4EE', '#BFE6E4', '#5470D6', '#EAF7F5'], seed: 5.1, h: 560, img: { src: '/projects/dora/dashboard.png', w: 2215, h: 1231, size: '82%', kind: 'screen' } }],
  ['youtube', 'YouTube Trending', '40,000 videos', { piece: 'youtube' }],
  ['haven', 'Haven', 'Android app', { on: ['#6B5BB8', '#B79BE8', '#F2B8A6', '#F7D3C4', '#E9DDFB'], seed: 2.2, h: 1000, img: { src: '/projects/haven/home.png', w: 1080, h: 2400, size: '46%', kind: 'phone' } }],
]

/* Anything added to the index but not dressed for the wall still shows, as its name on colour. */
const plain = (p: IndexedProject): (typeof WALL)[number] => [p.id, p.title, p.stack[0], { on: ['#7C8FE0', '#B3C0F2', '#F3C9BE', '#F0A98A', '#FBEDE4'], seed: 3, h: 560, word: p.title }]

const all = [...dataProjects, ...softwareProjects]
export const WORKS: Work[] = [...WALL, ...all.filter(p => !WALL.some(w => w[0] === p.id)).map(plain)].flatMap(([id, name, note, art]) => {
  const p = all.find(x => x.id === id)
  return p ? [{ id, name, note, art, href: p.href, kind: dataProjects.includes(p) ? 'Data' as const : 'Software' as const }] : []
})
