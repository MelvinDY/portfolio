/**
 * Liquid gradients, any number of them, from one WebGL context.
 *
 * Browsers cap live WebGL contexts at around sixteen, so a page of gradient
 * tiles cannot give each tile its own. Everything here is drawn by a single
 * hidden context and copied into plain 2D canvases. The gradient has no fine
 * detail, so it renders small and lets CSS scale it up: a full-screen one costs
 * about as much as a thumbnail.
 */
export type Palette = [string, string, string, string, string]

interface Tile {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  now: number[]
  goal: number[]
  drawn: number
  seed: number
  scale: number
  visible: boolean
  dirty: boolean
}

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 size; uniform float t, seed, scale; uniform vec3 c[5];
void main(){
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (uv - .5) * vec2(size.x / size.y, 1.) * scale + seed;
  // fold space over itself a few times; this is what makes it pour
  for (float i = 1.; i < 5.; i++) {
    p.x += .52 / i * sin(i * 1.5 * p.y + t * .55 + seed * i);
    p.y += .46 / i * cos(i * 1.3 * p.x - t * .42 + seed);
  }
  float a = .5 + .5 * sin(p.x * 1.5 + p.y * .6);
  float b = .5 + .5 * sin(p.y * 1.7 - p.x * .5 + 1.7);
  float d = .5 + .5 * sin((p.x + p.y) * 1.2 + 3.9);
  vec3 col = mix(c[0], c[1], smoothstep(.1, .9, a));
  col = mix(col, c[2], smoothstep(.35, 1., b) * .9);
  col = mix(col, c[3], smoothstep(.55, 1., d) * .85);
  col = mix(col, c[4], smoothstep(.72, 1., a * b + .18) * .9);
  gl_FragColor = vec4(col, 1.);
}`

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const MAX_SIDE = 420

let engine: ReturnType<typeof start> | null | undefined

function start() {
  const canvas = document.createElement('canvas')
  // One surface for every size. Resizing it per tile would rebuild it many times a frame.
  canvas.width = canvas.height = MAX_SIDE
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('liquid gradient shader:', gl.getProgramInfoLog(prog))
    return null
  }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const loc = { size: u('size'), t: u('t'), seed: u('seed'), scale: u('scale'), c: u('c') }

  const tiles = new Set<Tile>()
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  const loop = (ms: number) => {
    frame = 0
    // 30fps is plenty for something this slow, and only two are drawn in any one frame, longest wait first
    const due = [...tiles].filter(t => t.visible && (still.matches ? t.dirty : t.dirty || ms - t.drawn > 30)).sort((a, b) => a.drawn - b.drawn)
    for (const tile of still.matches ? due : due.slice(0, 2)) {
      const ease = 1 - Math.pow(0.91, Math.min(ms - tile.drawn, 200) / 33)
      tile.drawn = ms
      const { width: w, height: h } = tile.canvas
      tile.now.forEach((v, i) => { tile.now[i] = still.matches ? tile.goal[i] : v + (tile.goal[i] - v) * ease })
      gl.viewport(0, 0, w, h)
      gl.uniform2f(loc.size, w, h)
      gl.uniform1f(loc.t, still.matches ? 4 : ms / 1000)
      gl.uniform1f(loc.seed, tile.seed)
      gl.uniform1f(loc.scale, tile.scale)
      gl.uniform3fv(loc.c, tile.now)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      tile.ctx.drawImage(canvas, 0, MAX_SIDE - h, w, h, 0, 0, w, h)
      tile.dirty = false
    }
    wake()
  }
  const wake = () => {
    const busy = [...tiles].some(t => t.visible && (!still.matches || t.dirty))
    if (busy && !frame) frame = requestAnimationFrame(loop)
  }
  still.addEventListener('change', wake)
  return { tiles, wake }
}

/** Paints into `canvas` until disposed. Returns null when there is no WebGL. */
export function pour(canvas: HTMLCanvasElement, palette: Palette, seed: number, scale: number) {
  if (engine === undefined) engine = start()
  const ctx = canvas.getContext('2d')
  if (!engine || !ctx) return null
  const { tiles, wake } = engine
  const colours = palette.flatMap(rgb)
  const tile: Tile = { canvas, ctx, now: [...colours], goal: colours, drawn: 0, seed, scale, visible: false, dirty: true }

  const ro = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const k = Math.min(1, MAX_SIDE / Math.max(w, h))
    canvas.width = Math.max(2, Math.round(w * k))
    canvas.height = Math.max(2, Math.round(h * k))
    tile.dirty = true
    wake()
  })
  const io = new IntersectionObserver(([e]) => { tile.visible = e.isIntersecting; wake() }, { rootMargin: '80px' })
  ro.observe(canvas)
  io.observe(canvas)
  tiles.add(tile)

  return {
    recolour(next: Palette) { tile.goal = next.flatMap(rgb); tile.dirty = true; wake() },
    dispose() { tiles.delete(tile); ro.disconnect(); io.disconnect() },
  }
}
