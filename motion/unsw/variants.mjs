/* Lines the ChatGPT logo variants up with the real lockup, so a cut changes the material and nothing else.
   Originals (1254 square, not committed) are in _scratch/unsw-variants.   node motion/unsw/variants.mjs */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
const at = p => fileURLToPath(new URL(p, import.meta.url))
const W = 1296, H = 1152, CX = W / 2, CY = H / 2
// The ink box of the lockup drawn by index.html: UNSW is 760 wide, from the crest's top to SYDNEY's foot.
const crest = await sharp(at('crest.png')).metadata(), syd = await sharp(at('sydney.png')).metadata()
const top = CY - 152 - 318 * crest.height / crest.width / 2, foot = CY + 372 + 760 * syd.height / syd.width / 2
const edges = (v, min) => { let a = 0, b = v.length - 1; while (v[a] < min) a++; while (v[b] < min) b--; return [a, b] }
for (const n of ['print', 'bricks', 'sticker', 'chalk', 'enamel', 'balloon']) {
  const { data: d, info: { width: w, height: h } } = await sharp(at(`../../_scratch/unsw-variants/${n}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const col = new Int32Array(w), row = new Int32Array(h), bg = [0, 0, 0]; let k = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3
    if (Math.max(d[i], d[i + 1], d[i + 2]) < 110) { col[x]++; row[y]++ }
    if (x < 90 || x > w - 90) { bg[0] += d[i]; bg[1] += d[i + 1]; bg[2] += d[i + 2]; k++ }
  }
  const gain = [255 / (bg[0] / k), 220 / (bg[1] / k), 1], out = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // their yellow to #ffdc00, and the outer edge fades out so no square shows
    const i = (y * w + x) * 3, o = (y * w + x) * 4, e = Math.min(x, y, w - 1 - x, h - 1 - y)
    for (let c = 0; c < 3; c++) out[o + c] = Math.min(255, d[i + c] * gain[c])
    out[o + 3] = 255 * Math.min(1, e / 90)
  }
  const [x0, x1] = edges(col, 6), [y0, y1] = edges(row, 6)
  const s = Math.sqrt(760 / (x1 - x0) * (foot - top) / (y1 - y0)), size = Math.round(w * s)
  const left = Math.round(CX - (x0 + x1) / 2 * s), up = Math.round((top + foot) / 2 - (y0 + y1) / 2 * s)
  const img = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).resize(size, size, { kernel: 'lanczos3' }).png().toBuffer()
  const cx = Math.max(0, -left), cy = Math.max(0, -up), cw = Math.min(size - cx, W - Math.max(0, left)), ch = Math.min(size - cy, H - Math.max(0, up))
  const cut = await sharp(img).extract({ left: cx, top: cy, width: cw, height: ch }).png().toBuffer()
  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 255, g: 220, b: 0, alpha: 0 } } })
    .composite([{ input: cut, left: Math.max(0, left), top: Math.max(0, up) }]).webp({ quality: 92 }).toFile(at(`variants/${n}.webp`))
  console.log(n, 'scale', s.toFixed(3), 'at', left, up)
}
