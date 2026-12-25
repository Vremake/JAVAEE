import {
  createElement, Settings, LockKeyhole, Tickets, History, PenLine, ArrowRight, Mail,
  Plus, CalendarDays, BookOpen, X, ChevronRight, Images, Mic, PenTool, Undo2,
  Stamp, RefreshCw, Download, Upload, Smartphone, Search, RotateCcw,
  Repeat2, Feather, WifiOff, Bookmark,
} from 'lucide'
import coast from './coast.svg?raw'
import {stamp, plane, brand} from './art.js'
import {ink, attachments} from './media.js'
import {today} from './store.js'

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icons = {Settings, LockKeyhole, Tickets, History, PenLine, ArrowRight, Mail,
  Plus, CalendarDays, BookOpen, X, ChevronRight, Images, Mic, PenTool, Undo2,
  Stamp, RefreshCw, Download, Upload, Smartphone, Search, RotateCcw,
  Repeat2, Feather, WifiOff, Bookmark}
export const icon = name => createElement(icons[name], {'aria-hidden': true}).outerHTML
const btn = (action, label, cls = '', more = '') =>
  `<button data-do="${action}" class="${cls}" ${more}>${label}</button>`
export const dateField = (date, past = false) => `<input type="date" aria-label="日期" id="date" required
  value="${escape(date)}" ${past ? `max="${today()}"` : ''}>`
const samples = t => t.sample ? '<small>示例</small>' : ''
const displayDate = date => date.replaceAll('-', '.')
const label = t => t.done ? '已实现' : t.appointments.at(-1) ? '约好了' : '想做'
const appointment = t => displayDate(t.done || t.appointments.at(-1) || '日期待定')
const receipt = t => `<span class="seal">沿途 · 已实现<b>${displayDate(t.done)}</b>一起记事本</span>`

function card(t, book) {
  const number = String(book.tickets.length - book.tickets.indexOf(t)).padStart(3, '0')
  return btn('ticket', `${stamp(t.art)}
    <span class="ticket-info">
      <span class="row"><span class="badge ${t.done ? 'done' : t.appointments.at(-1) ? 'set' : ''}">${label(t)}</span>${samples(t)}</span>
      <strong>${escape(t.title)}</strong>
      <span class="meta">${icon('CalendarDays')}${appointment(t)}</span>
    </span>
    <span class="stub"><span class="serial">NO. ${number}</span><span class="code"></span></span>`,
  'ticket', `data-id="${t.id}"`)
}

function hero({opened, gift, received}) {
  return `<section class="hero ${opened ? 'daily' : 'first'}">${coast}
    <div class="lead">
    ${opened ? `<h1>今天，想记点什么？</h1>
      <button class="prompt" data-do="write">${icon('PenLine')}写下这一刻… ${icon('ArrowRight')}</button>
      ${btn('letter', `${icon('Bookmark')}${received ? '重读' : '打开'}${gift ? '这封信' : '示例信'}`, 'minor')}` :
    `${plane}<h1>有封信，给你<svg viewBox="0 0 42 40" aria-hidden="true"><path d="M18 36C15 30-6 12 6 7q8-4 13 10C24-5 43 1 37 14Q33 23 18 36Z" fill="none" stroke="#cf6848" stroke-width="3" stroke-linejoin="round"/></svg></h1>
    <p>想把你随口说的「下次一起」，<br>都找个地方好好放着。</p>
    <div class="row">${btn('letter', `${icon('Mail')}拆开这封信 ${icon('ArrowRight')}`, 'primary open')}
      ${btn('skip', '跳过', 'minor')}</div>`}
    </div>
  </section>`
}

export function home(book, tab) {
  const wishes = book.tickets.filter(t => !t.done)
  const drafts = book.notes.filter(n => n.private)
  return `<header><div class="brand">${brand}<span>沿途</span><em>一起记事本</em></div>
    <div class="row">${btn('settings', '', 'local', 'id="local"')}
      ${btn('settings', icon('Settings'), 'round', 'aria-label="设置"')}</div>
    </header>
    <main>${tab === 'wish' ? `${hero(book)}
      <div class="section-heading"><h2>想一起 <small>${wishes.length}</small></h2>
      ${btn('wish', `${icon('Plus')} 添心愿`, 'secondary')}</div>
      <div class="cards">${wishes.map(t => card(t, book)).join('') ||
        btn('wish', '下一站，想一起去哪儿？', 'empty')}</div>` :
    tab === 'time' ? `<div class="section-heading"><h2>走过的日子</h2>
      ${btn('drafts', `${icon('LockKeyhole')}私稿 ${drafts.length}`, 'secondary')}</div>
      <div class="filters"><label>${icon('Search')}<input type="search" placeholder="找找那天的事" aria-label="关键词"></label>
      <input type="month" aria-label="月份"><select aria-label="补记人"><option value="">全部人</option><option>我</option><option>你</option></select></div>
      <div id="list">${timeline(book)}</div>` :
    `<div class="section-heading"><h2>我的私稿</h2>${btn('time', '返回时间轴', 'secondary')}</div>
      <p class="hint">仅存在此浏览器，不会自动分享。共用设备时，能打开本子的人也能看到私稿。</p>
      <div class="cards">${drafts.map(noteCard).join('') || '<p class="empty">还没有私稿</p>'}</div>`}</main>
    <nav aria-label="底部导航"><div>
    ${btn('home', `${icon('Tickets')}想一起`, tab === 'wish' ? 'active' : '')}
    ${btn('write', `<span>${icon('PenLine')}</span>随手记`, 'write')}
    ${btn('time', `${icon('History')}时间轴`, tab !== 'wish' ? 'active' : '')}
    </div></nav>`
}

function noteCard(n) {
  return btn('read', `<span class="meta">${icon(n.private ? 'LockKeyhole' : 'BookOpen')}${displayDate(n.date)}
    ${n.files.length ? ` · ${n.files.length} 个附件` : ''}${n.strokes.length ? ' · 手写' : ''}</span>
    <strong>${escape(n.text || '这一刻')}</strong>${icon('ChevronRight')}`, 'note', `data-id="${n.id}"`)
}

export function timeline(book, search = '', month = '', by = '') {
  const matches = n => (!by || by === n.author) && n.text.includes(search)
  const rows = [
    ...book.notes.filter(n => !n.private && matches(n)),
    ...book.tickets.filter(t => t.done && ((!by && t.title.includes(search)) ||
      t.entries.some(n => matches(n) || (n.author === by && t.title.includes(search))))),
  ].map(row => ({row, day: row.done || row.date}))
    .filter(({day}) => day.startsWith(month)).sort((a, b) => b.day.localeCompare(a.day))
  let group
  return rows.map(({row, day}) => {
    const date = day.slice(0, 7)
    const title = group !== date ? `<h3>${date.replace('-', ' 年 ')} 月</h3>` : ''
    group = date
    return title + (row.done ? card(row, book) : noteCard(row))
  }).join('') || `<div class="empty">${search || month || by ? '没找到这一页，换个条件试试。' :
    `${stamp('sea')}<p>走过的心愿、随手记下的小事，都会留在这里。</p>${btn('write', '写下第一笔', 'primary')}`}</div>`
}

export function composeGift(gift) {
  return `<p class="hint">仅在本机当面拆开，不会发送链接。交出设备前请留意：对方也可以看到其他记录和私稿。</p>
    <label class="stack">想说的话<textarea id="message" maxlength="2000" placeholder="还记得那天吗？">${escape(gift?.message || '')}</textarea></label>
    <label class="stack">夹在信里的双人票<input id="gift" maxlength="80" value="${escape(gift?.title || '坐一趟慢车去看海')}"></label>
    ${btn('prepareGift', '封好信，回到开场', 'primary wide')}`
}

export function letter({received, gift}) {
  return `<article class="letter">
    ${stamp('sea')}${gift ? `<p class="text personal">${escape(gift.message)}</p>` : `<p>小禾：</p>
    <p>还记得没赶上末班车的那晚吗？我们走到那家通宵面馆，你说，要是这条路一直通到海边就好了。</p>
    <p>后来我查了查，还真有一班慢车。我把第一张票夹在这里。下一张，换你来写，好不好？</p>`}
  </article>
  ${received ? btn('close', '收好信', 'primary wide') :
    `<label class="stack">双人票 · 可以改成你的心愿<input id="gift" maxlength="80" value="${escape(gift?.title || '坐一趟慢车去看海')}"></label>
    ${btn('receive', `${icon('Tickets')}收下这张票`, 'primary wide')}`}`
}

export function noteBody(n) {
  return `<p class="text">${escape(n.text)}</p>
    ${n.strokes.length ? `${ink(n.strokes)}${btn('replay', `${icon('RotateCcw')}回放笔迹`, 'minor')}` : ''}
    ${attachments(n)}`
}

export function ticketView(t, back, flipped) {
  const date = t.appointments.at(-1)
  return `<div class="page ${flipped ? 'flip' : ''}">
    <div class="face">${stamp(t.art)}
      <div><span class="badge">${back ? '那一天' : '有一天'}</span> ${samples(t)}
      <h3>${escape(t.title)}</h3></div>${back ? receipt(t) : ''}
    </div>
    ${back ? `<p class="hint">同机轮流补记 · “我”和“你”是署名，不是独立账号。</p>
      ${['我','你'].map(by => `<section class="entry"><div class="row"><b>${by}记得</b>
        ${btn('append', `${icon('Plus')}补记`, 'secondary', `data-by="${by}" aria-label="${by}来补记"`)}</div>
        ${t.entries.filter(n => n.author === by).map(n => `<article>${noteBody(n)}</article>`).join('') ||
          '<p class="hint">留一行给那天的你。</p>'}</section>`).join('')}
      <div class="actions">${btn('turn', `${icon('RefreshCw')}翻回正面`, 'secondary')}
      ${btn('again', `${icon('Repeat2')}再来一次`, 'primary')}</div>
      ${btn('undo', '撤销盖章，保留补记', 'minor wide')}` :
    `<p class="meta">${icon('CalendarDays')}${date ? `约好了 · ${displayDate(date)}` : '日期待定'}</p>
      ${t.appointments.length > 1 ? `<p class="hint">之前的约定：${t.appointments.slice(0,-1).map(d => escape(d || '待定')).join('、')}</p>` : ''}
      ${t.done ? btn('turn', `${icon('RefreshCw')}翻到那一天`, 'primary wide') :
      `<div class="actions">${btn('schedule', `${icon('CalendarDays')}${date ? '改期' : '约个时间'}`, 'secondary')}
        ${btn('finish', `${icon('Stamp')}我们做到了`, 'primary')}</div>`}
      ${t.from ? btn('ticket', '上一次的票 →', 'minor wide', `data-id="${t.from}"`) : ''}
      ${!t.done && !t.entries.length ? btn('removeTicket', '移除心愿', 'minor wide') : ''}`}
    </div>`
}

export function editor(note, linked) {
  return `${linked ? `<p class="hint">以「${note.author}」署名补记 · 仅此浏览器</p>` :
      `<div class="row">${dateField(note.date, true)}${btn('drafts', '我的私稿', 'minor')}</div>`}
    <textarea id="text" maxlength="20000" placeholder="写下这一刻…" aria-label="记录内容">${escape(note.text)}</textarea>
    <div class="tools">
      ${btn('attach', `${icon('Images')}附件`)}
      ${btn('pen', `${icon('PenTool')}手写`)}
      ${btn('record', `${icon('Mic')}录音`)}
    </div>
    <input type="file" accept="image/*,audio/*,video/*" id="files" multiple hidden>
    <p class="hint">单件 ≤ 25 MB。照片仅存去定位的压缩图；音视频保留原件，可能含位置。录音最长 30 秒。</p>
    <div id="pad" ${note.strokes.length ? '' : 'hidden'}>${ink(note.strokes)}
      ${btn('erase', `${icon('Undo2')}撤销一笔`, 'minor')}</div>
    <div id="previews">${attachments(note, true)}</div>
    <div class="actions sticky">${btn('draft', '存私稿', 'secondary')}
      ${btn('store', linked ? '保存补记' : '记入时间轴', 'primary')}</div>`
}

export function settings(book, cached) {
  return `<p class="hint">本机版 · 不上传，不跨设备同步。任何能访问此浏览器的人都能看到记录和私稿。浏览器存储未单独加密，清理网站数据可能丢失记录，请定期另存备份。</p>
    <p class="meta">${icon('WifiOff')}${cached ? '已缓存应用，可离线回访' : '离线缓存尚未就绪'}</p>
    ${btn('install', `${icon('Smartphone')}添加到主屏幕 ${icon('ChevronRight')}`, 'option')}
    ${btn('compose', `${icon('PenLine')}${book.gift ? '重新写信' : '准备一封信'} ${icon('ChevronRight')}`, 'option')}
    ${btn('showGift', `${icon('Mail')}重看拆信开场 ${icon('ChevronRight')}`, 'option')}
    <label class="option">${icon('Feather')}减少动态效果<input id="motion" type="checkbox" ${book.still ? 'checked' : ''}></label>
    ${btn('export', `${icon('Download')}导出加密备份 ${icon('ChevronRight')}`, 'option')}
    ${btn('import', `${icon('Upload')}从备份恢复 ${icon('ChevronRight')}`, 'option')}
    <p class="hint">预置信件和初始票是虚构示例。共同使用前，请先用示例验证备份与恢复。暂无账号隔离、邀请或在线配对。</p>`
}

export function installation(canPrompt) {
  return `<p>iPhone：在 Safari 打开，点分享 → 添加到主屏幕，若有「作为网页 App 打开」请开启。</p>
   <p>安卓：在 Chrome 菜单选择「安装应用」或「添加到主屏幕」。</p>
   <p class="hint">安装需要 HTTPS 或本机 localhost。聊天内打不开时，请换系统浏览器；没有安装菜单也可继续用网页版。独立窗口可能使用另一份存储，请先从原浏览器导出备份。</p>
   ${canPrompt ? btn('prompt', '安装沿途', 'primary wide') : ''}`
}
