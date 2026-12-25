import {test, expect} from '@playwright/test'
import {beijing, sceneFor, festival, validDay, fragment, keepsake} from '../season.js'
import {quotes} from '../quotes.js'

const click = (page, action) => page.locator(`[data-do="${action}"]`).first().click()

test('按北京日界线、农历非闰月和节气识别节日', () => {
  expect(beijing(new Date('2027-02-05T16:00:00Z'))).toEqual({date:'2027-02-06', light:'night'})
  expect(beijing(new Date('2027-02-05T15:59:59Z')).date).toBe('2027-02-05')
  expect(['22','02','10','13'].map(h => beijing(new Date(`2026-12-01T${h}:00:00Z`)).light))
    .toEqual(['morning','day','dusk','night'])
  const dates = {
    '2024-04-04':'清明', '2026-04-05':'清明', '2026-02-16':'除夕', '2026-02-17':'春节',
    '2027-02-05':'除夕', '2027-02-06':'春节', '2027-02-20':'元宵', '2026-06-19':'端午',
    '2026-08-19':'七夕', '2026-09-25':'中秋', '2026-10-18':'重阳', '2026-12-22':'冬至',
    '2026-10-01':'国庆', '2025-10-06':'中秋', '2027-01-01':'元旦', '2026-05-01':'劳动节',
    '2026-02-14':'情人节', '2025-08-29':'七夕',
  }
  for (const [date,label] of Object.entries(dates)) expect(festival(date)?.[1], date).toBe(label)
  expect(festival('2025-08-01')).toBeUndefined()
  expect(validDay('02-29')).toBe(true)
  expect(validDay('02-30')).toBe(false)
  expect(fragment('#ann=13-02&theme=love').preview).toBe('')
  expect(keepsake).toEqual({nickname:'鑫鑫', met:'01-31', anniversary:'03-13', her:'06-06', me:'07-11'})
  for (const key of ['met','anniversary','her','me']) {
    expect(sceneFor(keepsake,null,'',{date:`2027-${keepsake[key]}`}).theme).toBe(key)
  }
  for (const [data,kind] of [[{},'letter'],[{strokes:[[]]},'ink'],[{files:[{type:'image/jpeg'}]},'photo'],
    [{files:[{type:'audio/mp4'}]},'sound'],[{title:'想去海边'},'wish'],[{title:'到了',done:'2026-10-10'},'memory']]) {
    expect(sceneFor({}, {date:'2026-10-10', files:[], strokes:[], ...data}).kind).toBe(kind)
  }
  expect(quotes.every(item => item.en && item.zh && item.film)).toBe(true)
})

test('普通打开即固定称呼和日期，页面没有编辑入口，链接参数无效',async ({page})=>{
  await page.clock.setFixedTime(new Date('2027-03-13T00:05:00+08:00'))
  await page.goto('/#to=小云&ann=02-06&met=04-20&her=07-09&me=10-15')
  await expect(page.locator('html')).toHaveAttribute('data-theme','anniversary')
  await expect(page.locator('.burst')).toContainText('鑫鑫')
  await expect(page.locator('body')).not.toContainText('小云')
  await click(page,'letter')
  await expect(page.locator('.letter')).toContainText('亲爱的鑫鑫')
  await expect(page.locator('.letter')).toContainText("We'll always have Paris.")
  await expect(page.locator('.letter')).toContainText('我们永远地拥有巴黎')
  await expect(page.locator('.letter')).toContainText('《卡萨布兰卡》')
  await expect(page.locator('[data-do=personalize]')).toHaveCount(0)
  await expect(page.locator('#nickname')).toHaveCount(0)
  await click(page,'close')
  await click(page,'settings')
  await expect(page.locator('#sheet')).not.toContainText('称呼与特别的日子')
  await expect(page.locator('#sheet [data-do=letter]')).toBeVisible()
  await expect(page.locator('#sheet [data-do=scenes]')).toBeVisible()
  await expect(page.locator('#sheet [data-do=showGift]')).toBeVisible()
})

test('全屏烟花与花雨不吞操作，减少动态时只留静态画面',async ({page},info)=>{
  await page.goto('/')
  await click(page,'settings')
  await click(page,'scenes')
  await page.locator('[data-do=preview][data-theme=spring]').click()
  await expect(page.locator('.burst')).toBeVisible()
  await expect(page.locator('.burst')).toHaveCSS('pointer-events','none')
  await page.waitForTimeout(690)
  await page.screenshot({path:info.outputPath('spring.png')})
  await click(page,'letter')
  await expect(page.locator('.burst')).toHaveCount(0)
  await click(page,'close')
  await click(page,'settings')
  await click(page,'scenes')
  await page.locator('[data-do=preview][data-theme=love]').click()
  await expect(page.locator('.burst[data-theme=love]')).toBeVisible()
  await page.waitForTimeout(710)
  await page.screenshot({path:info.outputPath('love.png')})
  await page.emulateMedia({reducedMotion:'reduce'})
  await click(page,'settings')
  await click(page,'showGift')
  await expect(page.locator('.burst')).toHaveCount(0)
  await page.screenshot({path:info.outputPath('love-cover.png')})
  await page.setViewportSize({width:1300,height:850})
  await page.screenshot({path:info.outputPath('spring-wide.png')})
})

test('四个特别日按北京时间切换，寿星文案区分双方，低配可立即写入', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', {value:2}))
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  for (const [md,theme,caption] of [['01-31','met','故事开始'],['03-13','anniversary','我们的纪念日'],
    ['06-06','her','鑫鑫的生日'],['07-11','me','我的生日']]) {
    await page.goto('about:blank')
    await page.clock.setFixedTime(new Date(`2027-${md}T00:05:00+08:00`))
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme)
    await expect(page.locator('.burst.lite')).toContainText(caption)
    await click(page,'write')
    await page.fill('#text','正在输入')
    await expect(page.locator('#text')).toHaveValue('正在输入')
  }
})

test('日志按发生日和正文类型独立切换，主页预览不串到日志',async ({page})=>{
  await page.goto('/')
  await click(page,'settings')
  await click(page,'scenes')
  await page.locator('[data-do=preview][data-theme=love]').click()
  await click(page,'write')
  await page.fill('#text','月光')
  await page.fill('#date','2024-09-17')
  await click(page,'store')
  await click(page,'read')
  await expect(page.locator('#sheet')).toHaveAttribute('data-theme','moon')
  await expect(page.locator('.occasion')).toContainText('中秋')
  await click(page,'close')
  await click(page,'write')
  await page.fill('#text','画面')
  await page.fill('#date','2024-09-18')
  await page.setInputFiles('#files','public/icon-192.png')
  await expect(page.locator('figure')).toBeVisible()
  await click(page,'store')
  await click(page,'read')
  await expect(page.locator('#sheet')).toHaveAttribute('data-kind','photo')
  await expect(page.locator('.occasion')).toContainText('光影')
})

test('首屏和日常页花瓣与海岸持续移动，减少动态时静止', async ({page}) => {
  await page.goto('/')
  const drift = page.locator('.drift i').first()
  await expect(drift).toBeVisible()
  const first = await drift.evaluate(node => getComputedStyle(node).transform)
  await page.waitForTimeout(480)
  const second = await drift.evaluate(node => getComputedStyle(node).transform)
  expect(second).not.toBe(first)
  const cloud = page.locator('.coast .clouds')
  const cloudA = await cloud.evaluate(node => getComputedStyle(node).transform)
  await page.waitForTimeout(480)
  const cloudB = await cloud.evaluate(node => getComputedStyle(node).transform)
  expect(cloudB).not.toBe(cloudA)
  await click(page, 'skip')
  await expect(page.locator('.hero.daily')).toBeVisible()
  await expect(page.locator('.hero .scenes')).toHaveCount(0)
  await expect(page.locator('.hero [data-do=letter]')).toHaveCount(0)
  await expect(page.locator('.hero [data-do=scenes]')).toHaveCount(0)
  await expect(page.locator('.hero [data-do=showGift]')).toHaveCount(0)
  await expect(page.locator('.prompt-quote blockquote')).not.toBeEmpty()
  await expect(page.locator('.prompt-quote .zh')).not.toBeEmpty()
  const daily = page.locator('.drift i').first()
  const dailyA = await daily.evaluate(node => getComputedStyle(node).transform)
  await page.waitForTimeout(480)
  const dailyB = await daily.evaluate(node => getComputedStyle(node).transform)
  expect(dailyB).not.toBe(dailyA)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
})

test('拆信以展开呈现，信笺用手写字体并给出原文和译文', async ({page}) => {
  await page.goto('/')
  await click(page, 'letter')
  await expect(page.locator('dialog.envelope')).toBeVisible()
  await expect(page.locator('.letter.unfold')).toBeVisible()
  const font = await page.locator('.letter').evaluate(node => getComputedStyle(node).fontFamily)
  expect(font).toMatch(/Ink|Kaiti|楷/i)
  await expect(page.locator('.letter-quote')).toHaveCount(3)
  await expect(page.locator('.letter')).not.toContainText('第一次见到你')
  await expect(page.locator('.letter')).not.toContainText('纪念日')
})
