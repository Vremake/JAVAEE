import {copyFile, readFile, readdir, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'

// A new navigation path reaches this release even through the old cache-first worker.
await copyFile('dist/index.html','dist/gift.html')
const names = (await readdir('dist', {recursive: true, withFileTypes: true}))
  .filter(item => item.isFile())
  .map(item => `${item.parentPath}/${item.name}`.replace(/^dist/, ''))
  .sort()
const hash = createHash('sha256')
let size = 0
for (const name of names) {
  const content = await readFile(`dist${name}`)
  hash.update(content)
  size += Math.min(content.length, gzipSync(content).length)
}
console.log(`Precache gzip estimate: ${size} bytes`)
const cache = 'yantu-' + hash.digest('hex').slice(0, 16)
await writeFile('dist/sw.js', `
const version = '${cache}'
const files = ${JSON.stringify(names)}
self.oninstall = event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(files.map(url => new Request(url, {cache: 'reload'}))))
    .then(() => self.skipWaiting())
)
self.onactivate = event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('yantu-') && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})())
self.onfetch = event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!files.includes(path)) return
  event.respondWith(caches.open(version).then(async cache => await cache.match(path) || fetch(event.request)))
}
`)
