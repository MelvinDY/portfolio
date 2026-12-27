import type { Palette } from '../components/hero/liquid'
import type { ArtId } from './art'

export type Look = { art: ArtId; on: Palette; seed: number; line: string }

/** What each post looks like and says in one breath. Every line comes from the post itself. */
const LOOK: Record<string, Look> = {
  'my-dashboard-was-lying': { art: 'double', on: ['#FAD05A', '#FDE28F', '#FFF0C2', '#F6BE4B', '#FFF9E6'], seed: 1.7, line: 'It looked done. It also counted the population twice, showed a page four years old and left out two territories.' },
  'databricks-lakeflow-eight-states': { art: 'eight', on: ['#F7A06B', '#FBC49C', '#FFE0C7', '#F58A62', '#FFF1E4'], seed: 3.4, line: 'Databricks can now build and repair pipelines from a prompt. Someone still has to tell it there should be eight.' },
  'first-party-analytics-postgres': { art: 'rows', on: ['#8CC4EE', '#B5DBF5', '#DDEFFB', '#74B2E6', '#F1F9FE'], seed: 5.2, line: 'My analytics tool let me look at my own data but not query it, so I replaced it with one table.' },
  'bg3-swords-bard-control-martial': { art: 'ring', on: ['#E8909C', '#F3B7B8', '#FBDCD3', '#D97A90', '#FEF0EC'], seed: 7.7, line: 'A Baldur’s Gate 3 build that hits hard and controls the whole room.' },
  'claude-design-review': { art: 'curve', on: ['#E9B79A', '#F3D2BD', '#FAE8DC', '#DFA283', '#FFF7F1'], seed: 2.3, line: 'It gets me 60% of the way in 10% of the time. I do the rest by hand.' },
  'google-data-analytics-review': { art: 'depth', on: ['#9CD3A8', '#C3E6C4', '#E4F4DC', '#84C59A', '#F5FBEF'], seed: 4.1, line: 'Three months, start to finish. BigQuery is taught very well, and there is no way to skip what you already know.' },
  'unihack-2026-peersuade': { art: 'voters', on: ['#F29DC0', '#F8C6D8', '#FCE0E4', '#E98BB2', '#FEF1F5'], seed: 6.1, line: 'Two players debate and five AI voters decide. It won Most Fun Idea.' },
  'onlycode-hackathon': { art: 'pair', on: ['#86D0C8', '#B4E3DB', '#DCF3EC', '#6DC0BC', '#F0FBF8'], seed: 8.4, line: 'A hackathon weekend building a place where students get unstuck on coding problems together.' },
  'portfolio-live': { art: 'page', on: ['#BCC6D0', '#D3DAE1', '#E8ECF0', '#ABB7C3', '#F8FAFB'], seed: 2.9, line: 'What I learned building the first version of this site.' },
  'hello-world': { art: 'hello', on: ['#CFE08A', '#E1EDB2', '#F1F7D8', '#BFD673', '#FBFDF0'], seed: 9.3, line: 'The first post, written to check that the blog worked.' },
}

/** A post with no picture of its own yet gets the plain page and its own excerpt. */
export const lookOf = (id: string, excerpt: string): Look => LOOK[id] ?? { ...LOOK['portfolio-live'], line: excerpt }

/** A new post shares the Blog's picture until it has one of its own. */
export const shareId = (id: string) => (id in LOOK ? `blog-${id}` : 'blog')

export const TOPICS = [['all', 'Everything'], ['data-analysis', 'Data analysis'], ['data-engineering', 'Data engineering'], ['software-engineering', 'Software engineering'], ['hackathon', 'Hackathons'], ['random', 'Random']] as const
