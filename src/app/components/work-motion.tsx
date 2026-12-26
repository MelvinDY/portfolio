import gsap from 'gsap'
import { MEN, WOMEN } from '../data/full-time-rates'

type Q = (selector: string) => SVGElement[]
export type Piece = { h: number; bg: string; art: React.ReactNode; /** A still that makes sense on its own, 0 to 1. */ pose: number; play: (tl: gsap.core.Timeline, q: Q) => void }

const INK = '#1d1d1f'
const range = (n: number) => [...Array(n).keys()]
/** The same shuffle every time, so server and browser agree. */
const shuffled = (n: number, seed: number) => range(n).map(i => [Math.sin(i * 127.1 + seed * 311.7) * 43758.5 % 1, i]).sort((a, b) => a[0] - b[0]).map(x => x[1])
const count = (tl: gsap.core.Timeline, el: Element, from: number, to: number, at: number | string, duration: number, ease = 'none', print = (v: number) => `${Math.round(v)}`) => {
  const o = { v: from }
  tl.fromTo(o, { v: from }, { v: to, duration, ease, immediateRender: false, onUpdate: () => { el.textContent = print(o.v) } }, at)
}
const big = { fontWeight: 600, letterSpacing: '-.05em' } as const

/* Labour Market: two rates cross fifty years, with the year ticking in the gap between them. */
const LX = (i: number) => 40 + i * 15, LY = (r: number) => 540 - (r - 50) * 9.2
const path = (r: number[]) => r.map((v, i) => `${i ? 'L' : 'M'}${LX(i)} ${LY(v).toFixed(1)}`).join('')
const T = 39 // 2017
const labour: Piece = {
  h: 576, bg: 'linear-gradient(150deg, #F58A4B, #E5561F)', pose: .72,
  art: <>
    <clipPath id="wm-l"><rect className="clip" x="0" y="0" width="800" height="576" /></clipPath>
    <text className="year" x="56" y="352" fontSize="150" fill="#fff" style={{ ...big, fontVariantNumeric: 'tabular-nums' }}>2026</text>
    <g clipPath="url(#wm-l)" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
      <path d={path(MEN)} stroke="#FFD3B8" /><path d={path(WOMEN)} stroke="#fff" />
    </g>
    <circle className="ring" cx={LX(T)} cy={LY(WOMEN[T])} r="20" fill="none" stroke="#fff" strokeWidth="5" />
    <circle className="dot" cx={LX(T)} cy={LY(WOMEN[T])} r="19" fill={INK} stroke="#fff" strokeWidth="7" />
  </>,
  play: (tl, q) => {
    const [clip] = q('.clip'), [year] = q('.year'), dot = q('.dot'), ring = q('.ring')
    tl.set(clip, { attr: { x: 0, width: 30 } }).set([dot, ring], { scale: 0, opacity: 1, transformOrigin: '50% 50%' }, 0).set(year, { opacity: 1 }, 0)
      .to(clip, { attr: { width: LX(T) }, duration: 3, ease: 'sine.inOut' }, .2)
    count(tl, year, 1978, 2017, .2, 3, 'sine.inOut')
    tl.to(dot, { scale: 1, duration: .5, ease: 'back.out(3)' }, 3.15).fromTo(ring, { scale: .6, opacity: 1 }, { scale: 4, opacity: 0, duration: .9, ease: 'power2.out' }, 3.2)
      .to(clip, { attr: { width: 800 }, duration: 1.1, ease: 'power2.inOut' }, 4)
    count(tl, year, 2017, 2026, 4, 1.1, 'power2.inOut')
    tl.to(dot, { scale: 0, duration: .3, ease: 'back.in(2)' }, 6.6).to(clip, { attr: { x: 800, width: 0 }, duration: .8, ease: 'power3.in' }, 6.4).to(year, { opacity: 0, duration: .3 }, 6.9)
  },
}

/* YouTube Trending: one video climbs the board, holds first place, and drops off at 38 hours. */
const VW = 224, VH = 138, slot = (n: number) => ({ x: 44 + (n % 3) * (VW + 20), y: 48 + Math.floor(n / 3) * (VH + 20) })
const youtube: Piece = {
  h: 864, bg: 'linear-gradient(160deg, #F9D5DC, #F0A3B5)', pose: .69,
  art: <>
    {range(9).map(n => (
      <g key={n} className={n === 8 ? 'vid star' : 'vid'} transform={`translate(${slot(n).x} ${slot(n).y})`}>
        <rect width={VW} height={VH} rx="24" fill={n === 8 ? '#E3203B' : '#fff'} opacity={n === 8 ? 1 : .62} />
        <path d={`M${VW / 2 - 17} ${VH / 2 - 25}l42 25-42 25z`} fill={n === 8 ? '#fff' : '#F0A3B5'} stroke={n === 8 ? '#fff' : '#F0A3B5'} strokeWidth="8" strokeLinejoin="round" />
      </g>
    ))}
    <text x="40" y="792" fontSize="250" fill={INK} style={{ ...big, fontVariantNumeric: 'tabular-nums' }}><tspan className="hrs">38</tspan><tspan fontSize="84" dx="14" style={{ letterSpacing: '-.03em' }}>hrs</tspan></text>
  </>,
  play: (tl, q) => {
    const vids = q('.vid'), star = vids[8], rest = vids.slice(0, 8), [hrs] = q('.hrs')
    rest.forEach((v, n) => tl.set(v, { ...slot(n), scale: 1, rotation: 0, opacity: 1, transformOrigin: '50% 50%' }, 0))
    tl.set(star, { ...slot(8), scale: 0, rotation: 0, opacity: 1, transformOrigin: '50% 50%' }, 0).to(star, { scale: 1, duration: .5, ease: 'back.out(2)' }, .2)
    count(tl, hrs, 0, 38, .4, 4.6)
    let pos = 8
    ;[5, 2, 0].forEach((to, k) => { // each jump pushes the ones it passes back a place
      const t = .7 + k * .5
      tl.to(star, { ...slot(to), duration: .5, ease: 'power3.inOut' }, t).to(star, { scale: 1.14, duration: .25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, t)
      for (let n = to; n < pos; n++) tl.to(rest[n], { ...slot(n + 1), duration: .5, ease: 'power3.inOut' }, t)
      pos = to
    })
    tl.to(star, { scale: 1.1, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.5)
      .to(star, { rotation: 7, duration: .12, yoyo: true, repeat: 5 }, 4.5)
      .to(star, { y: 980, rotation: 38, duration: .9, ease: 'power2.in' }, 5.2)
    rest.forEach((v, n) => tl.to(v, { ...slot(n), duration: .55, ease: 'back.out(1.3)' }, 5.75 + n * .05))
    tl.to({}, { duration: .5 })
  },
}

/* Woolworths vs Coles: 56 pairs of prices. A pair closes when both shops charge the same. 35 is 62.5%, 4 is 7.1%. */
const PANTRY = new Set(shuffled(56, 1).slice(0, 35)), HOUSE = new Set(shuffled(56, 5).slice(0, 4))
const grocery: Piece = {
  h: 688, bg: 'linear-gradient(150deg, #FFDD66, #F8BE22)', pose: .3,
  art: <>
    {range(56).map(n => (
      <g key={n} transform={`translate(${97 + (n % 8) * 86.5} ${72 + Math.floor(n / 8) * 62})`}>
        <path className="wool" d="M0-23a23 23 0 0 0 0 46z" fill="#12834A" /><path className="coles" d="M0-23a23 23 0 0 1 0 46z" fill="#DE2B1F" />
      </g>
    ))}
    <text className="aisle" x="48" y="618" fontSize="76" fill={INK} style={{ ...big, letterSpacing: '-.04em' }}>Pantry</text>
    <text className="rate" x="752" y="618" textAnchor="end" fontSize="118" fill={INK} style={{ ...big, letterSpacing: '-.04em', fontVariantNumeric: 'tabular-nums', fontKerning: 'none' }}>62.5%</text>
  </>,
  play: (tl, q) => {
    const wool = q('.wool'), coles = q('.coles'), [aisle] = q('.aisle'), [rate] = q('.rate'), one = (v: number) => `${v.toFixed(1)}%`
    const close = (set: Set<number>, was: Set<number> | null, t: number) => range(56).forEach(n => {
      if (was && was.has(n) === set.has(n)) return
      const at = t + (n % 8 + Math.floor(n / 8)) * .05, shut = set.has(n), o = { duration: .55, ease: shut ? 'back.out(2.2)' : 'power3.out' }
      tl.to(wool[n], { x: shut ? .7 : -7, y: shut ? 0 : 7, fill: shut ? INK : '#12834A', ...o }, at).to(coles[n], { x: shut ? -.7 : 7, y: shut ? 0 : -7, fill: shut ? INK : '#DE2B1F', ...o }, at)
    })
    tl.set(wool, { x: -7, y: 7, fill: '#12834A' }).set(coles, { x: 7, y: -7, fill: '#DE2B1F' }, 0).set(aisle, { textContent: 'Pantry', opacity: 1, y: 0 }, 0).set(rate, { opacity: 1 }, 0)
    close(PANTRY, null, .4); count(tl, rate, 0, 62.5, .4, 1.1, 'power2.out', one)
    tl.to(aisle, { opacity: 0, y: -20, duration: .2 }, 3.4).set(aisle, { textContent: 'Household', y: 24 }, 3.6).to(aisle, { opacity: 1, y: 0, duration: .3 }, 3.62)
    close(HOUSE, PANTRY, 3.5); count(tl, rate, 62.5, 7.1, 3.5, 1.1, 'power2.out', one)
    close(new Set(), HOUSE, 6.6); tl.to([aisle, rate], { opacity: 0, duration: .3 }, 6.9).to({}, { duration: .3 })
  },
}

/* SaaS Revenue: a hundred customers, and the 37 still there at month six. */
const LEFT = shuffled(100, 3).slice(0, 63)
const saas: Piece = {
  h: 496, bg: 'linear-gradient(150deg, #6F7FEA, #3E4BC4)', pose: .75,
  art: <>
    {range(100).map(n => <circle key={n} className="who" cx={62 + (n % 20) * 35.6} cy={64 + Math.floor(n / 20) * 38} r="13" fill="#fff" />)}
    <text x="44" y="440" fontSize="190" fill="#fff" style={{ ...big, fontVariantNumeric: 'tabular-nums' }}><tspan className="left">37</tspan></text>
    <text className="note" x="756" y="438" textAnchor="end" fontSize="42" fontWeight="500" fill="#fff" style={{ letterSpacing: '-.02em' }}>still here at month six</text>
  </>,
  play: (tl, q) => {
    const who = q('.who'), [left] = q('.left'), note = q('.note'), gone = LEFT.map(n => who[n]), stay = who.filter(w => !gone.includes(w))
    tl.set(who, { y: 0, x: 0, scale: 0, opacity: 1, transformOrigin: '50% 50%' }).set(left, { textContent: '100' }, 0).set(note, { opacity: 0 }, 0)
      .to(who, { scale: 1, duration: .45, ease: 'back.out(2.5)', stagger: { each: .006, from: 'start' } }, .1)
    gone.forEach((g, k) => tl.to(g, { y: 520, x: (k % 5 - 2) * 16, duration: .9, ease: 'power2.in' }, 1.7 + k * .035))
    count(tl, left, 100, 37, 2, 2.4)
    tl.to(note, { opacity: 1, duration: .4 }, 4.5).to(stay, { y: -11, duration: .22, yoyo: true, repeat: 1, ease: 'sine.out', stagger: .012 }, 4.6)
      .to(stay, { scale: 0, duration: .3, ease: 'back.in(2)', stagger: .006 }, 7).to(note, { opacity: 0, duration: .3 }, 7)
  },
}

/* Rate My Accom: a street goes up, the lights come on, one home gets its stars. */
const TOWERS = [[34, 330, 138], [182, 480, 128], [320, 610, 164], [494, 420, 130], [634, 540, 134]]
const STAR = 'M0-44 13-14 45-11 21 11 28 43 0 26-28 43-21 11-45-11-13-14z'
const accom: Piece = {
  h: 976, bg: 'linear-gradient(170deg, #3D63FF, #1531E8)', pose: .7,
  art: <>
    {TOWERS.map(([x, h, w], t) => (
      <g key={t} className="tower">
        <rect x={x} y={976 - h} width={w} height={h + 80} rx="16" fill={t === 2 ? '#fff' : t % 2 ? '#7F9BFF' : '#A9BDFF'} />
        {range(Math.floor((h - 40) / 66) * 2).map(n => <rect key={n} className={`win${t === 2 ? ' home' : ''}`} x={x + w / 2 - 41 + (n % 2) * 46} y={976 - h + 34 + Math.floor(n / 2) * 66} width="36" height="42" rx="7" fill={t === 2 ? '#1531E8' : '#fff'} />)}
      </g>
    ))}
    <g className="pin"><path d="M402 346c-34-44-62-72-62-108a62 62 0 0 1 124 0c0 36-28 64-62 108z" fill={INK} /><circle cx="402" cy="238" r="24" fill="#fff" /></g>
    {range(5).map(n => <path key={n} className="star" transform={`translate(${152 + n * 124} 104)`} d={STAR} fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />)}
  </>,
  play: (tl, q) => {
    const towers = q('.tower'), wins = q('.win'), pin = q('.pin'), stars = q('.star')
    tl.set(towers, { y: 720 }).set(wins, { opacity: .16 }, 0).set(pin, { y: -420, opacity: 1 }, 0).set(stars, { scale: 0, rotation: -70, transformOrigin: '50% 50%' }, 0)
      .to(towers, { y: 0, duration: .9, ease: 'back.out(1.15)', stagger: .11 }, .1)
      .to(shuffled(wins.length, 2).map(n => wins[n]), { opacity: 1, duration: .12, stagger: .035 }, 1.1)
      .to(pin, { y: 0, duration: .75, ease: 'bounce.out' }, 2.5)
      .to(towers[2], { y: 14, duration: .1, yoyo: true, repeat: 1 }, 2.76)
      .to(stars, { scale: 1, rotation: 0, duration: .55, ease: 'back.out(2.4)', stagger: .13 }, 3.3)
      .to(stars, { y: '-=18', duration: .2, yoyo: true, repeat: 1, ease: 'sine.out', stagger: .07 }, 4.7)
      .to(stars, { scale: 0, duration: .3, ease: 'back.in(2)', stagger: .04 }, 6.6).to(pin, { y: -420, duration: .45, ease: 'power2.in' }, 6.7)
      .to(towers, { y: 720, duration: .55, ease: 'power3.in', stagger: .06 }, 6.9)
  },
}

/* Podium: a spoken answer becomes written words. Same 17 marks, first a voice, then three lines of text. */
const VOICE = [70, 130, 210, 150, 260, 340, 220, 300, 380, 280, 350, 230, 310, 180, 240, 120, 80]
const WORDS = [[0, 0, 96], [112, 0, 150], [278, 0, 60], [354, 0, 176], [546, 0, 84], [646, 0, 54], [0, 1, 140], [156, 1, 70], [242, 1, 196], [454, 1, 110], [580, 1, 120], [0, 2, 60], [76, 2, 172], [264, 2, 88], [368, 2, 130], [0, 3, 0], [0, 3, 0]]
const podium: Piece = {
  h: 528, bg: 'linear-gradient(150deg, #DDF29B, #A9DB6A)', pose: .72,
  art: <>
    {VOICE.map((v, n) => <rect key={n} className="bar" x={56 + n * 41.5} y={264 - v / 2} width="24" height={v} rx="12" fill="#17301C" />)}
    <rect className="caret" x="566" y="334" width="8" height="58" rx="4" fill="#17301C" />
  </>,
  play: (tl, q) => {
    const bars = q('.bar'), caret = q('.caret')
    tl.set(caret, { opacity: 0 }).set(bars, { opacity: 1, scaleY: 1, transformOrigin: '50% 50%' }, 0)
    bars.forEach((b, n) => {
      const v = VOICE[n], [x, line, w] = WORDS[n], voice = { x: 56 + n * 41.5, y: 264 - v / 2, width: 24, height: v }
      tl.set(b, { attr: { ...voice, y: 252, height: 24 } }, 0).to(b, { attr: voice, duration: .5, ease: 'back.out(2)' }, .1 + n * .035)
      range(5).forEach(k => tl.to(b, { scaleY: .32 + Math.abs(Math.sin(n * 1.9 + k * 2.3)) * .95, duration: .36, ease: 'sine.inOut' }, .95 + k * .36))
      tl.to(b, { scaleY: 1, attr: { ...voice, y: 252, height: 24 }, duration: .3, ease: 'power2.in' }, 2.8)
      if (w) tl.to(b, { attr: { x: 50 + x, y: 146 + line * 100, width: w, height: 34 }, duration: .6, ease: 'expo.out' }, 3.15 + n * .06)
      else tl.to(b, { opacity: 0, duration: .2 }, 3.1)
    })
    tl.to(caret, { opacity: 1, duration: .01 }, 4.5).to(caret, { opacity: 0, duration: .01, repeat: 5, yoyo: true, repeatDelay: .3 }, 4.8)
      .set(caret, { opacity: 0 }, 7)
    bars.forEach((b, n) => tl.to(b, { opacity: 1, attr: { x: 56 + n * 41.5, y: 252, width: 24, height: 24 }, duration: .5, ease: 'expo.inOut' }, 7 + n * .012))
  },
}

/* Research Dashboard: a loose pile of papers deals itself into a sheet, then sorts by rating. */
const TAGS = [2, 0, 1, 0, 2, 1, 1, 2, 0, 2, 1, 0], TAG = ['#5140D6', '#F0672F', '#B9B4F2']
const SORTED = [0, 1, 2].flatMap(t => TAGS.flatMap((x, i) => x === t ? [i] : []))
const cell = (n: number) => ({ x: 64 + (n % 4) * 176, y: 60 + Math.floor(n / 4) * 236 })
const research: Piece = {
  h: 800, bg: 'linear-gradient(150deg, #FFDCC4, #FFB996)', pose: .8,
  art: TAGS.map((t, n) => (
    <g key={n} className="paper" transform={`translate(${cell(n).x} ${cell(n).y})`}>
      <rect width="144" height="206" rx="18" fill="#fff" /><rect x="18" y="20" width="60" height="60" rx="14" fill={TAG[t]} />
      <rect x="18" y="104" width="108" height="13" rx="6.5" fill="#E4E1E6" /><rect x="18" y="132" width="86" height="13" rx="6.5" fill="#E4E1E6" /><rect x="18" y="160" width="98" height="13" rx="6.5" fill="#E4E1E6" />
    </g>
  )),
  play: (tl, q) => {
    const p = q('.paper'), pile = (n: number) => ({ x: 328 + Math.sin(n * 2.4) * 30, y: 297 + Math.cos(n * 1.7) * 24, rotation: Math.sin(n * 5.1) * 22 })
    p.forEach((el, n) => {
      tl.set(el, { ...pile(n), scale: 1.25, transformOrigin: '50% 50%' }, 0)
        .to(el, { ...cell(n), rotation: 0, scale: 1, duration: .75, ease: 'back.out(1.2)' }, .7 + (11 - n) * .07)
      const to = SORTED.indexOf(n)
      tl.to(el, { ...cell(to), duration: .8, ease: 'expo.inOut' }, 3 + to * .04).to(el, { scale: .86, duration: .4, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3 + to * .04)
        .to(el, { ...pile(n), scale: 1.25, duration: .7, ease: 'expo.inOut' }, 6.2 + n * .03)
    })
    q('.paper > rect:nth-child(2)').forEach((r, n) => tl.to(r, { scale: 1.22, transformOrigin: '50% 50%', duration: .2, yoyo: true, repeat: 1 }, 4.5 + SORTED.indexOf(n) * .06))
  },
}

/* Peersuade: two sides argue in pixels, five voters pick one. */
const U = 18
const Pixels = ({ map, x, y, fill, u = U, className }: { map: string[]; x: number; y: number; fill: string; u?: number; className?: string }) => (
  <path className={className} fill={fill} d={map.flatMap((r, j) => [...r].flatMap((c, i) => c === '#' ? [`M${x + i * u} ${y + j * u}h${u}v${u}h${-u}z`] : [])).join('')} />
)
const BUBBLE = ['..###########..', '.#############.', '###############', '###############', '###############', '###############', '###############', '###############', '.#############.', '..###########..', '..###..........', '..##...........', '..#............']
const FLIP = BUBBLE.map(r => [...r].reverse().join(''))
const BANG = ['##', '##', '##', '##', '..', '##'], ASK = ['.###.', '#...#', '...#.', '..#..', '.....', '..#..']
const FACE = ['.######.', '########', '##.##.##', '##.##.##', '########', '##....##', '########', '.######.']
const CROWN = ['#...#...#', '##.###.##', '#########', '#########']
const VOTES = [0, 1, 1, 0, 1], SIDE = ['#FFD21F', '#1DF08B']
const peersuade: Piece = {
  h: 758, bg: '#7A5CFF', pose: .8,
  art: <g shapeRendering="crispEdges">
    {range(70).map(n => <rect key={n} x={34 + (n % 10) * 80} y={34 + Math.floor(n / 10) * 110} width="8" height="8" fill="#957CFF" />)}
    <g className="a"><Pixels map={BUBBLE} x={90 - 12} y={150 + 12} fill="#2B1A70" /><Pixels map={BUBBLE} x={90} y={150} fill={SIDE[0]} /><Pixels map={ASK} x={180} y={186} fill="#2B1A70" /></g>
    <g className="b"><Pixels map={FLIP} x={440 + 12} y={150 + 12} fill="#2B1A70" /><Pixels map={FLIP} x={440} y={150} fill={SIDE[1]} /><Pixels map={BANG} x={557} y={186} fill="#2B1A70" /></g>
    <Pixels className="crown" map={CROWN} x={494} y={62} fill="#fff" />
    {VOTES.map((v, n) => <g key={n} className="voter"><Pixels map={FACE} x={76 + n * 134} y={536} u={14} fill="#B9A9FF" /><Pixels className="vote" map={FACE} x={76 + n * 134} y={536} u={14} fill={SIDE[v]} /></g>)}
  </g>,
  play: (tl, q) => {
    const a = q('.a'), b = q('.b'), crown = q('.crown'), votes = q('.vote'), voters = q('.voter'), px = (n: number) => `steps(${n})`
    tl.set(a, { x: -540, y: 0 }).set(b, { x: 540, y: 0 }, 0).set(crown, { y: -200 }, 0).set(votes, { opacity: 0 }, 0).set(voters, { y: 0 }, 0)
      .to(a, { x: 0, duration: .5, ease: px(8) }, .2).to(b, { x: 0, duration: .5, ease: px(8) }, .7)
    range(3).forEach(k => tl.to(a, { x: 36, y: -18, duration: .16, ease: px(2), yoyo: true, repeat: 1 }, 1.5 + k * .7).to(b, { x: -36, y: -18, duration: .16, ease: px(2), yoyo: true, repeat: 1 }, 1.85 + k * .7))
    VOTES.forEach((v, n) => tl.set(votes[n], { opacity: 1 }, 3.8 + n * .38).to(voters[n], { y: -28, duration: .14, ease: px(2), yoyo: true, repeat: 1 }, 3.8 + n * .38))
    tl.to(crown, { y: 0, duration: .5, ease: px(7) }, 5.9).to(b, { y: -36, duration: .2, ease: px(2), yoyo: true, repeat: 3 }, 6.4).to(a, { y: 640, duration: .6, ease: px(9) }, 6.4)
      .to(b, { x: 540, duration: .5, ease: px(8) }, 8.2).to(crown, { y: -200, duration: .4, ease: px(6) }, 8.2).set(votes, { opacity: 0 }, 8.5)
  },
}

export const PIECES = { labour, youtube, grocery, saas, accom, podium, research, peersuade }
