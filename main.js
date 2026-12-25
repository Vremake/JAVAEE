import './style.css'
import './season.css'
import {beijing, sceneFor, fragment, cleanText, validDay, personalDays} from './season.js'
import {celebrate, stopEffects, ambient, stopAmbient} from './effects.js'
import {mountPicker} from './time.js'
import {emptyBook, load, save, today, ticket, uid, backup, restore} from './store.js'
import {attachments, draw, prepare, record, release, replay} from './media.js'
import {home, icon, timeline, ticketView, letter, composeGift, dateField, editor, noteBody, settings, installation, chooseScenes, personalize, occasion} from './views.js'

const $ = selector => document.querySelector(selector)
const app = $('#app')
const sheet = $('#sheet')
const notice = $('#notice')
let book, installEvent, activeId, editing, stopMic, toastTimer, back, busy = false
let tab = 'wish'
let replayGift = false
let restored = false
let cached = false
let link = fragment()
let preview = link.preview
let cover
let readTiming = () => ({date:'', start:'', end:'', rawDate:'', rawStart:'', rawEnd:'', overnight:false, reversed:false, needsDate:false, needsTime:false})

function personal() {
  return {
    nickname: link.name || cleanText(book.nickname),
    ...Object.fromEntries(personalDays.map(key => [key, link[key] || book[key] || ''])),
  }
}

function replayOpening() {
  close()
  replayGift = true
  go('wish')
  celebrate(cover, personal().nickname)
}

function presentEntry(entry, title, html) {
  const scene = sceneFor(personal(), entry)
  modal(title, occasion(scene) + html)
  sheet.dataset.theme = scene.theme
  sheet.dataset.kind = scene.kind
  celebrate(scene, '', sheet)
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installEvent = e
})
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const checkOffline = async () => {
    // A still-active older worker may be "ready" before this release has finished caching.
    const script = $('script[type=module]').src
    cached = !!(await caches.match(script)) && !!(await caches.match('/gift.html'))
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => checkOffline().catch(() => { cached = false }))
  navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)
    .then(checkOffline).catch(() => { cached = false })
}

function toast(message) {
  clearTimeout(toastTimer)
  const node = sheet.open ? $('#feedback') : notice
  notice.textContent = ''
  node.textContent = message
  toastTimer = setTimeout(() => { node.textContent = '' }, 4000)
}

function status() {
  if ($('#local')) $('#local').innerHTML = navigator.onLine ?
    `${icon('LockKeyhole')}仅本机` : `${icon('WifiOff')}离线 · 本机`
}
window.addEventListener('online', status)
window.addEventListener('offline', status)

function render() {
  const filters = [...app.querySelectorAll('.filters input, .filters select')].map(el => el.value)
  document.documentElement.classList.toggle('still', book.still)
  const prefs = personal()
  cover = sceneFor(prefs, null, preview)
  document.documentElement.dataset.theme = cover.theme
  document.documentElement.dataset.light = cover.light
  app.innerHTML = home(replayGift ? {...book, opened: false} : book, tab, cover)
  if (tab === 'time' && filters.length) {
    app.querySelectorAll('.filters input, .filters select').forEach((el, i) => el.value = filters[i])
    filter()
  }
  status()
  if (tab === 'wish') ambient(cover, app.querySelector('.hero'))
  else stopAmbient()
}

function filter() {
  const fields = [...app.querySelectorAll('.filters input, .filters select')]
  $('#list').innerHTML = timeline(book, ...fields.map(el => el.value))
}

async function persist(changes) {
  book = await save({...book, ...changes})
  render()
}

function modal(title, html, cls = '') {
  stopEffects()
  releaseOldEditor()
  delete sheet.dataset.theme
  delete sheet.dataset.kind
  sheet.className = cls
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheetTitle">${title}</h2>
    <button class="round" data-do="close" aria-label="关闭">${icon('X')}</button></div>
    <div class="body">${html}</div><div id="feedback" role="status"></div>`
  if (!sheet.open) {
    history.pushState({sheet: true}, '')
    sheet.showModal()
  }
  sheet.scrollTop = 0
}

function releaseOldEditor() {
  if (stopMic) stopMic()
  stopMic = null
  editing = null
}

function close(pop = false) {
  if (!sheet.open) return
  releaseOldEditor()
  release()
  sheet.close()
  sheet.replaceChildren()
  if (!pop && history.state?.sheet) history.back()
}

function current() {
  return book.tickets.find(t => t.id === activeId)
}

function updateTicket(changes) {
  return persist({tickets: book.tickets.map(t => t.id === activeId ? {...t, ...changes} : t)})
}

function showTicket(reverse = !!current()?.done, flip = false) {
  const t = current()
  if (!t) return toast('原票已移除')
  back = reverse
  release()
  presentEntry(t, reverse ? '那天的回忆' : '双人票', ticketView(t, reverse, flip))
  if (t.done) {
    const face = $('.face')
    face.onpointerdown = event => {
      if (event.clientX < 28 || event.clientX > innerWidth - 28) return
      face.setPointerCapture(event.pointerId)
      face.onpointerup = end => {
        face.onpointerup = null
        if (Math.abs(event.clientX - end.clientX) > 55 && Math.abs(event.clientY - end.clientY) < 35) {
          showTicket(!back, true)
        }
      }
    }
  }
}

function openEditor(note, linked = false) {
  const draft = note ? structuredClone(note) :
    {id: uid(), author: '我', text: '', strokes: [], files: [], date: today(), private: true}
  if (linked) draft.author = linked
  release()
  modal(linked ? '添一句回忆' : '随手记', editor(draft, linked), 'editor')
  editing = {draft, linked, original: note, changed: false}
  draw($('#pad svg'), draft.strokes)
  if (!linked) bindTiming({date: draft.date, timing: draft.timing, maximum: today()})
  $('#text').focus()
}

function bindTiming(options) {
  const root = sheet.querySelector('.timing')
  readTiming = root ? mountPicker(root, {...options, changed: () => { if (editing) editing.changed = true }}) : readTiming
}

function hasContent() {
  return editing && ($('#text').value.trim() || editing.draft.strokes.length || editing.draft.files.length)
}

async function commitDraft(isPrivate) {
  if (stopMic) throw Error('请先结束录音，或取消录音。')
  if (!hasContent()) throw Error('先写一句话，或留下一份附件吧。')
  const {draft, linked} = editing
  const timing = linked ? null : readTiming()
  const date = linked ? current().done : (timing.date && timing.date <= today() ? timing.date : today())
  const next = {...draft, text: $('#text').value, date, private: isPrivate, timing: timing || draft.timing}
  // Closing an edit of a published page must not withdraw that page.
  if (isPrivate && editing.original && !editing.original.private) next.id = uid()
  if (linked && !isPrivate) {
    await updateTicket({entries: [...current().entries, next]})
    showTicket()
    toast('补记已存在本机')
    return
  }
  const notes = [next, ...book.notes.filter(n => n.id !== next.id)]
  await persist({notes, opened: true})
  replayGift = false
  close()
  go(isPrivate ? 'drafts' : 'time')
  const pending = timing && (timing.needsDate || timing.needsTime || (timing.rawDate && timing.date !== timing.rawDate) || (!timing.date && timing.rawDate))
  toast(pending ? (isPrivate ? '私稿已存本机，日期或时间待补' : '已记入本机，日期或时间待补') :
    (isPrivate ? '私稿已存本机，未共享' : '已记入本机时间轴'))
}

async function dismiss(pop = false) {
  if (stopMic) throw Error('请先结束或取消录音。')
  if (hasContent() && editing.changed) {
    if (editing.original && !editing.original.private &&
        !confirm('退出编辑？修改将另存为私稿，时间轴原文不变。')) return
    return commitDraft(true)
  }
  const linked = editing?.linked
  if (linked && !pop) return showTicket()
  if (sheet.classList.contains('envelope')) render()
  close(pop)
}

function go(next) {
  tab = next
  render()
  window.scrollTo(0, 0)
}

async function readFiles(files) {
  const draft = editing.draft
  for (const file of files) {
    try {
      if (draft.files.length >= 6) throw Error('每页最多 6 个附件')
      draft.files.push(await prepare(file))
      editing.changed = true
    } catch (error) {
      toast(error.message)
      break
    }
  }
  release()
  $('#previews').innerHTML = attachments(draft, true)
}

async function toggleMic() {
  if (stopMic) return stopMic()
  const button = $('[data-do=record]')
  try {
    let cancelled = false
    const stop = await record(async blob => {
      stopMic = null
      if (!button.isConnected) return
      button.innerHTML = `${icon('Mic')}录音`
      $('#cancelMic')?.remove()
      if (!cancelled) await run(() => readFiles([blob]))
    })
    stopMic = stop
    button.textContent = '结束录音'
    const cancel = document.createElement('button')
    cancel.id = 'cancelMic'
    cancel.textContent = '取消录音'
    cancel.onclick = () => { cancelled = true; stop() }
    button.after(cancel)
  } catch {
    toast('无法启动麦克风。仍可打字或直接选择音频文件。')
  }
}

function archiveForm(importing) {
  if (!crypto.subtle) throw Error('请用 HTTPS 或本机 localhost 打开，才能使用加密备份。')
  modal(importing ? '恢复本机记录' : '加密备份', `
    <p class="hint">备份包括私稿和所有附件。密码至少 8 位，仅你保管；忘记后无法恢复。</p>
    ${importing ? '<label class="stack">选择沿途备份<input type="file" id="archive" accept=".yantu"></label>' : ''}
    <label class="stack">备份密码<input type="password" id="password" autocomplete="off"></label>
    ${importing ? '<label class="confirm"><input type="checkbox" id="replace">确认用备份替换全部本机记录（含私稿），请先另存当前记录</label>' :
      '<label class="stack">再次输入密码<input type="password" id="repeat" autocomplete="off"></label>'}
    <button class="primary wide" data-do="${importing ? 'recover' : 'download'}">${importing ? '确认恢复' : '下载加密文件'}</button>`)
}

const actions = {
  close: () => dismiss(),
  home: () => go('wish'),
  time: () => go('time'),
  async drafts() {
    if (hasContent() && editing.changed) return commitDraft(true)
    if (stopMic) throw Error('请先结束录音')
    close()
    go('drafts')
  },
  async skip() {
    replayGift = false
    stopEffects()
    await persist({opened: true})
  },
  showGift: replayOpening,
  scenes: () => modal('换一场风景', chooseScenes(sceneFor(personal()))),
  preview(button) {
    preview = button.dataset.theme || ''
    replayOpening()
    if (book.still || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      toast('已减少动态效果，显示静态封面')
    }
  },
  personalize: () => modal('称呼与特别的日子', personalize(personal())),
  clearDate(button) {
    button.parentElement.querySelectorAll('select').forEach(el => el.value = '')
  },
  async savePersonal() {
    const dates = {}
    for (const key of personalDays) {
      const month = $(`#${key}Month`).value, day = $(`#${key}Day`).value
      const value = month || day ? `${month}-${day}` : ''
      if (value && !validDay(value)) throw Error('请选择有效的月和日，或点清空。')
      dates[key] = value
    }
    await persist({nickname:cleanText($('#nickname').value), ...dates})
    link = {}
    preview = ''
    // Drop obsolete prefill after returning from the dialog's history entry.
    window.addEventListener('popstate', () => history.replaceState(null, '', location.pathname), {once:true})
    replayOpening()
  },
  compose: () => modal('准备一封信', composeGift(book.gift)),
  async prepareGift() {
    const message = $('#message').value.trim()
    const title = $('#gift').value.trim()
    if (!message || !title) throw Error('请写下信件和心愿。')
    if (book.gift && !confirm('替换已写好的信？已收下的票会保留。')) return
    await persist({gift: {message, title}, received:false, opened:false})
    replayOpening()
  },
  async letter() {
    replayGift = false
    modal(book.gift ? '给你的一封信' : '给你的一封信 · 示例', letter(book,personal(),cover), 'envelope')
    if (!book.opened) book = await save({...book, opened: true})
  },
  async receive() {
    const title = $('#gift').value.trim()
    if (!title) throw Error('写下想一起做的事吧。')
    const gift = ticket(title)
    gift.sample = !book.gift && title === '坐一趟慢车去看海'
    const prompted = book.prompted
    await persist({tickets: [gift, ...book.tickets], received: true, opened: true, prompted: true})
    activeId = gift.id
    if (prompted || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return showTicket()
    modal('第一张票，收好了', `<p>要把这本小书放到主屏幕吗？</p>
      <div class="actions"><button class="secondary" data-do="later">以后再说</button>
      <button class="primary" data-do="install">教我添加</button></div>`)
  },
  later: () => showTicket(),
  wish() {
    modal('添心愿', `<label class="stack">想一起做什么？<input maxlength="80" id="title" placeholder="比如，坐一趟慢车去看海"></label>
      <button class="primary wide" data-do="add">收进想一起</button>`)
    $('#title').focus()
  },
  async add() {
    const title = $('#title').value.trim()
    if (!title) throw Error('先写一个心愿吧。')
    const next = ticket(title, ['sea', 'camp', 'soup'][book.tickets.length % 3])
    await persist({tickets: [next, ...book.tickets], opened: true})
    activeId = next.id
    showTicket()
  },
  ticket(button) {
    activeId = button.dataset.id
    showTicket()
  },
  async removeTicket() {
    if (!confirm('确定移除这张心愿票？此操作无法撤销。')) return
    await persist({tickets: book.tickets.filter(t => t.id !== activeId)})
    close()
  },
  schedule() {
    modal('约个时间', `<label class="stack">两人选定的日期${dateField()}</label>
      <label class="confirm"><input type="checkbox" id="both">我们已经当面商量好了</label>
      <div class="actions"><button class="secondary" data-do="undated">先不定</button>
      <button class="primary" data-do="agree">约好了</button></div>`)
    bindTiming({date: current().appointments.at(-1) || today(), timing: current().when})
  },
  async agree() {
    if (!$('#both').checked) throw Error('请先确认已经当面商量好。')
    const when = readTiming()
    const date = when.date || ''
    await updateTicket({appointments: [...current().appointments, date], when})
    showTicket()
    toast(when.needsDate || when.needsTime ? '约定已留下，日期或时间待补' : date ? '已记下约定' : '已先记下，日期待定')
  },
  async undated() {
    await updateTicket({appointments: [...current().appointments, '']})
    showTicket()
  },
  finish() {
    modal('我们做到了', `<label class="stack">是哪一天？${dateField()}</label>
      <button class="primary wide" data-do="stamp">${icon('Stamp')}翻面盖章</button>`)
    bindTiming({date: today(), maximum: today()})
  },
  async stamp() {
    const when = readTiming()
    if (when.needsDate) throw Error('日期还没写全，原文留在这里，写全后再盖章。')
    const done = when.date || today()
    if (done > today()) throw Error('实际日期不能晚于今天。原文还在，请改好再盖章。')
    await updateTicket({done, when})
    go('time')
    showTicket(true, true)
  },
  turn: () => showTicket(!back, true),
  async undo() {
    await updateTicket({done: undefined})
    go('wish')
    showTicket(false, true)
  },
  async again() {
    const next = {...ticket(current().title, current().art), from: activeId}
    await persist({tickets: [next, ...book.tickets]})
    activeId = next.id
    go('wish')
    showTicket()
  },
  write: () => openEditor(),
  append: button => openEditor(null, button.dataset.by),
  read(button) {
    const note = book.notes.find(n => n.id === button.dataset.id)
    if (note.private) return openEditor(note)
    presentEntry(note, note.date, noteBody(note) + `<button class="secondary wide" data-do="edit" data-id="${note.id}">编辑记录</button>`)
  },
  edit: button => openEditor(book.notes.find(n => n.id === button.dataset.id)),
  draft: () => commitDraft(true),
  store: () => commitDraft(false),
  attach: () => $('#files').click(),
  remove(button) {
    editing.changed = true
    editing.draft.files.splice(Number(button.dataset.index), 1)
    release()
    $('#previews').innerHTML = attachments(editing.draft, true)
  },
  pen() {
    $('#pad').hidden = !$('#pad').hidden
    $('#text').blur()
    if (!$('#pad').hidden) $('#pad').scrollIntoView({block: 'nearest'})
  },
  erase() {
    editing.changed = true
    editing.draft.strokes.pop()
    $('#pad svg').lastElementChild?.remove()
  },
  record: toggleMic,
  replay: button => replay(button.previousElementSibling,
    book.still || matchMedia('(prefers-reduced-motion: reduce)').matches),
  zoom(button) {
    $('#photo img').src = button.querySelector('img').src
    $('#photo').showModal()
  },
  settings: () => modal('本机与设置', settings(book, cached)),
  install: () => modal('添加到主屏幕', installation(!!installEvent)),
  async prompt() {
    await installEvent.prompt()
    installEvent = null
    close()
  },
  export: () => archiveForm(false),
  import: () => archiveForm(true),
  async download() {
    const password = $('#password').value
    if (password.length < 8 || password !== $('#repeat').value) throw Error('请输入至少 8 位且一致的密码')
    const file = await backup(book, password)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = `沿途-${today()}.yantu`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
    toast('已请求下载，请核对下载目录中的备份文件。')
  },
  async recover() {
    const file = $('#archive').files[0]
    if (!file || !$('#replace').checked) throw Error('请选择文件并确认替换。')
    let copy
    try {
      copy = await restore(file, $('#password').value)
    } catch {
      throw Error('密码不对或备份损坏，原记录未改变。')
    }
    await persist(copy)
    close()
    go('wish')
    toast('已恢复本机数据')
  },
}

async function run(action) {
  if (busy) return
  busy = true
  try {
    await action()
  } catch (error) {
    toast(error.message || '操作未完成，请重试。')
  } finally {
    busy = false
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-do]')
  if (button) run(() => actions[button.dataset.do](button))
})
document.addEventListener('input', event => {
  if (event.target.closest('.filters')) filter()
  if (editing) editing.changed = true
})
sheet.addEventListener('pointerdown', event => {
  if (editing && event.target.closest('.ink')) editing.changed = true
})
document.addEventListener('change', event => {
  if (event.target.id === 'files') {
    const files = [...event.target.files]
    event.target.value = ''
    run(() => readFiles(files))
  }
  if (event.target.id === 'motion') run(() => persist({still: event.target.checked}))
})
$('#photo').onclick = () => $('#photo').close()
sheet.oncancel = event => {
  event.preventDefault()
  run(() => dismiss())
}
window.onpopstate = async () => {
  if (!sheet.open) return
  await run(() => dismiss(true))
  if (sheet.open) history.pushState({sheet: true}, '')
}
function refreshClock() {
  if (!book || sheet.open || document.hidden) return
  const clock = beijing()
  if (clock.date !== cover.date || clock.light !== cover.light) render()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopMic?.()
    stopEffects()
    stopAmbient()
  } else {
    refreshClock()
    if (tab === 'wish' && cover) ambient(cover, app.querySelector('.hero'))
  }
})
window.addEventListener('hashchange', () => {
  if (!book || sheet.open) return
  link = fragment()
  preview = link.preview
  replayOpening()
})
setInterval(refreshClock,60000)
window.addEventListener('pagehide', () => stopMic?.())

if (history.state?.sheet) history.replaceState(null, '')
try {
  book = await load()
  restored = true
} catch {
  book = emptyBook()
}
replayGift = !!(link.name || preview || personalDays.some(key => link[key]))
render()
if (!restored) toast('本机存储不可用，暂时不能保存。')
performance.mark('yantu-ready')
let newDay = true
try {
  newDay = localStorage.getItem('yantu-opening') !== cover.date
  localStorage.setItem('yantu-opening',cover.date)
} catch { /* Storage denied: opening remains usable. */ }
if (tab === 'wish') ambient(cover, app.querySelector('.hero'))
if (replayGift || newDay || !book.opened) celebrate(cover,personal().nickname)
