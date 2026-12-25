import {themes} from './season.js'
import {centerpiece, lantern} from './ornaments.js'

const colors = {
  spring: ['#ffe37b', '#ff6840', '#fff7be', '#ffb737'],
  gold: ['#ffda64', '#fff8ba', '#f58550', '#fff1c7'],
  love: ['#ffadb9', '#fb6d86', '#ffe7c7', '#fff3e4'],
  met: ['#fff2bd', '#fff5f1', '#ff8c99', '#ffced3'],
  her: ['#ffccd8', '#ffed86', '#ffeae4', '#fd89a2'],
  me: ['#69d8fa', '#ffd267', '#ffffff', '#ff9e60'],
  anniversary: ['#ff91ae', '#ffdb74', '#fffbca', '#f4567d'],
  moon: ['#ffe5a1', '#e7a053', '#fff3cd', '#ffcd6b'],
  stars: ['#f2ceff', '#8cdfff', '#fffaba', '#ffaeba'],
  snow: ['#c9f1ff', '#e5e0ff', '#f9ffff', '#acd4fe'],
  river: ['#6df1df', '#b9ebf7', '#fff79d', '#52c5cd'],
  leaves: ['#8bcd93', '#c2eeac', '#e2eb97', '#7ce3c9'],
}
const pi = Math.PI
const turn = pi*2
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const clamp = n => Math.max(0, Math.min(1, n))
const heart = new Path2D('M0 9C-23-6-7-15 0-6 8-16 22-5 0 9')
const petal = new Path2D('M0 12Q-14 0-5-11L0-8 4-11Q15-3 0 12')
const star = new Path2D('M0-12Q1-1 10 0 1 1 0 12-1 1-10 0-1-1 0-12')
const note = new Path2D('M-6-8 8-12V4C8 10-2 9 1 4Q3 1 6 2V-7L-4-4V8C-4 15-15 13-12 8Q-10 5-6 6Z')
const leaf = new Path2D('M-8 10Q-12-6 8-12 12 4-8 10L4-6Z')
const frame = new Path2D('M-9-10H9V11H-9ZM-7-8V6H7V-8Z')
const shapes = {
  met:[petal,frame,petal], her:[heart,petal,star], me:[star,star,heart],
  spring: [star, petal], love: [petal, heart, petal], anniversary: [heart, star],
  leaves:[leaf], river:[leaf,star], moon:[star,petal], gold:[star], snow:[star], stars:[star,heart],
}
const byKind = {wish:star, memory:heart, photo:frame, sound:note, ink:leaf, letter:petal}

function firework(ctx, x, y, radius, time, count, palette, heartShape) {
  if (time < 0 || time > 1) return
  const distance = 1 - (1-time)**3
  ctx.save()
  ctx.translate(x, y + time*time*radius*.42)
  ctx.lineCap = 'round'
  for (let i=0; i<count; i++) {
    const angle = i/count*turn
    const a = Math.cos(angle), b = Math.sin(angle)
    const size = radius * (i%4 === 0 ? .65 : 1) * (.93+.07*Math.sin(i*75))
    const dx = size * (heartShape ? b**3 : a)
    const dy = size * (heartShape ? (-13*a+5*Math.cos(2*angle)+2*Math.cos(3*angle)+Math.cos(4*angle))/16 : b)
    const start = distance - Math.min(distance, .35*(1-time)**2)
    ctx.globalAlpha = (1-time**2)*.9
    ctx.strokeStyle = palette[i%4]
    ctx.lineWidth = (1.5+radius/140)*(1-time)
    ctx.beginPath()
    ctx.moveTo(dx*start, dy*start)
    ctx.lineTo(dx*distance, dy*distance)
    ctx.stroke()
    ctx.fillStyle = '#fffbd5'
    ctx.beginPath()
    ctx.arc(dx*distance, dy*distance, (.8+radius/100)*(1-time*.6), 0, turn)
    ctx.fill()
  }
  ctx.restore()
}

// A finite, time-based particle pass. Keep the underlying app interactive at every frame.
function drawBurst(canvas, scene, mini, lite) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const w = innerWidth, h = innerHeight
  const short = Math.min(w,h)
  const scale = Math.min(devicePixelRatio, lite ? 1 : 1.6, Math.sqrt(2300000/(w*h)))
  canvas.width = Math.round(w*scale)
  canvas.height = Math.round(h*scale)
  ctx.scale(scale, scale)
  const {theme, kind} = scene
  const palette = colors[theme]
  const fireworks = ['gold','spring','stars','anniversary','love','her','me'].includes(theme)
  const heartShape = ['love','anniversary','stars','her'].includes(theme)
  const particles = Array.from({length:lite ? 34 : mini ? 56 : 124}, (_, i) => {
    const angle = i*2.39996
    const picks = shapes[theme]
    return {
      shape: i%3 === 0 && byKind[kind] ? byKind[kind] : picks[i%picks.length],
      dx: Math.cos(angle)*w*.76, dy: Math.sin(angle)*h*.77,
      phase: Math.random(), spin: (Math.random()-.5)*8,
      size: .18+Math.random()**3 * (mini ? 1.2 : 3.3), color: palette[i%4],
    }
  })
  let raf, last = 0
  const start = performance.now()
  const paint = now => {
    const t = (now-start)/(mini ? 1300 : 2850)
    if (t >= 1) return
    raf = requestAnimationFrame(paint)
    if (last && now-last < (lite ? 31 : 14)) return
    last = now
    ctx.clearRect(0,0,w,h)
    if (fireworks) {
      const rays = lite ? 28 : 64
      firework(ctx, w*.21, h*.23, short*.31, t*2+.08, rays, palette, heartShape)
      firework(ctx, w*.83, h*.31, short*.36, t*2.1-.28, rays, palette, heartShape)
      firework(ctx, w*.5, h*.43, short*.64, t*2.4-1.06, rays*2, palette, heartShape)
      if (!lite) firework(ctx, w*.19, h*.76, short*.32, t*2.3-.77, rays, palette, false)
    }
    for (const p of particles) {
      const z = (p.phase + t*(mini ? .95 : 1.85)) % 1
      const r = .055 + .98*z**2
      const x = w*.5 + r*p.dx + Math.sin(z*4+p.spin)*short*.08
      const y = h*.46 + r*p.dy + z*z*short*.13
      ctx.save()
      ctx.translate(x,y)
      ctx.fillStyle = p.color
      ctx.globalAlpha = clamp(z*6)*clamp((1-t)*4)
      if (!mini && p.size < .32 && t<.65) {
        ctx.strokeStyle = p.color
        ctx.lineWidth = .5+z
        ctx.beginPath()
        ctx.moveTo(0,0)
        ctx.lineTo(-r*p.dx*.26, -r*p.dy*.26)
        ctx.stroke()
      }
      ctx.rotate(p.spin*(z+.2))
      const s = (.05+z*z*1.65)*p.size*Math.min(1.5,short/390)
      ctx.scale(s*(p.shape === petal ? Math.sin(p.phase*9+z*6) : 1),s)
      ctx.fill(p.shape)
      if (s > .9) {
        ctx.lineWidth = .42
        ctx.strokeStyle = '#fffbce'
        ctx.stroke(p.shape)
      }
      ctx.restore()
    }
  }
  paint(start)
  return () => cancelAnimationFrame(raf)
}

let stop = () => {}
let hushAmbient = () => {}
export const stopEffects = () => stop()
export const stopAmbient = () => hushAmbient()
for (const event of ['pointerdown','keydown','wheel','pagehide']) {
  window.addEventListener(event, stopEffects, {passive:true, capture:true})
}
reduced.addEventListener('change', () => { stopEffects(); hushAmbient() })

function motionOff() {
  return document.documentElement.classList.contains('still') || reduced.matches || document.hidden
}

function drawAmbient(canvas, scene, lite) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const host = canvas.parentElement
  const palette = colors[scene.theme] || colors.love
  const bits = Array.from({length: lite ? 18 : 34}, (_, i) => ({
    x: Math.random(), y: Math.random(),
    r: 4 + (i%5), s: .12 + (i%7)*.03,
    spin: (i%2 ? 1 : -1) * (.4 + (i%5)*.08),
    color: palette[i%4], kind: i%3,
  }))
  let raf, last = 0, alive = true
  const paint = now => {
    if (!alive) return
    raf = requestAnimationFrame(paint)
    if (last && now-last < (lite ? 32 : 16)) return
    last = now
    const w = host.clientWidth || innerWidth
    const h = host.clientHeight || innerHeight
    const scale = Math.min(devicePixelRatio, lite ? 1 : 1.5)
    if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
      canvas.width = Math.round(w*scale)
      canvas.height = Math.round(h*scale)
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,w,h)
    const t = now / 1000
    for (const p of bits) {
      p.y = (p.y + p.s/h*1.8) % 1.08
      const x = (p.x + Math.sin(t*p.spin + p.r)*.012) * w
      const y = p.y * h - 12
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(t*p.spin)
      ctx.globalAlpha = .55
      ctx.fillStyle = p.color
      if (p.kind === 0) ctx.fill(heart)
      else if (p.kind === 1) ctx.fill(petal)
      else {
        ctx.beginPath()
        ctx.arc(0,0,p.r*.35,0,turn)
        ctx.fill()
      }
      ctx.restore()
    }
  }
  paint(0)
  return () => { alive = false; cancelAnimationFrame(raf) }
}

export function ambient(scene, parent) {
  hushAmbient()
  if (!parent || motionOff()) return
  const lite = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2 || navigator.connection?.saveData
  const layer = document.createElement('canvas')
  layer.className = 'ambient'
  layer.setAttribute('aria-hidden','true')
  parent.append(layer)
  const cancel = drawAmbient(layer, scene, lite)
  hushAmbient = () => {
    cancel()
    layer.remove()
    hushAmbient = () => {}
  }
}

export function celebrate(scene, name, parent = document.body) {
  stopEffects()
  if (motionOff()) return
  const mini = scene.kind !== 'home'
  const lite = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2 || navigator.connection?.saveData
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden','true')
  layer.className = `burst ${mini ? 'small' : ''} ${lite ? 'lite' : ''}`
  layer.dataset.theme = scene.theme
  layer.dataset.light = scene.light
  const spring = scene.theme === 'spring'
  layer.innerHTML = `<canvas></canvas>${mini ? '' : `
    ${spring ? `<svg class="hanging" viewBox="0 0 390 480" preserveAspectRatio="xMidYMin meet">
      ${lantern(52,68,1.15,-8)}${lantern(129,33,.57,5)}${lantern(329,99,1.28,7)}${lantern(251,43,.76,-3)}
    </svg>` : ''}
    <div class="rush">${centerpiece(scene.theme)}
      <strong>${themes[scene.theme][1]}</strong><span></span>
    </div>`}`
  if (!mini) {
    const line = {
      her:`今天是${name || '你'}的生日`,
      me:'我的生日 · 一起许愿',
      met:'故事开始的那一天',
      anniversary: name ? `致 ${name} · 我们的纪念日` : '我们的纪念日',
    }[scene.theme]
    layer.querySelector('span').textContent = line || (name ? `致 ${name}` : "I knew we'd be talking for a long time")
  }
  parent.append(layer)
  const cancel = drawBurst(layer.firstElementChild, scene, mini, lite)
  const end = setTimeout(stopEffects, mini ? 1300 : 2850)
  stop = () => {
    clearTimeout(end)
    cancel()
    layer.remove()
    stop = () => {}
  }
}
