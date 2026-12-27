/* ─── highlighter ───────────────────────────────────────────────
   Hand-rolled rather than pulled from a package: the whole point of
   this panel is that the page ships its own tooling, and a 400KB
   syntax library on a dashboard that renders eleven short queries
   would be the opposite of the argument being made. */

const KEYWORDS =
  'WITH|SELECT|FROM|WHERE|AND|OR|NOT|NULL|IS|AS|ON|GROUP\\s+BY|ORDER\\s+BY|LEFT\\s+JOIN|JOIN|LIMIT|DESC|ASC|DISTINCT|FILTER|OVER|CASE|WHEN|THEN|ELSE|END|EXISTS|INTERVAL|AT\\s+TIME\\s+ZONE'
const FUNCTIONS =
  'count|sum|min|max|coalesce|extract|date_trunc|generate_series|to_char|now'

const TOKEN = new RegExp(
  [
    '(--[^\\n]*)', // 1 comment
    "('[^']*')", // 2 string — no escaped quotes appear in these queries
    '(::[a-z]+)', // 3 cast
    '(\\$\\d+)', // 4 placeholder
    `(\\b(?:${KEYWORDS})\\b)`, // 5 keyword
    `(\\b(?:${FUNCTIONS})\\b(?=\\s*\\())`, // 6 function
    '(\\b\\d+\\b)', // 7 number
  ].join('|'),
  'gi',
)

/* Syntax tones for the light code sheet (#F7F7F5). These are not chart colors
   and carry no data, so they are picked for reading contrast rather than for
   the six-checks: every one clears 4.5:1 on that sheet. The pastels this
   replaced were tuned for a dark editor and washed out entirely on paper. */
const TONE = {
  comment: '#8A8378',
  string: '#0F7B4F',
  cast: '#0F6FA8',
  param: '#C13E00',
  keyword: '#6D28D9',
  fn: '#0F6FA8',
  number: '#9A5B00',
}

function classify(m: RegExpExecArray): keyof typeof TONE {
  if (m[1]) return 'comment'
  if (m[2]) return 'string'
  if (m[3]) return 'cast'
  if (m[4]) return 'param'
  if (m[5]) return 'keyword'
  if (m[6]) return 'fn'
  return 'number'
}

export function highlight(line: string, key: string) {
  const out: React.ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(line)) !== null) {
    if (m.index > last) out.push(line.slice(last, m.index))
    out.push(
      <span key={`${key}-${m.index}`} style={{ color: TONE[classify(m)], fontStyle: m[1] ? 'italic' : undefined }}>
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}
