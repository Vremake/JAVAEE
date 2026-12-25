import {beijing} from './season.js'

const pad = n => String(n).padStart(2, '0')
const normalize = text => text.normalize('NFKC').trim().replace(/\s+/g, '')

export function parseDate(raw) {
  const source = normalize(raw).replace(/[年/月.]/g, '-').replace(/日$/, '')
  const match = source.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/) || source.match(/^(\d{4})(\d{2})(\d{2})$/)
  if (!match) return ''
  const [, year, month, day] = match
  const date = `${year}-${pad(month)}-${pad(day)}`
  const actual = new Date(`${date}T00:00:00Z`)
  return year !== '0000' && Number.isFinite(+actual) && actual.toISOString().startsWith(date) ? date : ''
}

export function parseTime(raw) {
  const source = normalize(raw).toLowerCase()
  if (!source) return ''
  const clock = source.replace(/半$/, '30').replace(/[时点.]/g, ':').replace(/分$/, '')
  const match = clock.match(/^(上午|下午|晚上|早上|am|pm)?(\d{1,2})(?:[:](\d{1,2})|(\d{2}))?(am|pm)?$/)
  if (!match || (match[1] && match[5])) return ''
  const period = match[1] || match[5]
  let hour = Number(match[2])
  const minute = Number(match[3] ?? match[4] ?? 0)
  if (hour >= 24 || minute > 59 || (period && (hour < 1 || hour > 12))) return ''
  if (period) hour = hour%12 + (/下午|晚上|pm/.test(period) ? 12 : 0)
  return `${pad(hour)}:${pad(minute)}`
}

// Keep the exact input for later editing. Never use JS's date rollover, guess a
// missing year, or translate an ambiguous date into a different calendar day.
export function resolveTime({rawDate='', rawStart='', rawEnd='', overnight=false}, maximum='') {
  const parsed = parseDate(rawDate)
  const date = maximum && parsed > maximum ? '' : parsed
  let start = parseTime(rawStart), end = parseTime(rawEnd)
  const reversed = !!(start && end && start > end && !overnight)
  if (reversed) [start, end] = [end, start]
  const needsDate = !!(rawDate.trim() && !date)
  const needsTime = !!((rawStart.trim() && !start) || (rawEnd.trim() && !end))
  return {date, start, end, rawDate, rawStart, rawEnd, overnight, reversed, needsDate, needsTime}
}

export function timeLabel(timing) {
  if (!timing) return ''
  const {start,end,overnight,needsTime} = timing
  return (start || end ? `${start || '至'}${start && end ? ' – ' : ''}${end && overnight ? '次日 ' : ''}${end}` : '') +
    (needsTime ? ' 待补时间' : '')
}

export function timingPicker() {
  return `<section class="timing">
    <div class="when">
      <button data-part="calendar" aria-label="展开日历" aria-expanded="false">
        <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4m-10 8h3"/></svg>
      </button>
      <input id="date" type="text" placeholder="日期待定" aria-label="日期" autocomplete="off">
      <button data-part="clock" aria-expanded="false" aria-label="展开时间">＋ 时间</button>
    </div>
    <div class="calendar" hidden></div>
    <div class="clock" hidden>
      <div class="row">
        <label>开始<input id="start" type="text" placeholder="时:分" autocomplete="off"></label>
        <span>—</span><label>结束<input id="end" type="text" placeholder="可不填" autocomplete="off"></label>
      </div>
      <div class="wheels"></div>
      <div class="clock-foot">
        <label><input type="checkbox" id="overnight">跨天</label>
        <button data-part="clear">不定时间</button>
        <button data-part="collapse">完成</button>
      </div>
    </div>
    <small class="time-hint" role="status"></small>
  </section>`
}

function wheel(max, value, label, update) {
  const list = document.createElement('div')
  list.className = 'wheel'
  list.tabIndex = 0
  list.setAttribute('role','spinbutton')
  list.setAttribute('aria-label',label)
  list.setAttribute('aria-valuemin','0')
  list.setAttribute('aria-valuemax',String(max-1))
  list.innerHTML = `<i></i>${Array.from({length:max}, (_, i)=>`<span>${pad(i)}</span>`).join('')}<i></i>`
  const item = n => list.querySelectorAll('span')[n]
  function select(n, notify) {
    item(value)?.classList.remove('picked')
    item(n)?.classList.add('picked')
    list.setAttribute('aria-valuenow', n)
    value = n
    if (notify) update(n)
  }
  function move(n) {
    const target = Math.max(0, Math.min(n,max-1))
    select(target, true)
    list.scrollTo({top: target * 44, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
  }
  select(value, false)
  list.onkeydown = event => {
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    move(value + (event.key === 'ArrowDown' ? 1 : -1))
  }
  list.onclick = event => {
    if (event.target.tagName === 'SPAN') move(Number(event.target.textContent))
  }
  list.onscroll = () => {
    const n = Math.min(max-1, Math.max(0, Math.round(list.scrollTop/44)))
    if (n !== value && list.isConnected && list.offsetHeight) select(n,true)
  }
  requestAnimationFrame(() => { list.scrollTop = value * 44 })
  return list
}

export function mountPicker(root, {date='', timing, maximum='', expand=false, changed=()=>{}}) {
  const $ = selector => root.querySelector(selector)
  const calendar = $('.calendar'), clock = $('.clock')
  const day = $('#date'), start = $('#start'), end = $('#end'), overnight = $('#overnight')
  day.value = timing?.rawDate ?? date
  start.value = timing?.rawStart || ''
  end.value = timing?.rawEnd || ''
  overnight.checked = timing?.overnight || false
  const today = beijing().date
  const read = () => resolveTime({rawDate:day.value, rawStart:start.value, rawEnd:end.value, overnight:overnight.checked}, maximum)
  let cursor = new Date(`${parseDate(day.value) || today}T00:00:00Z`)
  cursor.setUTCDate(1)
  function refresh() {
    const t = read()
    $('[data-part=clock]').textContent = timeLabel(t) || '＋ 时间'
    $('.time-hint').textContent = [
      t.needsDate ? (parseDate(day.value) ? '日期晚于今天，先留原文' : '日期待补，将保留原文') : '',
      t.needsTime ? '时间未写全，先留原文' : '',
      t.reversed ? '已按先后排列；若过午夜请选择跨天' : '',
      t.date && t.rawDate !== t.date ? `按 ${t.date} 记录` : '',
    ].filter(Boolean).join(' · ')
  }
  function renderMonth() {
    const month = cursor.toISOString().slice(0,7)
    const first = cursor.getUTCDay()
    const last = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth()+1, 0)).getUTCDate()
    const picked = parseDate(day.value)
    calendar.innerHTML = `<div class="monthbar"><button data-part="prev" aria-label="上个月">‹</button>
      <strong>${cursor.getUTCFullYear()} 年 ${cursor.getUTCMonth()+1} 月</strong>
      <button data-part="next" aria-label="下个月">›</button></div>
      <div class="day-grid">${[...'日一二三四五六'].map(d=>`<span>${d}</span>`).join('')}
        ${'<i></i>'.repeat(first)}${Array.from({length:last}, (_, i) => {
          const date = `${month}-${pad(i+1)}`
          return `<button data-day="${date}" aria-label="${date}" aria-pressed="${picked === date}" ${date === today ? 'aria-current="date"' : ''} ${maximum && date > maximum ? 'disabled' : ''}>${i+1}</button>`
        }).join('')}</div>
      <div class="clock-foot"><button data-day="">先不定</button>
        <button data-day="${today}">今天</button><button data-part="collapse">完成</button></div>`
  }
  function wheels(input) {
    const [hour,minute] = (parseTime(input.value) || parseTime(start.value) || '12:00').split(':').map(Number)
    start.classList.toggle('focused',input === start)
    end.classList.toggle('focused',input === end)
    const values = [hour,minute]
    const lists = values.map((v,i) => wheel(i ? 60 : 24,v,i ? '分钟' : '小时',n=>{
      values[i] = n
      input.value = values.map(pad).join(':')
      refresh()
      changed()
    }))
    $('.wheels').replaceChildren(lists[0],':',lists[1])
    lists.forEach((list,i) => { requestAnimationFrame(() => { list.scrollTop = values[i]*44 }) })
  }
  function toggle(part) {
    const open = part === 'calendar' ? calendar.hidden : part === 'clock' && clock.hidden
    calendar.hidden = !open || part !== 'calendar'
    clock.hidden = !open || part !== 'clock'
    for (const key of ['calendar','clock']) $(`[data-part=${key}]`).setAttribute('aria-expanded', String(open && part === key))
    if (!calendar.hidden) renderMonth()
    if (!clock.hidden) wheels(start)
    if (open) root.scrollIntoView({block:'nearest'})
  }
  root.onclick = event => {
    const button = event.target.closest('button')
    if (!button || button.disabled) return
    const {part, day:date} = button.dataset
    if (date !== undefined) {
      day.value = date
      changed()
      toggle('collapse')
    } else if (part === 'prev' || part === 'next') {
      cursor.setUTCMonth(cursor.getUTCMonth() + (part === 'prev' ? -1 : 1))
      renderMonth()
    } else if (part === 'clear') {
      start.value = end.value = ''
      overnight.checked = false
      changed()
      toggle('collapse')
    } else toggle(part)
    refresh()
  }
  root.oninput = event => {
    changed()
    refresh()
    if (event.target === day && parseDate(day.value)) {
      cursor = new Date(`${parseDate(day.value).slice(0,7)}-01T00:00:00Z`)
      if (!calendar.hidden) renderMonth()
    } else if ([start,end].includes(event.target) && parseTime(event.target.value)) wheels(event.target)
  }
  start.onfocus = end.onfocus = event => wheels(event.target)
  refresh()
  if (expand) toggle('calendar')
  return read
}
