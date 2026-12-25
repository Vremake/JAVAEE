const allowed = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav',
  'audio/x-m4a', 'video/mp4', 'video/webm', 'video/quicktime']

export async function prepare(file) {
  const type = file.type.split(';')[0]
  if (!file.size || file.size > 25 * 1024 * 1024) throw Error('请选择非空且不超过 25 MB 的附件')
  if (type.startsWith('image/') && type !== 'image/svg+xml') {
    // Re-encode the oriented pixels only; never retain the source EXIF/GPS data.
    const image = new Image()
    const url = URL.createObjectURL(file)
    image.src = url
    try {
      await image.decode()
      const scale = Math.min(1, 1920 / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      const data = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .87))
      if (!data) throw Error()
      return {type: data.type, data}
    } catch {
      throw Error('照片读取失败，请尝试 JPG 或 PNG')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  if (!allowed.includes(type)) throw Error('暂不支持这个格式，请换一份照片、音频或短视频')
  return {type, data: new Blob([file], {type})}
}

let urls = []
export function release() {
  urls.forEach(url => URL.revokeObjectURL(url))
  urls = []
}

export function attachments(note, editable = false) {
  return note.files.map(({data, type}, i) => {
    const url = URL.createObjectURL(data)
    urls.push(url)
    const tag = type.split('/')[0]
    const preview = tag === 'image' ? `<button data-do="zoom"><img src="${url}" alt="查看大图"></button>`
      : `<${tag} controls playsinline preload="metadata" src="${url}"></${tag}>`
    return `<figure>${preview}<figcaption>${(data.size / 1048576).toFixed(2)} MB
      ${editable ? `<button data-do="remove" data-index="${i}">移除</button>` : ''}</figcaption></figure>`
  }).join('')
}

export function ink(strokes) {
  return `<svg class="ink" viewBox="0 0 320 145" aria-label="手写笔迹">${strokes.map(points =>
    `<polyline points="${points.join(' ')}" pathLength="1"/>`).join('')}</svg>`
}

export function draw(pad, strokes) {
  let active = null
  let line
  function plot(event) {
    const rect = pad.getBoundingClientRect()
    const x = Math.round((event.clientX - rect.x) * 320 / rect.width)
    const y = Math.round((event.clientY - rect.y) * 145 / rect.height)
    const points = strokes.at(-1)
    points.push([x, y])
    if (points.length === 1) points.push([x + .1, y])
    line.setAttribute('points', points.join(' '))
  }
  pad.onpointerdown = event => {
    if (active !== null) return
    active = event.pointerId
    pad.setPointerCapture(active)
    strokes.push([])
    line = document.createElementNS(pad.namespaceURI, 'polyline')
    pad.append(line)
    plot(event)
  }
  pad.onpointermove = event => {
    if (active === event.pointerId) plot(event)
  }
  pad.onlostpointercapture = event => {
    if (active === event.pointerId) active = null
  }
}

export function replay(pad, still) {
  const paths = [...pad.children]
  const ms = 1500 / paths.length
  paths.forEach((line, i) => {
    line.getAnimations().forEach(animation => animation.cancel())
    if (still) return
    line.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}],
      {duration: ms, delay: i * ms, fill: 'backwards'})
  })
}

export async function record(onStop) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    throw Error('当前浏览器不支持录音，可以直接添加音频文件。')
  }
  const stream = await navigator.mediaDevices.getUserMedia({audio: true})
  const releaseMic = () => stream.getTracks().forEach(track => track.stop())
  try {
    const recorder = new MediaRecorder(stream)
    const chunks = []
    recorder.ondataavailable = event => chunks.push(event.data)
    recorder.onstop = () => {
      clearTimeout(timer)
      releaseMic()
      onStop(new Blob(chunks, {type: recorder.mimeType || chunks[0]?.type}))
    }
    recorder.start()
    const stop = () => {
      if (recorder.state !== 'inactive') recorder.stop()
      releaseMic()
    }
    const timer = setTimeout(stop, 30000)
    return stop
  } catch (error) {
    releaseMic()
    throw error
  }
}
