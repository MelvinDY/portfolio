import type { Palette } from '../../components/hero/liquid'
import { projectDetails, type Shot } from '../../data/project-details'

/** The first picture: a launch film, or real screens on liquid colour. Width over height is `r`. */
export type Lead = { film: string; r: number } | { on: Palette; seed: number; r: number; shots: string[]; phone?: boolean }
export interface Build {
  id: string; name: string; note: string; story: string; lead: Lead
  facts: [string, string][]; stack: string[]; links: { label: string; href: string }[]
  choices: { what: string; why: string; got: string }[]; shots: Shot[]; phone: boolean
}

/* Short versions of the summaries in project-details. Nothing here says more than they do. */
const SAY: [id: string, name: string, note: string, story: string, lead: Lead][] = [
  ['ratemyaccom', 'Rate My Accom', 'Student housing reviews', 'A review site for student housing in NSW. People prove a university email before they can post, ratings cover six separate things instead of one star score, and the public forms are protected against abuse.', { film: 'ratemyaccom', r: 9 / 8 }],
  ['confluence-qa', 'Podium', 'With UNSW and Atlassian', 'Questions at a town hall come from the room and from the call. Podium puts them in one queue inside Confluence, where people join with a code, ask and vote. Spoken answers come back as text under the question.', { film: 'podium', r: 9 / 8 }],
  ['research-dashboard', 'Research Dashboard', 'Investment research', 'An investment research team keeps its fund managers in a SharePoint library. This dashboard reads that library live inside another product’s page, with search, sorting, filters and each manager’s documents.', { film: 'research-dashboard', r: 9 / 8 }],
  ['peersuade', 'Peersuade', 'UNIHACK 2026', 'Two players get a random topic, from public policy to whether cereal is soup, and argue it out loud. Five AI voters with their own biases pick a winner and say why. Built in a weekend, and it won Most Fun Idea and Best Design.', { film: 'peersuade', r: 9 / 8 }],
  ['haven', 'Haven', 'Android app', 'An app for two people who both want to share where they are and how they feel. A shared feature only works while both have agreed to it, and only the current location exists, never a trail.', { on: ['#6B5BB8', '#B79BE8', '#F2B8A6', '#F7D3C4', '#E9DDFB'], seed: 2.2, r: 1, shots: ['/projects/haven/sharing.png', '/projects/haven/home.png', '/projects/haven/mood.png'], phone: true }],
  ['dora', 'DORA', 'Snowflake warehouse', 'A data warehouse that works out four measures of how well a team ships software, with an agent that answers questions about them in plain English. It runs on generated data, not a real company’s.', { on: ['#3D8FE0', '#7CC4EE', '#BFE6E4', '#5470D6', '#EAF7F5'], seed: 5.1, r: 1.42, shots: ['/projects/dora/dashboard.png'] }],
]
export const BUILDS: Build[] = SAY.map(([id, name, note, story, lead]) => {
  const d = projectDetails[id]
  return {
    id, name, note, story, lead, stack: d.stack, phone: d.shape === 'phone', shots: d.shots,
    facts: ([['Status', d.status], ['Year', d.year], ['Team', d.team ?? (d.role?.toLowerCase().includes('solo') ? 'Solo' : undefined)]] as const).filter((x): x is [string, string] & typeof x => Boolean(x[1])).map(([k, v]) => [k, v as string]),
    links: d.links.filter(l => l.href !== 'https://github.com/MelvinDY'), // that one is a profile, not this project
    choices: d.decisions.map(c => ({ what: c.decision, why: c.why, got: c.bought })),
  }
})

export const MORE = [
  { name: 'Ignite', note: 'For PPIA UNSW, with a team of 10', href: 'https://github.com/MelvinDY/ignite' },
  { name: 'OnlyCode', note: 'First place, CSESoc 2025', href: 'https://github.com/tangkenzee/OnlyCode' },
  { name: 'Stall Wars', note: 'Golden Rubbish Bin, made in 48 hours', href: 'https://github.com/MelvinDY/Stall_Wars' },
  { name: 'This site', note: 'With a blog, a chat and a hidden game', href: 'https://github.com/MelvinDY/portfolio' },
]
