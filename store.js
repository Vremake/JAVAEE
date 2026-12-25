import * as v from 'valibot'
import {beijing, validDay, keepsake} from './season.js'

export const uid = () => {
  if (crypto.randomUUID) return crypto.randomUUID()
  // HTTP fallback for ordinary browser use. Installation and backups require HTTPS.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  return Array.from(bytes, (byte, i) => ([4,6,8,10].includes(i) ? '-' : '') +
    byte.toString(16).padStart(2, '0')).join('')
}
export function today() {
  return beijing().date
}

export function ticket(title, art = 'sea') {
  return {id: uid(), title, art, created: today(), appointments: [], entries: []}
}

function keepOneSample(book) {
  const idle = t => t.sample && !t.done && !t.appointments.length && !t.entries.length
  const extras = book.tickets.filter(idle)
  if (extras.length < 2) return book
  const drop = new Set(extras.slice(1).map(t => t.id))
  return {...book, tickets: book.tickets.filter(t => !drop.has(t.id))}
}

export function emptyBook() {
  return {
    revision: 0, opened: false, received: false, still: false, notes: [],
    ...keepsake,
    tickets: [
      {...ticket('下雨天一起煮碗面', 'soup'), sample: true},
    ],
  }
}

function seal(book) {
  return keepOneSample({...book, ...keepsake})
}

const day = v.pipe(v.string(), v.isoDate())
const id = v.pipe(v.string(), v.uuid())
const media = v.object({
  type: v.picklist(['image/jpeg', 'audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg',
    'audio/wav', 'audio/x-m4a', 'video/mp4', 'video/webm', 'video/quicktime']),
  data: v.string(),
})
const drawing = v.array(v.array(v.tuple([v.number(), v.number()])))
const timing = v.optional(v.object({
  date: v.optional(v.string(), ''), start: v.optional(v.string(), ''), end: v.optional(v.string(), ''),
  rawDate: v.optional(v.string(), ''), rawStart: v.optional(v.string(), ''), rawEnd: v.optional(v.string(), ''),
  overnight: v.optional(v.boolean(), false), reversed: v.optional(v.boolean(), false),
  needsDate: v.optional(v.boolean(), false), needsTime: v.optional(v.boolean(), false),
}))
const note = v.object({
  id, date: day, text: v.string(), files: v.array(media), strokes: drawing,
  author: v.picklist(['我', '你']), private: v.boolean(), timing,
})
const page = v.object({
  id, title: v.string(), art: v.picklist(['sea', 'soup', 'camp']), created: day,
  appointments: v.array(v.union([day, v.literal('')])), entries: v.array(note), sample: v.optional(v.boolean()),
  done: v.optional(day), from: v.optional(id), when: timing,
})
const annual = v.optional(v.pipe(v.string(), v.check(s => !s || validDay(s))), '')
const schema = v.object({
  opened: v.boolean(), received: v.boolean(), still: v.boolean(),
  nickname: v.optional(v.string(), ''),
  met: annual, anniversary: annual, her: annual, me: annual,
  gift: v.optional(v.nullable(v.object({message: v.string(), title: v.string()})), null),
  prompted: v.optional(v.boolean(), false),
  notes: v.array(note), tickets: v.array(page),
})

let db
export function load() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('yantu-local', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('books')
    request.onerror = request.onblocked = () => reject(Error('本机存储不可用，请打开普通浏览窗口。'))
    request.onsuccess = () => {
      db = request.result
      const query = db.transaction('books').objectStore('books').get('local')
      query.onerror = () => reject(query.error)
      query.onsuccess = () => resolve(seal(query.result ?? emptyBook()))
    }
  })
}

// Check and write in the same transaction. A stale tab must not erase another tab's work.
export function save(next) {
  return new Promise((resolve, reject) => {
    if (!db) return reject(Error('存储不可用，内容未保存，请先复制文字。'))
    const tx = db.transaction('books', 'readwrite')
    const store = tx.objectStore('books')
    const current = store.get('local')
    const revision = next.revision + 1
    current.onsuccess = () => {
      if ((current.result?.revision ?? 0) !== next.revision) {
        reject(Error('其他窗口已修改，请先复制内容，再刷新。'))
        tx.abort()
        return
      }
      store.put({...next, revision}, 'local')
    }
    tx.oncomplete = () => resolve(seal({...next, revision}))
    tx.onabort = () => reject(Error('保存失败，请先复制文字，检查剩余空间。'))
  })
}

function asData(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function key(password, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),
    'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt},
    material, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt'])
}

function allFiles(book) {
  return [...book.notes, ...book.tickets.flatMap(t => t.entries)].flatMap(n => n.files)
}

export async function backup(book, password) {
  const copy = structuredClone(book)
  for (const file of allFiles(copy)) file.data = await asData(file.data)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const bytes = new TextEncoder().encode(JSON.stringify(copy))
  const encrypted = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key(password, salt), bytes)
  return new Blob(['YANTU1', salt, iv, encrypted], {type: 'application/octet-stream'})
}

export async function restore(file, password) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (new TextDecoder().decode(bytes.slice(0, 6)) !== 'YANTU1') throw Error('文件不是沿途备份')
  const decrypted = await crypto.subtle.decrypt({name: 'AES-GCM', iv: bytes.slice(22, 34)},
    await key(password, bytes.slice(6, 22)), bytes.slice(34))
  const copy = v.parse(schema, JSON.parse(new TextDecoder().decode(decrypted)))
  for (const file of allFiles(copy)) {
    file.data = new Blob([Uint8Array.from(atob(file.data), c => c.charCodeAt(0))], {type: file.type})
  }
  return seal(copy)
}
