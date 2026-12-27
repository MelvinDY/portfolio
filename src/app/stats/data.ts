"use client"

import { useEffect, useState } from 'react'
import { countryName, type SqlMeta } from './format'

type Count = { x: string; y: number }
type StatsData = {
  configured: boolean; error?: string; countryCount?: number
  totals?: { views: number; visitors: number }
  series?: { t: string; views: number }[]; heatmap?: { dow: number; hour: number; views: number }[]
  pages?: Count[]; referrers?: Count[]; countries?: Count[]; devices?: Count[]; sqlLog?: SqlMeta[]
}

export const RANGES = [['24h', '24 hours'], ['7d', '7 days'], ['30d', '30 days'], ['90d', '90 days']] as const
export type Range = (typeof RANGES)[number][0]
export type Row = { name: string; n: number }
export type Cut = { rows: Row[]; of: number; unit: 'views' | 'visitors'; sql: string[]; lead?: string }

const PAGES: Record<string, string> = { '/': 'Home', '/projects/all': 'All projects', '/projects/data': 'Data projects', '/projects/software': 'Software projects', '/projects/data/youtube': 'YouTube Trending', '/projects/data/grocery': 'Woolworths vs Coles', '/projects/data/labour-market': 'Labour Market', '/projects/data/saas': 'SaaS Revenue', '/blog': 'Blog', '/about': 'About', '/resume': 'Resume', '/stats': 'This page', '/privacy': 'Privacy' }
export const pageName = (p: string) => PAGES[p.startsWith('/blog/') ? '/blog' : p] ?? (p.split('/').pop() || p).replaceAll('-', ' ').replace(/^./, c => c.toUpperCase())
const SITES: Record<string, string> = { direct: 'No link recorded', 'google.com': 'Google', 'bing.com': 'Bing', 'duckduckgo.com': 'DuckDuckGo', 'l.instagram.com': 'Instagram', 'instagram.com': 'Instagram', 'search.brave.com': 'Brave Search', 'linkedin.com': 'LinkedIn', 'github.com': 'GitHub' }
const DEVICES: Record<string, string> = { desktop: 'Computer', mobile: 'Phone', tablet: 'Tablet' }
export const siteName = (s: string) => SITES[s] ?? s
export const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`

export type Stats = {
  range: Range; views: number; visitors: number; places: number
  days: { name: string; short: string; n: number }[]; hours: number[]
  pages: Cut; countries: Cut; sites: Cut; devices: Cut; sql: Map<string, SqlMeta>
}
/** The list the server cuts short, with whatever it left out put back as one last row. */
const cut = (list: { x: string; y: number }[] | undefined, name: (x: string) => string, of: number, unit: Cut['unit'], sql: string[]): Cut => {
  const sums = new Map<string, number>()
  list?.forEach(r => sums.set(name(r.x), (sums.get(name(r.x)) ?? 0) + r.y)) // every post counts as Blog
  const rows = [...sums].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n), rest = of - rows.reduce((a, r) => a + r.n, 0)
  return { rows: rest > 0 ? [...rows, { name: 'Everything else', n: rest }] : rows, of, unit, sql }
}
function shape(range: Range, d: StatsData): Stats {
  const views = d.totals?.views ?? 0, visitors = d.totals?.visitors ?? 0, hours = Array<number>(24).fill(0)
  d.heatmap?.forEach(c => { hours[c.hour] += c.views })
  return {
    range, views, visitors, places: d.countryCount ?? 0, hours,
    days: (d.series ?? []).map(p => {
      const at = new Date(range === '24h' ? p.t : `${p.t}T00:00`)
      return range === '24h' ? { name: `${at.toLocaleDateString('en-AU', { weekday: 'short' })} ${hourName(at.getHours())}`, short: hourName(at.getHours()), n: p.views }
        : { name: at.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }), short: at.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }), n: p.views }
    }),
    pages: { ...cut(d.pages, pageName, views, 'views', ['pages']), lead: 'Home' }, countries: cut(d.countries, countryName, visitors, 'visitors', ['countries', 'countryCount']),
    sites: cut(d.referrers, siteName, visitors, 'visitors', ['referrers']), devices: cut(d.devices, x => DEVICES[x] ?? x, visitors, 'visitors', ['devices']),
    sql: new Map((d.sqlLog ?? []).flatMap(q => (q.id ? [[q.id, q] as const] : []))),
  }
}

/** Keeps the last good figures on screen while the next ones load. */
export function useStats() {
  const [range, setRange] = useState<Range>('30d')
  const [stats, setStats] = useState<Stats>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const stop = new AbortController()
    fetch(`/api/stats?range=${range}`, { signal: stop.signal }).then(r => r.json()).then((d: StatsData) => {
      if (!d.configured || d.error || !d.totals) throw new Error(d.error)
      setFailed(false); setStats(shape(range, d))
    }).catch(() => { if (!stop.signal.aborted) setFailed(true) })
    return () => stop.abort()
  }, [range])
  return { range, setRange, stats, failed, waiting: !failed && stats?.range !== range }
}
const most = <T extends { n: number }>(rows: T[]) => rows.reduce((a, b) => (b.n > a.n ? b : a), rows[0])
/** The row to talk about: the one asked for, or else the biggest named one. The leftovers never win. */
export const top = (c: Cut) => c.rows.find(r => r.name === c.lead) ?? most(c.rows.filter(r => r.name !== 'Everything else'))
export const busiest = (hours: number[]) => hours.indexOf(Math.max(...hours))
export const span = (r: Range) => `the last ${RANGES.find(x => x[0] === r)![1]}`
