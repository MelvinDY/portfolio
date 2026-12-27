"use client"

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import './hero/lab.css'
import s from './lost.module.css'

const display = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-lab' })
const PAGES: Record<string, string> = { '/projects/all': 'All projects', '/projects/data': 'Data projects', '/projects/software': 'Software projects', '/projects/data/youtube': 'YouTube project', '/projects/data/grocery': 'Grocery project', '/blog': 'Blog', '/about': 'About', '/resume': 'Resume', '/stats': 'Site stats', '/privacy': 'Privacy' }

/** How many typos apart two addresses are. Two swapped letters count as one. */
function typos(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i && j ? 0 : i + j))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}
/** The page someone probably wanted, or null when nothing is close enough to suggest honestly. */
function guess(path: string) {
  const p = path.toLowerCase().replace(/\/+$/, '')
  if (p.length < 4) return null
  const whole = (r: string) => typos(p, r), tail = (r: string) => p.lastIndexOf('/') ? 99 : typos(p, r.slice(r.lastIndexOf('/')))
  const [best] = Object.keys(PAGES).map(r => ({ r, d: Math.min(whole(r), tail(r)) })).sort((a, b) => a.d - b.d)
  if (best.d <= Math.max(1, Math.floor(p.length * .2))) return best.r
  return p.startsWith('/blog/') ? '/blog' : /^\/projects?\//.test(p) ? '/projects/all' : null
}

const none = () => () => {}

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 size; uniform float t, wide; uniform sampler2D ink;
const vec3 A=vec3(.99,.42,.27), B=vec3(1.,.72,.80), C=vec3(.45,.42,1.), D=vec3(.62,.86,1.), E=vec3(1.,.95,.88);
// how melted: still for a while, then one slow swell and back
float melt(){ float x = mod(t, 8.); return smoothstep(2.2, 4.4, x) * (1. - smoothstep(4.9, 7.4, x)); }
float drop(vec2 p, vec2 c, float r){ vec2 d = p - c; return r * r / (dot(d, d) + r * r * .35); }
float field(vec2 p, float m){
  vec2 q = p;
  // the sway at the middle is taken away again, so it bends without drifting off
  for (float i = 1.; i < 4.; i++) {
    q.x += (.007 + .085 * m) / i * (sin(i * 3.1 * p.y + t * .8 + i) - sin(t * .8 + i));
    q.y += (.007 + .075 * m) / i * (cos(i * 2.7 * p.x - t * .7 + i * 2.) - cos(t * .7 - i * 2.));
  }
  vec2 uv = vec2(q.x / wide + .5, q.y * 2. / wide + .5);
  float f = (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) ? 0. : texture2D(ink, uv).r;
  float w = wide * .5;
  float b = drop(p, vec2(sin(t*.61)*w*.8, cos(t*.83)*.13), .055) + drop(p, vec2(sin(t*.47+2.)*w*.6, sin(t*.71+1.)*.15), .07) + drop(p, vec2(cos(t*.53+4.)*w*.9, sin(t*.9+3.)*.1), .045);
  return f + m * (.17 + .3 * b);
}
void main(){
  vec2 p = (gl_FragCoord.xy - size * vec2(.5, .56)) / size.x;
  float m = melt(), e = .0032 * wide / .8, f = field(p, m);
  vec2 g = vec2(field(p + vec2(e, 0.), m) - field(p - vec2(e, 0.), m), field(p + vec2(0., e), m) - field(p - vec2(0., e), m)) / (2. * e) * wide * .1;
  float px = 1.2 / size.x, slope = max(length(g) / (wide * .1), .8);
  float a = smoothstep(-px * slope, px * slope, f - .5);
  // the shadow it throws on the paper
  float sh = smoothstep(.12, .75, field(p + vec2(-.004, .026), m)) * .2;
  vec3 paper = vec3(.968) - sh * vec3(.55, .62, .35);
  vec3 n = normalize(vec3(-g * 2.1, 1.));
  float u = n.x * .55 + n.y * .8, s = .5 + .5 * sin(u * 3.4 + p.x * 3.2 + t * .35), v = .5 + .5 * sin(u * 2.6 - p.x * 4. + p.y * 5. - t * .28 + 2.);
  vec3 col = mix(A, B, smoothstep(.1, .8, s)); col = mix(col, C, smoothstep(.45, 1., v) * .85); col = mix(col, D, smoothstep(.55, 1., 1. - s) * smoothstep(.3, .9, v)); col = mix(col, E, smoothstep(.72, 1., s * v + .25) * .7);
  vec3 l = normalize(vec3(-.45, .75, .62)); float k = max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.);
  col *= .8 + .28 * max(dot(n, l), 0.); col += pow(k, 70.) * .8 + pow(k, 14.) * .12; col += pow(1. - n.z, 2.5) * vec3(.16, .13, .24);
  gl_FragColor = vec4(mix(paper, col, a), 1.);
}`

/** The number as a soft height map: 1 along the middle of each stroke, one half at its edge. */
function mould(font: string) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.font = `700 100px ${font}`
  const four = x.measureText('4').width, nil = x.measureText('0').width, fs = 100 * w * .86 / (four * 2 + nil)
  x.font = `700 ${fs}px ${font}`; x.fillStyle = '#fff'
  let at = w * .07 + fs * .01
  for (const d of '404') { x.fillText(d, at, h / 2 + fs * .36); at += x.measureText(d).width }
  const src = x.getImageData(0, 0, w, h).data
  let a = new Float32Array(w * h), b = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255
  const r = Math.round(fs * .032)
  const pass = (from: Float32Array, to: Float32Array, n: number, lines: number, step: number, jump: number) => {
    for (let l = 0; l < lines; l++) { let sum = 0; const o = l * jump; for (let i = -r; i <= n + r; i++) { if (i + r < n && i + r >= 0) sum += from[o + (i + r) * step]; if (i - r - 1 >= 0 && i - r - 1 < n) sum -= from[o + (i - r - 1) * step]; if (i >= 0 && i < n) to[o + i * step] = sum / (2 * r + 1) } }
  }
  for (let k = 0; k < 4; k++) { pass(a, b, w, h, 1, w); pass(b, a, h, w, w, 1) }
  b = new Float32Array(w * h); for (let y = 0; y < h; y++) b.set(a.subarray(y * w, y * w + w), (h - 1 - y) * w); a = b
  return { data: a, w, h }
}

function make(canvas: HTMLCanvasElement, font: string) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh) }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('404 shader:', gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  const m = mould(font), fine = gl.getExtension('OES_texture_float') && gl.getExtension('OES_texture_float_linear')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, m.w, m.h, 0, gl.LUMINANCE, fine ? gl.FLOAT : gl.UNSIGNED_BYTE, fine ? m.data : Uint8Array.from(m.data, v => v * 255))
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  const u = (n: string) => gl.getUniformLocation(prog, n), time = u('t'), size = u('size'), wide = u('wide')
  return {
    size(w: number, h: number) { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(size, canvas.width, canvas.height); gl.uniform1f(wide, Math.min(w < 700 ? 1.06 : .86, 1.35 * h / w)) },
    draw(t: number) { gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3) },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

/** Holds still at `REST` when less motion is asked for. */
const REST = 1

/** The 404 page: a liquid number, one sentence, and one button to the page someone probably mistyped, or home. */
export default function Lost() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [plain, setPlain] = useState(false) // no WebGL: ordinary type instead
  // only the browser knows which address was asked for: the 404 itself is one prebuilt page
  const near = guess(useSyncExternalStore(none, () => location.pathname, () => ''))
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let gone = false, frame = 0, scene: ReturnType<typeof make> = null
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), font = getComputedStyle(el).fontFamily, t0 = performance.now()
    const tick = (now: number) => { frame = 0; scene?.draw(calm.matches ? REST : (now - t0) / 1000); if (!calm.matches && !gone) frame = requestAnimationFrame(tick) }
    const go = () => { if (!frame && !gone) frame = requestAnimationFrame(tick) }
    const ro = new ResizeObserver(() => { if (!scene || !el.clientWidth) return; const d = Math.min(1.5, devicePixelRatio); el.width = Math.round(el.clientWidth * d); el.height = Math.round(el.clientHeight * d); scene.size(el.clientWidth, el.clientHeight); go() })
    document.fonts.load(`700 100px ${font}`).catch(() => {}).then(() => { if (gone) return; scene = make(el, font); if (scene) ro.observe(el); else setPlain(true) })
    calm.addEventListener('change', go)
    return () => { gone = true; cancelAnimationFrame(frame); ro.disconnect(); calm.removeEventListener('change', go); scene?.end() }
  }, [])
  return (
    <div className={`lab ${display.variable}`}>
      <main className={s.frame}>
        <div className={s.screen}>
          {plain ? <span className={s.plain} aria-hidden="true">404</span> : <canvas ref={ref} className={s.film} aria-hidden="true" />}
          <Link href="/" className={s.brand}>Melvin Yogiana</Link>
          <div className={s.say}><h1>This page doesn’t exist.</h1><Link href={near ?? '/'} className={s.btn}>{near ? `Go to ${PAGES[near]}` : 'Go home'}</Link></div>
        </div>
      </main>
    </div>
  )
}
