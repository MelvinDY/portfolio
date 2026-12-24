/**
 * Renders a film folder's index.html to an MP4, one exact frame at a time.
 *
 *   npm i --no-save puppeteer-core
 *   node motion/render.mjs podium out.mp4            1920x1080
 *   node motion/render.mjs podium out.mp4 --square   1296x1152 cut for the portfolio panel
 *   node motion/render.mjs podium --stills 1,3.5     PNG stills to check (takes --square too)
 *
 * Needs Chrome and ffmpeg. CHROME overrides the browser path.
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const require = createRequire(process.env.PUPPETEER_FROM ?? import.meta.url)
const puppeteer = require('puppeteer-core')
const FPS = 60, WORKERS = 5
const SQUARE = process.argv.includes('--square')
const [film, a, b] = process.argv.slice(2).filter(x => x !== '--square')
const here = join(dirname(fileURLToPath(import.meta.url)), film)

const open = async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, args: ['--allow-file-access-from-files', '--ignore-gpu-blocklist', '--force-color-profile=srgb'],
  })
  const page = await browser.newPage()
  page.on('pageerror', e => { console.error('page error:', e.message); process.exitCode = 1 })
  await page.setViewport(SQUARE ? { width: 1296, height: 1152 } : { width: 1920, height: 1080 })
  await page.goto(pathToFileURL(join(here, 'index.html')).href + (SQUARE ? '#render-square' : '#render'))
  await page.waitForFunction('window.ready') // a film that loads modules sets this late
  await page.evaluate('ready')
  return { browser, page }
}

if (a === '--stills') {
  const { browser, page } = await open()
  mkdirSync('stills', { recursive: true })
  for (const t of b.split(',')) {
    await page.evaluate(t => window.seek(t), Number(t))
    await page.screenshot({ path: `stills/${t}.png` })
  }
  await browser.close()
} else {
  const out = a ?? 'out.mp4'
  const dir = mkdtempSync(join(tmpdir(), 'film-'))
  const wav = join(dir, 'music.wav'), music = join(here, 'music.mjs')
  const sound = existsSync(music) // a film without a music.mjs is silent
  if (sound) spawnSync(process.execPath, [music, wav], { stdio: 'inherit' })
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const { browser, page } = await open()
    const total = await page.evaluate('DURATION') * FPS, size = Math.ceil(total / WORKERS)
    const cdp = await page.createCDPSession()
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-threads', '2', join(dir, `${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] })
    for (let f = w * size; f < Math.min(total, (w + 1) * size); f++) {
      await page.evaluate(t => window.seek(t), f / FPS)
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true })
      if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r))
    }
    ff.stdin.end()
    await Promise.all([new Promise(r => ff.on('close', r)), browser.close()])
  }))
  const inputs = Array.from({ length: WORKERS }, (_, w) => ['-i', join(dir, `${w}.mp4`)]).flat()
  const chain = Array.from({ length: WORKERS }, (_, w) => `[${w}:v]`).join('') + `concat=n=${WORKERS}:v=1[v]`
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, ...(sound ? ['-i', wav] : []), '-filter_complex', chain, '-map', '[v]', ...(sound ? ['-map', `${WORKERS}:a`, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: 'inherit' })
  rmSync(dir, { recursive: true, force: true })
  process.exitCode ||= r.status ?? 1
}
