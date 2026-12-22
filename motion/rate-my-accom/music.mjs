/** Synthesises the soundtrack. Original, so there is no licence to clear. 120bpm: one beat is half a second. */
import { writeFileSync } from 'node:fs'
const SR = 44100, LEN = 20, N = SR * LEN
const L = new Float32Array(N), R = new Float32Array(N), duck = new Float32Array(N).fill(1)
const hz = m => 440 * 2 ** ((m - 69) / 12)
let seed = 7
const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1 }
const add = (at, dur, pan, fn, ducked = true) => {
  const s = Math.round(at * SR)
  for (let i = 0; i < dur * SR && s + i < N; i++) {
    const v = fn(i / SR, i) * (ducked ? duck[s + i] : 1)
    L[s + i] += v * Math.min(1, 1 - pan); R[s + i] += v * Math.min(1, 1 + pan)
  }
}
const kicks = []
for (let t = 4; t < 8.9; t += .5) kicks.push(t)
for (let t = 9; t < 16.6; t += .5) kicks.push(t)
kicks.push(17, 17.5, 18, 18.5, 19)
for (const k of kicks) for (let i = 0; i < .3 * SR; i++) { const j = Math.round(k * SR) + i; if (j < N) duck[j] = Math.min(duck[j], .35 + .65 * (i / (.3 * SR))) }

// F, G, Em, Am: two seconds each
const CH = [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67]]
for (let b = 0; b < 10; b++) {
  const ch = CH[b % 4], t0 = b * 2, last = b === 9
  ch.forEach((m, n) => [-.12, .12].forEach(det => add(t0, 2.15, det * 4, t => {
    const f = hz(m) * (1 + det * .012), env = Math.min(1, t / .12) * Math.min(1, Math.max(0, (2.15 - t) / .2))
    let v = 0; for (let h = 1; h < 6; h++) v += Math.sin(2 * Math.PI * f * h * t + n) / (h * h)
    return v * env * (b < 2 ? .035 : .042)
  })))
  if (b >= 2) for (let s = 0; s < 4; s++) add(t0 + s * .5 + (s ? .25 : 0), .24, 0, t => { const p = 2 * Math.PI * hz(ch[0] - 12) * t; return Math.tanh(1.6 * (Math.sin(p) + .3 * Math.sin(2 * p))) * Math.exp(-t * 7) * .2 })
  const arp = [0, 2, 1, 3, 2, 3, 1, 2]
  for (let s = 0; s < 8; s++) if (!last || s < 5) add(t0 + s * .25, .7, s % 2 ? .4 : -.4, t => { const f = hz(ch[arp[s]] + 12 + (s === 3 ? 12 : 0)); return (Math.sin(2 * Math.PI * f * t) + .35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 12)) * Math.exp(-t * 7) * Math.min(1, t / .003) * (b < 2 ? .05 : .075) })
}
for (const k of kicks) add(k, .32, 0, t => Math.sin(2 * Math.PI * (48 * t + 5.2 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 11) * .62, false)
for (let t = 4.5; t < 16.5; t += 1) { let p = 0; add(t, .2, 0, x => { const n = noise(), h = n - p; p = n; return h * Math.exp(-x * 24) * .13 }, false) }
for (let t = 6.25; t < 16.5; t += .5) { let p = 0; add(t, .06, .25, x => { const n = noise(), h = n - p; p = n; return h * Math.exp(-x * 70) * .075 }, false) }
// whooshes lead into each cut
for (const [end, d, g] of [[4, .9, .3], [6.3, .5, .16], [9.4, .5, .16], [12.1, .5, .2], [14.6, .45, .14], [17.15, .6, .28]]) {
  let y = 0
  add(end - d, d + .25, 0, t => { const k = t / d, a = k < 1 ? k ** 3 : Math.exp(-(t - d) * 16); y += (.02 + .35 * Math.min(1, k) ** 2) * (noise() - y); return y * a * g }, false)
}
// interface: clicks, typing, the tick
for (const t of [7.44, 8.86, 12.85, 18.98]) add(t, .05, .1, x => Math.sin(2 * Math.PI * 1900 * x) * Math.exp(-x * 130) * .22, false)
const keys = (at, d, n) => { for (let i = 0; i < n; i++) add(at + d * i / n, .02, -.1, x => noise() * Math.exp(-x * 320) * .1, false) }
keys(6.42, .85, 16); keys(14.85, .95, 23)
;[[76, 15.95], [83, 16.05]].forEach(([m, t]) => add(t, .7, 0, x => Math.sin(2 * Math.PI * hz(m) * x) * Math.exp(-x * 7) * .13, false))

let peak = 0
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, i / (.02 * SR), (N - i) / (.7 * SR))
  L[i] = Math.tanh(L[i] * 1.25) * fade; R[i] = Math.tanh(R[i] * 1.25) * fade
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const buf = Buffer.alloc(44 + N * 4)
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22)
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] / peak * 29000), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] / peak * 29000), 46 + i * 4) }
writeFileSync(process.argv[2], buf)
