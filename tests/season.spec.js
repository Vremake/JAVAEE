import {test, expect} from '@playwright/test'
import {beijing, sceneFor, festival, validDay, fragment} from '../season.js'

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
  expect(fragment('#ann=13-02&theme=constructor').preview).toBe('')
  expect(fragment('#ann=13-02').anniversary).toBe('')
  for (const key of ['met','anniversary','her','me']) {
    expect(sceneFor({[key]:'02-06'},null,'',{date:'2027-02-06'}).theme).toBe(key)
  }
  for (const [data,kind] of [[{},'letter'],[{strokes:[[]]},'ink'],[{files:[{type:'image/jpeg'}]},'photo'],
    [{files:[{type:'audio/mp4'}]},'sound'],[{title:'想去海边'},'wish'],[{title:'到了',done:'2026-10-10'},'memory']]) {
    expect(sceneFor({}, {date:'2026-10-10', files:[], strokes:[], ...data}).kind).toBe(kind)
  }
})

test('专属片段不自动写入；编辑后仅本机保存，不虚构周年或改写自写信',async ({page})=>{
  await page.clock.setFixedTime(new Date('2027-02-05T16:01:00Z'))
  await page.goto('/gift.html#to=小云&ann=02-06&met=04-20&her=07-09&me=10-15')
  await expect(page.locator('html')).toHaveAttribute('data-theme','anniversary')
  await expect(page.locator('h1')).toContainText('小云')
  await click(page,'letter')
  await expect(page.locator('.letter')).toContainText('4 月 20 日')
  await expect(page.locator('.letter')).toContainText('7 月 9 日，给你过生日')
  await expect(page.locator('.letter')).toContainText('10 月 15 日，换我来许愿')
  await expect(page.locator('.letter')).toContainText('2 月 6 日')
  await expect(page.locator('.letter')).not.toContainText('周年')
  await click(page,'close')
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme','spring')
  await click(page,'letter')
  await expect(page.locator('.letter')).not.toContainText('小云')
  await click(page,'close')
  await page.goto('/gift.html#to=小云&ann=02-06&met=04-20')
  await click(page,'letter')
  await click(page,'personalize')
  await page.selectOption('#metDay','31')
  await click(page,'savePersonal')
  await expect(page.locator('#feedback')).toContainText('有效的月和日')
  await page.selectOption('#metDay','21')
  await click(page,'savePersonal')
  await expect(page).toHaveURL(/gift\.html$/)
  await page.reload()
  await click(page,'letter')
  await expect(page.locator('.letter')).toContainText('4 月 21 日')
  await click(page,'close')
  await click(page,'time')
  await expect(page.locator('#list .note')).toHaveCount(0)
  await click(page,'settings')
  await click(page,'compose')
  await page.fill('#message','我写下的第一行。')
  await click(page,'prepareGift')
  await expect(page.locator('#sheet')).not.toBeVisible()
  await page.goto('/gift.html#to=小风&met=05-12')
  await click(page,'letter')
  await expect(page.locator('.letter')).toHaveText('我写下的第一行。')
})

test('全屏烟花与花雨不吞操作，减少动态时只留静态画面',async ({page},info)=>{
  await page.goto('/gift.html#theme=spring')
  await expect(page.locator('.burst')).toBeVisible()
  await expect(page.locator('.burst')).toHaveCSS('pointer-events','none')
  await page.waitForTimeout(690)
  await page.screenshot({path:info.outputPath('spring.png')})
  await click(page,'letter')
  await expect(page.locator('.burst')).toHaveCount(0)
  await click(page,'close')
  await click(page,'scenes')
  await page.locator('[data-do=preview][data-theme=love]').click()
  await expect(page.locator('.burst[data-theme=love]')).toBeVisible()
  await page.waitForTimeout(710)
  await page.screenshot({path:info.outputPath('love.png')})
  await page.emulateMedia({reducedMotion:'reduce'})
  await click(page,'showGift')
  await expect(page.locator('.burst')).toHaveCount(0)
  await page.screenshot({path:info.outputPath('love-cover.png')})
  await page.goto('/gift.html#theme=spring&to=小云')
  await expect(page.locator('.burst')).toHaveCount(0)
  await page.screenshot({path:info.outputPath('spring-cover.png')})
  await page.setViewportSize({width:1300,height:850})
  await page.screenshot({path:info.outputPath('spring-wide.png')})
})

test('四个特别日按北京时间切换，寿星文案区分双方，低配可立即写入', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', {value:2}))
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  for (const [md,theme,caption] of [['02-06','met','故事开始'],['04-03','anniversary','我们的纪念日'],
    ['08-05','her','小云的生日'],['09-05','me','我的生日']]) {
    // Force a fresh document, not an intra-page hash navigation out of the editor.
    await page.goto('about:blank')
    await page.clock.setFixedTime(new Date(`2027-${md}T00:05:00+08:00`))
    await page.goto('/gift.html#to=小云&met=02-06&ann=04-03&her=08-05&me=09-05')
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme)
    await expect(page.locator('.burst.lite')).toContainText(caption)
    await click(page,'write')
    await page.fill('#text','正在输入')
    await expect(page.locator('#text')).toHaveValue('正在输入')
  }
})

test('日志按发生日和正文类型独立切换，主页预览不串到日志',async ({page})=>{
  await page.goto('/gift.html#theme=love')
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
