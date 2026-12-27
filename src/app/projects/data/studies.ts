import type { Palette } from '../../components/hero/liquid'

/** Every figure here comes from the case studies in src/app/data/case-*.ts. Nothing is rounded up. */
export type StudyId = 'labour-market' | 'youtube' | 'grocery' | 'saas'
export type Study = {
  id: StudyId; name: string; story: string; from: string; href: string; code: string
  on: Palette; seed: number
  /** What the case study asks before it tells: the question, the slider's end and the answer. */
  ask: string; unit: string; top: number; answer: number
}

export const STUDIES: Study[] = [
  {
    id: 'labour-market', name: 'Labour Market',
    story: 'The gap between men and women in full-time work is closing, and the reason changed. From 2000 to 2017 it barely moved. Since then it has closed by 6 points, mostly because more women work full-time.',
    from: 'Live data from the Australian Bureau of Statistics',
    href: '/projects/data/labour-market', code: 'https://github.com/MelvinDY/aus_job_dashboard',
    on: ['#F7A06B', '#FBC49C', '#FFE0C7', '#F58A62', '#FFF1E4'], seed: 3.4,
    ask: 'Of every 100 Australian women with a job, how many work full-time?', unit: 'women', top: 100, answer: 57,
  },
  {
    id: 'youtube', name: 'YouTube Trending',
    story: 'A typical video lasts about 38 hours on the Trending page. How fast it takes off in the first two hours says more about how long it stays than how many subscribers the channel has.',
    from: '40,000 trending videos from ten regions',
    href: '/projects/data/youtube', code: 'https://github.com/MelvinDY/youtube-trending-pipeline',
    on: ['#F29DB2', '#F8C6D0', '#FBDDD6', '#E98BA8', '#FEF0F1'], seed: 6.1,
    ask: 'How many hours does a typical video stay on YouTube’s Trending page?', unit: 'hours', top: 120, answer: 38,
  },
  {
    id: 'grocery', name: 'Woolworths vs Coles',
    story: 'I matched identical products at both supermarkets. In the pantry aisle, 62.5% of them cost exactly the same. In household it is 7.1%, and the prices sit $8.62 apart on average.',
    from: '128 matched products on 23 August 2026, and three years of price history',
    href: '/projects/data/grocery', code: 'https://github.com/MelvinDY/woolworths-vs-coles-analytics',
    on: ['#FAD05A', '#FDE28F', '#FFF0C2', '#F6BE4B', '#FFF9E6'], seed: 1.7,
    ask: 'Of every 100 household products sold at both Woolworths and Coles, how many cost exactly the same?', unit: 'products', top: 100, answer: 7,
  },
  {
    id: 'saas', name: 'SaaS Revenue',
    story: 'Revenue looked healthy until I followed each month’s new customers. Of the people who joined on a discount in June 2024, 37% were still there at month six. For the months either side of the offer it was about 75%.',
    from: 'Practice data from a generator I wrote, not a real company',
    href: '/projects/data/saas', code: 'https://github.com/MelvinDY/saas-sales-analytics',
    on: ['#9AA8F2', '#BFC9FA', '#DDE0FB', '#8A97EC', '#F0F1FE'], seed: 4.8,
    ask: '100 customers join on a discount. How many are still there after six months?', unit: 'customers', top: 100, answer: 37,
  },
]

export const AISLES: [string, number, number][] = [['Pantry', 62.5, 1.36], ['Dairy', 53.3, .77], ['Snacks', 47.4, 1.54], ['Personal care', 40, 2.63], ['Frozen', 37.5, .95], ['Produce', 30, .78], ['Drinks', 9.1, .54], ['Household', 7.1, 8.62]]
/** Closed gaps between the two shops, by how many days they lasted. 42,674 in all. */
export const LASTED: [string, number][] = [['1 to 4', 2516], ['5', 2034], ['6', 1682], ['7', 28839], ['8', 1127], ['9', 1157], ['10 to 13', 1544], ['14', 2076], ['15+', 1699]]
export const COHORTS: [string, number, boolean][] = [['March', 79, false], ['April', 75, false], ['May', 49, true], ['June', 37, true], ['July', 43, true], ['August', 74, false]]
export const TIERS: [string, number][] = [['Pro', 103], ['Enterprise', 90], ['Basic', 68]]
export const SIGNALS: [string, number][] = [['Speed in the first 2 hours', .31], ['Number in the title', .24], ['Face in the thumbnail', .21], ['Category', .17], ['Posted 2 to 4pm', .13], ['Subscriber count', .06], ['Video length', .03]]
/** Hours since posting, and how fast views arrive compared with the fastest point. */
export const LIFE: [number, number][] = [[0, .12], [.12, .62], [.24, 1], [.36, .88], [.48, .72], [.6, .55], [.72, .4], [.84, .26], [1, .16]].map(([x, y]) => [x * 48, y])
