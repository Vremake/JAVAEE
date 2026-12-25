import sharp from 'sharp'
import { copyFile } from 'node:fs/promises'

for (const size of [180, 192, 512]) {
  await sharp('public/icon.svg').resize(size, size).png().toFile(`public/icon-${size}.png`)
}
let seed = 179
const grain = Buffer.from(Array.from({length: 128 * 128}, () => {
  seed = (seed * 16807) % 2147483647
  return (seed % 8) * 32
}))
await sharp(grain, {raw: {width: 128, height: 128, channels: 1}})
  .png({palette: true}).toFile('public/grain.png')
await copyFile('node_modules/@fontsource/ma-shan-zheng/LICENSE', 'public/font-license.txt')
