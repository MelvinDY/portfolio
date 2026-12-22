import score from '../score.mjs'

const beats = (a, b) => Array.from({ length: Math.ceil((b - a) * 2) }, (_, i) => a + i / 2)
score({
  chords: [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]], // F, G, Em, Am
  kicks: [...beats(4, 8.9), ...beats(9, 16.6), 17, 17.5, 18, 18.5, 19],
  whooshes: [[4, .9, .3], [6.3, .5, .16], [9.4, .5, .16], [12.1, .5, .2], [14.6, .45, .14], [17.15, .6, .28]], // lands at, length, level
  clicks: [7.44, 8.86, 12.85, 18.98],
  typing: [[6.42, .85, 16], [14.85, .95, 23]], // from, length, keys
  chimes: [[76, 15.95], [83, 16.05]], // the tick
})
