import calendar from './festivals.json' with {type:'json'}

export function beijing(now = new Date()) {
  const local = new Date(+now + 8 * 36e5)
  const hour = local.getUTCHours()
  return {
    date: local.toISOString().slice(0, 10),
    light: hour < 5 || hour >= 19 ? 'night' : hour < 9 ? 'morning' : hour < 17 ? 'day' : 'dusk',
  }
}

export const themes = {
  spring: ['新春烟火', '岁岁相伴'],
  love: ['心动花雨', '心动如初'],
  met: ['初见', '初见如春'],
  anniversary: ['纪念日', '有幸与你'],
  her: ['她的生日', '生日快乐'],
  me: ['我的生日', '有你真好'],
  moon: ['月满团圆', '花好月圆'],
  river: ['青舟逐浪', '岁岁平安'],
  leaves: ['清风青叶', '四季有你'],
  stars: ['满天星河', '星河相逢'],
  snow: ['冬日初雪', '朝朝暮暮'],
  gold: ['金色烟花', '烟火长久'],
}
export const personalDays = ['met', 'anniversary', 'her', 'me']
export function displayDay(md) {
  const [month, day] = md.split('-').map(Number)
  return `${month} 月 ${day} 日`
}
export const lightNames = {night:'星夜', morning:'晨光', day:'晴昼', dusk:'晚霞'}

// Traditional festival dates, not administrative holiday or make-up workday schedules.
export function festival(date) {
  const [year, month, day] = date.split('-').map(Number)
  const md = month * 100 + day
  const row = calendar[year - 1900]
  if (row) {
    const [spring, qingming, dragon, qixi, moon, ninth, winter] = row
    const offset = (Date.UTC(year, month - 1, day) -
      Date.UTC(year, Math.floor(spring / 100) - 1, spring % 100)) / 86400000
    if (offset === -1) return ['spring', '除夕']
    if (offset >= 0 && offset < 7) return ['spring', '春节']
    if (offset === 14) return ['spring', '元宵']
    if (md === qingming) return ['leaves', '清明']
    if (md === dragon) return ['river', '端午']
    if (md === qixi) return ['stars', '七夕']
    if (md === moon) return ['moon', '中秋']
    if (md === ninth) return ['gold', '重阳']
    if (md === winter) return ['snow', '冬至']
    if (md !== 214 && offset >= -7 && offset <= 13) return ['spring', offset < 0 ? '迎春' : '新春']
  }
  if (md === 101) return ['gold', '元旦']
  if (md === 214 || md === 520) return ['love', md === 214 ? '情人节' : '520']
  if (md === 501) return ['leaves', '劳动节']
  if (md === 601) return ['stars', '儿童节']
  if (md >= 1001 && md <= 1007) return ['gold', '国庆']
}

function kindOf(entry) {
  if (!entry) return 'home'
  if (entry.title) return entry.done ? 'memory' : 'wish'
  if (entry.files.some(file => file.type.startsWith('audio/'))) return 'sound'
  if (entry.strokes.length) return 'ink'
  if (entry.files.length) return 'photo'
  return 'letter'
}

export function sceneFor(book, entry, preview, clock = beijing()) {
  const date = entry?.done || entry?.date || entry?.appointments?.at(-1) || entry?.created || clock.date
  const kind = kindOf(entry)
  const key = personalDays.find(k => date.slice(5) === book[k])
  const special = key ? [key, themes[key][0]] : festival(date)
  const standard = {wish:'stars', memory:'gold', sound:'stars', photo:'moon', ink:'leaves'}[kind] || 'love'
  const theme = preview || special?.[0] || standard
  const label = preview ? themes[theme][0] : special?.[1] || themes[theme][0]
  return {theme, date, kind, light: clock.light, label, preview: !!preview, special: !!special}
}

export function cleanText(value, length = 8) {
  return [...(value || '').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()].slice(0, length).join('')
}

export function validDay(value) {
  if (!/^\d\d-\d\d$/.test(value)) return false
  const [month, day] = value.split('-').map(Number)
  return day > 0 && day <= [0,31,29,31,30,31,30,31,31,30,31,30,31][month]
}

export function fragment(hash = location.hash) {
  const params = new URLSearchParams(hash.slice(1))
  const theme = params.get('theme')
  return {
    preview: Object.hasOwn(themes, theme) ? theme : '',
    name: cleanText(params.get('to')),
    ...Object.fromEntries(personalDays.map(key => {
      const value = params.get(key === 'anniversary' ? 'ann' : key)
      return [key, validDay(value) ? value : '']
    })),
  }
}
