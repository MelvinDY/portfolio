import type { Metadata } from 'next'
import { sharePicture } from '@/app/lib/site'
import { sections, identity } from '../data/privacy'
import Privacy from './privacy'

export const metadata: Metadata = {
  title: 'Privacy',
  description:
    'How this site handles analytics and contact data: no cookies, nine stored fields, a visitor id that rotates daily, and a public dashboard showing the result.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    title: 'Privacy, Melvin Darial Yogiana',
    description:
      'How this site handles analytics and contact data: no cookies, nine stored fields, a visitor id that rotates daily, and a public dashboard showing the result.',
    url: '/privacy',
    images: sharePicture('privacy', 'Privacy on Melvin Yogiana’s site'),
  },
}

/**
 * Written as the questions people actually arrive with. Every heading is a
 * question in the reader's words and every answer opens with the word that
 * resolves it, so someone can scan the list, find theirs and stop.
 */

/** Question wording per section, keyed by id. Kept beside the layout because
 *  it is phrasing rather than content, and it only makes sense here. */
const QUESTION: Record<string, string> = {
  'live-feed': 'Can other people see my visit?',
  'contact-form': 'What happens if I message you?',
  chat: 'What happens if I use the chat box?',
  storage: 'Are you storing anything on my device?',
  selling: 'Are you selling any of this?',
  security: 'Is it secure?',
  changes: 'What if this policy changes?',
}

export type Item = {
  q: string
  a: string[]
  fields?: boolean
  processors?: boolean
}

const QA: Item[] = [
  {
    q: 'Do you use cookies?',
    a: ['No. Not one. There is no consent banner on this site because there is nothing to consent to.'],
  },
  { q: 'So how do you count visitors?', a: identity.body },
  {
    q: 'What exactly gets recorded?',
    a: ['Nine fields per pageview and the time it happened, and that is the whole list. No scroll depth, no mouse movement, no session recording.'],
    fields: true,
  },
  {
    q: 'Who else gets to see it?',
    a: [
      'Four companies, because the site has to run somewhere and email has to be delivered by someone.',
      'And everyone. The dashboard at /stats is public, on purpose — it is the honest version of showing my work. The next question covers what that actually puts on screen.',
    ],
    processors: true,
  },
  ...sections.map(s => ({ q: QUESTION[s.id] ?? s.title, a: s.body })),
]

export default function PrivacyPage() {
  return <Privacy items={QA} />
}
