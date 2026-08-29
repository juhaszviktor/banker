// Rasterize icons-src/icon.svg into the PNG sizes the PWA manifest and iOS need.
// Run with: npm run icons
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = await readFile(join(root, 'icons-src', 'icon.svg'))
const publicDir = join(root, 'public')
await mkdir(publicDir, { recursive: true })

const targets = [
  { file: 'pwa-192.png', size: 192 },
  { file: 'pwa-512.png', size: 512 },
  { file: 'maskable-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
]

for (const { file, size } of targets) {
  await sharp(src).resize(size, size).png().toFile(join(publicDir, file))
  console.log(`generated public/${file} (${size}x${size})`)
}

// Keep the SVG available as a crisp favicon too.
await writeFile(join(publicDir, 'favicon.svg'), src)
console.log('copied public/favicon.svg')
