import score from '../score.mjs'

const beats = (a, b) => Array.from({ length: Math.ceil((b - a) * 2) }, (_, i) => a + i / 2)
score({
  chords: [[50, 57, 60, 65], [46, 53, 57, 62], [53, 57, 60, 65], [48, 55, 60, 64]], // Dm7, Bbmaj7, F, C
  kicks: [...beats(4, 8.9), ...beats(9, 16.4), 17, 17.5, 18, 18.5, 19],
  whooshes: [[4.05, .7, .3], [6.2, .5, .16], [9.4, .5, .16], [14.8, .45, .14], [17.05, .55, .28]], // lands at, length, level
  clicks: [7.24],
  typing: [[15.02, 1, 17]], // from, length, keys
  chimes: [[74, 12.5], [77, 12.875], [81, 13.25], [84, 13.625], [89, 14]], // one per step
  extra({ add, hz }) { // a pop per question as it lands
    [0, 3, 5, 7, 10, 12].forEach((n, i) => add(2.3 + i * .13, .12, i % 2 ? .3 : -.3, t => Math.sin(2 * Math.PI * hz(69 + n) * t * (1 + t)) * Math.exp(-t * 38) * .16, false))
  },
})
