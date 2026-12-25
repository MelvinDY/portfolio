/** Cuts the logo files into the pieces the film uses, from public/UNSW.png. The source crest has see-through patches where the shield is white, so white goes behind it. */
import sharp from 'sharp'
const src = 'public/UNSW.png', out = 'motion/unsw/'
const K = 5
const mask = async (name, box) => { // black lettering, enlarged with its edge kept hard
  const a = await sharp(src).extract(box).extractChannel('alpha').resize(box.width * K, box.height * K, { kernel: 'lanczos3' }).blur(1.6).linear(5, -5 * 128 + 128).raw().toBuffer()
  const n = box.width * K * box.height * K, px = Buffer.alloc(n * 4)
  for (let i = 0; i < n; i++) px.set([29, 29, 27, a[i]], i * 4)
  await sharp(px, { raw: { width: box.width * K, height: box.height * K, channels: 4 } }).png().toFile(out + name)
}
await mask('word.png', { left: 0, top: 328, width: 489, height: 132 })
await mask('sydney.png', { left: 0, top: 470, width: 489, height: 40 })
const C = { left: 146, top: 0, width: 197, height: 310 }
const crest = await sharp(src).extract(C).png().toBuffer()
const white = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${C.width}" height="${C.height}"><path d="M5 50H192V205L186 213L98 253L10 213L5 205Z" fill="#fff"/></svg>`)
const flat = await sharp(white).composite([{ input: crest }]).png().toBuffer()
await sharp(flat).resize(C.width * 4, C.height * 4, { kernel: 'lanczos3' }).sharpen(1.4).png().toFile(out + 'crest.png')
