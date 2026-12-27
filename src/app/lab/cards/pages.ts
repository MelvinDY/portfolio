import type { ArtId } from '../../blog/art'
import type { Palette } from '../../components/hero/liquid'
import type { PIECES } from '../../components/work-motion'
import { FULL_NAME, JOB_TITLE } from '../../lib/site'

export type PieceId = keyof typeof PIECES
export type Tile = { piece: PieceId } | { cover: string } | { photo: string; r: number; on?: Palette }
export type Look = { title: string; line?: string; on: Palette; seed: number; art?: ArtId; me?: true; tiles?: Tile[][] }

const DAWN: Palette = ['#F7A06B', '#FBC49C', '#F8C6D8', '#C9BDF3', '#FFF1E4']
const SKY: Palette = ['#8CC4EE', '#B5DBF5', '#DDEFFB', '#74B2E6', '#F1F9FE']

export const PAGES: Record<string, Look> = {
  home: { title: FULL_NAME, line: JOB_TITLE, on: DAWN, seed: 3.4, me: true },
  about: { title: 'About me', on: ['#E59AAE', '#F3BFC4', '#F8DDCB', '#B7A6E4', '#FDF0E8'], seed: 8.1, tiles: [[{ photo: '/melvin.jpg', r: 768 / 1024 }], [{ photo: '/cats/pebble.webp', r: 1, on: ['#7C8FE0', '#B3C0F2', '#F3C9BE', '#F0A98A', '#FBEDE4'] }]] },
  all: { title: 'All projects', on: ['#BCC6D0', '#D3DAE1', '#E8ECF0', '#ABB7C3', '#F8FAFB'], seed: 2.9, tiles: [[{ piece: 'grocery' }, { piece: 'accom' }, { piece: 'podium' }], [{ piece: 'youtube' }, { piece: 'peersuade' }, { piece: 'labour' }]] },
  data: { title: 'Data projects', on: ['#9CD3A8', '#C3E6C4', '#E4F4DC', '#84C59A', '#F5FBEF'], seed: 4.1, tiles: [[{ piece: 'labour' }, { piece: 'youtube' }], [{ piece: 'grocery' }, { piece: 'saas' }]] },
  software: { title: 'Software projects', on: SKY, seed: 5.2, tiles: [[{ piece: 'accom' }], [{ piece: 'peersuade' }, { piece: 'podium' }]] },
  blog: { title: 'Blog', on: ['#E9B79A', '#F3D2BD', '#FAE8DC', '#DFA283', '#FFF7F1'], seed: 2.3, tiles: [[{ cover: 'databricks-lakeflow-eight-states' }, { cover: 'bg3-swords-bard-control-martial' }], [{ cover: 'my-dashboard-was-lying' }, { cover: 'first-party-analytics-postgres' }]] },
  resume: { title: 'Resume', on: ['#BCC6D0', '#D3DAE1', '#E8ECF0', '#ABB7C3', '#F8FAFB'], seed: 2.9, art: 'page' },
  privacy: { title: 'Privacy', on: ['#9FB4C7', '#C2D1DE', '#E3EBF1', '#8BA3BA', '#F7FAFC'], seed: 3.8, art: 'midnight' },
  stats: { title: 'Site stats', on: SKY, seed: 5.2, art: 'rows' },
}
