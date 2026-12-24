import score from '../score.mjs'

const beats = (a, b) => Array.from({ length: Math.ceil((b - a) * 2) }, (_, i) => a + i / 2)
score({
  chords: [[48, 55, 59, 64], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], // Cmaj7, Am7, Fmaj7, G
  kicks: [...beats(4, 11.9), ...beats(12.5, 16.4), 17, 17.5, 18, 18.5, 19],
  whooshes: [[4.05, .7, .3], [6.2, .5, .16], [7.75, .35, .12], [10.4, .45, .16], [12.45, .5, .2], [17.05, .55, .28]], // lands at, length, level
  clicks: [7.22, 8.68, 9.88, 13.96, 14.88, 18.98],
  typing: [[10.35, 1, 18]], // the figures counting up: from, length, ticks
  chimes: [[76, 14.05], [83, 15.26]], // changed in the library, then reloaded in the dashboard
})
