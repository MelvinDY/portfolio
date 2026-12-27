import { Activity, Building2, ChartLine, HeartHandshake, MessagesSquare, Mic, Table2, type LucideIcon } from 'lucide-react'
import type { Palette } from './liquid'

export interface LabProject {
  id: string
  name: string
  kind: 'Data' | 'Software'
  /** The short half of a caption. */
  tag: string
  line: string
  href: string
  shot: string
  phone?: boolean
  /** A launch film, cut to fill the Switcher panel. `shot` stays as the still. */
  film?: { src: string; poster: string; silent?: boolean }
  icon: LucideIcon
  palette: Palette
}

export const PROJECTS: LabProject[] = [
  { id: 'labour', name: 'Labour Market', kind: 'Data', tag: 'dbt and Power BI', line: 'Why Australia’s full-time work gap is really closing.', href: '/projects/data/labour-market', shot: '/projects/labour-market/pbi-overview.png', icon: ChartLine, palette: ['#E8622A', '#F4A261', '#F6C7D6', '#A9B4F0', '#FFE9DA'] },
  { id: 'haven', name: 'Haven', kind: 'Software', tag: 'Android app', line: 'An app for couples where the database enforces the sharing rules.', href: '/projects/software', shot: '/projects/haven/home.png', phone: true, icon: HeartHandshake, palette: ['#6B5BB8', '#B79BE8', '#F2B8A6', '#F7D3C4', '#E9DDFB'] },
  { id: 'dora', name: 'DORA', kind: 'Data', tag: 'Snowflake warehouse', line: 'Four delivery metrics, and an agent that explains them.', href: '/projects/software', shot: '/projects/dora/dashboard.png', icon: Activity, palette: ['#3D8FE0', '#7CC4EE', '#BFE6E4', '#5470D6', '#EAF7F5'] },
  { id: 'accom', name: 'Rate My Accom', kind: 'Software', tag: 'Live site', line: 'Student housing reviews, verified by university email.', href: '/projects/software', shot: '/projects/ratemyaccom/front.jpg', film: { src: '/projects/ratemyaccom/launch-panel.mp4', poster: '/projects/ratemyaccom/launch-panel-poster.jpg' }, icon: Building2, palette: ['#3F5EF5', '#86A4FF', '#C9DAFF', '#9ADFF5', '#F0F6FF'] },
  { id: 'podium', name: 'Podium', kind: 'Software', tag: 'Atlassian Marketplace', line: 'Townhall Q&A, with spoken answers turned into text.', href: '/projects/software', shot: '/projects/podium/dashboard-live.jpg', film: { src: '/projects/podium/launch-panel.mp4', poster: '/projects/podium/launch-panel-poster.jpg' }, icon: Mic, palette: ['#8FD9A2', '#BDEBBB', '#E2F5B8', '#CBEC8E', '#F8FDEC'] },
  { id: 'research', name: 'Research Dashboard', kind: 'Software', tag: 'Investment research', line: 'Fund manager research, read live from the team’s own library.', href: '/projects/software', shot: '/projects/research-dashboard/dashboard.jpg', film: { src: '/projects/research-dashboard/launch-panel.mp4', poster: '/projects/research-dashboard/launch-panel-poster.jpg', silent: true }, icon: Table2, palette: ['#FFB28A', '#FFD0B2', '#FFE7CC', '#FFC4BE', '#FFF8F1'] },
  { id: 'peersuade', name: 'Peersuade', kind: 'Software', tag: 'Two awards, UNIHACK 2026', line: 'A debate game where five AI voters pick the winner.', href: '/projects/software', shot: '/projects/peersuade/lobby.jpg', film: { src: '/projects/peersuade/launch-panel.mp4', poster: '/projects/peersuade/launch-panel-poster.jpg', silent: true }, icon: MessagesSquare, palette: ['#A593FF', '#C9BDFF', '#E7E0FF', '#FFE27A', '#F8F5FF'] },
]
