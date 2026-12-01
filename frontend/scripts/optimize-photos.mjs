/**
 * Generates web-sized versions of the high-resolution source photos.
 *
 * The originals in public/assets/photos are 1–6 MB each, which is far too heavy
 * to ship to a visitor. This writes a 2000px-wide AVIF + WebP + JPEG set into
 * public/assets/web, which <picture> elements then serve in that order.
 *
 * Run with:  npm run optimize:photos
 */
import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SRC = path.resolve(import.meta.dirname, '../public/assets/photos')
const OUT = path.resolve(import.meta.dirname, '../public/assets/web')
const WIDTH = 2000

const fmt = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`

await mkdir(OUT, { recursive: true })

const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f))
if (files.length === 0) {
  console.log('No source photos found in', SRC)
  process.exit(0)
}

let sourceTotal = 0
let outputTotal = 0

for (const file of files) {
  const srcPath = path.join(SRC, file)
  // "scene_solar_upscaled.jpeg" -> "scene_solar"
  const base = file.replace(/\.[^.]+$/, '').replace(/_upscaled$/, '')
  const input = sharp(srcPath).rotate().resize({ width: WIDTH, withoutEnlargement: true })

  const [avif, webp, jpeg] = await Promise.all([
    input.clone().avif({ quality: 55 }).toFile(path.join(OUT, `${base}.avif`)),
    input.clone().webp({ quality: 78 }).toFile(path.join(OUT, `${base}.webp`)),
    input.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${base}.jpg`)),
  ])

  const before = (await stat(srcPath)).size
  sourceTotal += before
  outputTotal += jpeg.size

  console.log(
    `${base.padEnd(24)} ${fmt(before).padStart(9)} -> ` +
      `avif ${fmt(avif.size)}  webp ${fmt(webp.size)}  jpg ${fmt(jpeg.size)}`,
  )
}

console.log(
  `\n${files.length} photos. JPEG fallbacks total ${fmt(outputTotal)} ` +
    `(was ${fmt(sourceTotal)}).`,
)
