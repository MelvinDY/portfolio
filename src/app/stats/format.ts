export const fmt = (n: number) => n.toLocaleString('en-AU')

export function countryName(code: string) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** Compact relative age for the latest visits: 8s / 4m / 2h. */
export function ago(seconds: number) {
  if (seconds < 10) return 'now'
  if (seconds < 60) return `${Math.floor(seconds)}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  return `${Math.floor(seconds / 3600)}h`
}

/** One SQL statement as the API reports it. */
export interface SqlMeta {
  id?: string
  title?: string
  note?: string
  text: string
  params: unknown[]
  ms?: number
  rowCount?: number
}
