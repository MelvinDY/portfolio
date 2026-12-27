const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 size; uniform float t, wide, high, clear, bump; uniform sampler2D ink;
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
  vec2 p = (gl_FragCoord.xy - size * vec2(.5, high)) / size.x;
  float m = melt() * (1. - clear * .4), e = .0032 * wide / .8, f = field(p, m);
  vec2 g = vec2(field(p + vec2(e, 0.), m) - field(p - vec2(e, 0.), m), field(p + vec2(0., e), m) - field(p - vec2(0., e), m)) / (2. * e) * wide * .1;
  float px = 1.2 / size.x, slope = max(length(g) / (wide * .1), .8);
  float a = smoothstep(-px * slope, px * slope, f - .5);
  // the shadow it throws on the paper
  // (melting lifts the whole field a little, which must not show as a grey box when there is no paper)
  float sh = smoothstep(.12, .75, field(p + vec2(-.004, .026), m) - clear * m * .17) * .2;
  vec3 paper = vec3(.968) - sh * vec3(.55, .62, .35);
  vec3 n = normalize(vec3(-g * bump, 1.));
  float u = n.x * .55 + n.y * .8, s = .5 + .5 * sin(u * 3.4 + p.x * 3.2 + t * .35), v = .5 + .5 * sin(u * 2.6 - p.x * 4. + p.y * 5. - t * .28 + 2.);
  vec3 col = mix(A, B, smoothstep(.1, .8, s)); col = mix(col, C, smoothstep(.45, 1., v) * .85); col = mix(col, D, smoothstep(.55, 1., 1. - s) * smoothstep(.3, .9, v)); col = mix(col, E, smoothstep(.72, 1., s * v + .25) * .7);
  vec3 l = normalize(vec3(-.45, .75, .62)); float k = max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.);
  col *= .8 + .28 * max(dot(n, l), 0.); col += pow(k, 70.) * .8 + pow(k, 14.) * .12; col += pow(1. - n.z, 2.5) * vec3(.16, .13, .24);
  // on its own paper, or see-through with only the shadow left behind it
  float under = (1. - a) * sh * 1.1;
  gl_FragColor = clear > .5 ? vec4(col * a + vec3(.17, .12, .34) * under, a + under) : vec4(mix(paper, col, a), 1.);
}`

/** The words as a soft height map: 1 along the middle of each stroke, one half at its edge. */
function mould(font: string, text: string) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.font = `700 100px ${font}`
  const fs = 100 * w * .86 / [...text].reduce((sum, d) => sum + x.measureText(d).width, 0)
  x.font = `700 ${fs}px ${font}`; x.fillStyle = '#fff'
  let at = w * .07 + fs * .01
  const tall = fs / 473 // next to the 404, whose slopes set the look
  const dots: [number, number][] = []
  for (const d of text) { const wide = x.measureText(d).width; if (d === ':') dots.push([Math.floor(at), Math.ceil(at + wide)]); x.fillText(d, at, h / 2 + fs * .36); at += wide }
  const src = x.getImageData(0, 0, w, h).data
  let a = new Float32Array(w * h), b = new Float32Array(w * h)
  for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255
  const r = Math.round(fs * .032)
  const pass = (from: Float32Array, to: Float32Array, n: number, lines: number, step: number, jump: number) => {
    for (let l = 0; l < lines; l++) { let sum = 0; const o = l * jump; for (let i = -r; i <= n + r; i++) { if (i + r < n && i + r >= 0) sum += from[o + (i + r) * step]; if (i - r - 1 >= 0 && i - r - 1 < n) sum -= from[o + (i - r - 1) * step]; if (i >= 0 && i < n) to[o + i * step] = sum / (2 * r + 1) } }
  }
  for (let k = 0; k < 4; k++) { pass(a, b, w, h, 1, w); pass(b, a, h, w, w, 1) }
  // a dot is all peak and no ridge, which lights up like a pinwheel, so its top is pressed flatter
  for (const [from, to] of dots) for (let y = 0; y < h; y++) for (let i = from; i < to; i++) { const o = y * w + i; if (a[o] > .5) a[o] = .5 + (a[o] - .5) * .32 }
  b = new Float32Array(w * h); for (let y = 0; y < h; y++) b.set(a.subarray(y * w, y * w + w), (h - 1 - y) * w); a = b
  return { data: a, w, h, tall }
}

type Options = { text: string; /** No paper of its own: whatever is behind shows through. */ clear?: boolean; /** Where the middle sits, from the bottom, 0 to 1. */ high?: number; /** How much of the width the words take. */ wide: (w: number, h: number) => number }

/** Words made of glossy liquid that melts and pulls itself back together every eight seconds. Null when there is no WebGL. */
export function liquidType(canvas: HTMLCanvasElement, font: string, { text, clear = false, high = .56, wide: fit }: Options) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: clear })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const sh = gl.createShader(type)!; gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh) }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('liquid type shader:', gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  const fine = gl.getExtension('OES_texture_float') && gl.getExtension('OES_texture_float_linear')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  const fill = (m: ReturnType<typeof mould>) => {
    // smaller letters have steeper sides, so they are lit more gently
    gl.uniform1f(gl.getUniformLocation(prog, 'bump'), clear ? 1.9 * m.tall : 2.1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, m.w, m.h, 0, gl.LUMINANCE, fine ? gl.FLOAT : gl.UNSIGNED_BYTE, fine ? m.data : Uint8Array.from(m.data, v => v * 255))
  }
  fill(mould(font, text))
  let next: ReturnType<typeof mould> | null = null
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  const u = (n: string) => gl.getUniformLocation(prog, n), time = u('t'), size = u('size'), wide = u('wide')
  gl.uniform1f(u('high'), high); gl.uniform1f(u('clear'), clear ? 1 : 0)
  return {
    size(w: number, h: number) { gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(size, canvas.width, canvas.height); gl.uniform1f(wide, fit(w, h)) },
    /** New words. They take over while the old ones are melted, or at once if nothing is moving. */
    say(words: string, now = false) { next = mould(font, words); if (now) { fill(next); next = null } },
    draw(t: number) { if (next && t % 8 > 4.45 && t % 8 < 4.9) { fill(next); next = null } gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3) },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
