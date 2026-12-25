import {chromium} from '@playwright/test'

// Single Linux Chrome, mobile viewport. This is navigation timing, not phone launch timing.
const origin = 'http://127.0.0.1:4173/'
const runs = Number(process.env.RUNS || 20)
// Incognito contexts cannot install apps. Use a temporary normal profile for this check.
const profile = await chromium.launchPersistentContext('', {channel:'chrome'})
const installPage = await profile.newPage()
await installPage.goto(origin)
await installPage.evaluate(() => navigator.serviceWorker.ready.then(() => true))
const client = await profile.newCDPSession(installPage)
const {installabilityErrors} = await client.send('Page.getInstallabilityErrors')
console.log('Installability diagnostics:', installabilityErrors)
if (installabilityErrors.length) process.exitCode = 1
await profile.close()
const browser = await chromium.launch({channel:'chrome'})
const results = {}
const conditions = {
  normal: {latency:80, downloadThroughput:1250000, uploadThroughput:250000},
  weak: {latency:400, downloadThroughput:125000, uploadThroughput:37500},
}
console.log(`${browser.version()}, 390 × 844, ${runs} samples each`)
async function navigate(context, scenario) {
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.emulateNetworkConditions', {
    ...conditions[scenario === 'weak' ? 'weak' : 'normal'], offline:scenario === 'offline',
  })
  await page.addInitScript(() => {
    new PerformanceObserver(list => {
      window.latestPaint = list.getEntries().at(-1).startTime
    }).observe({type:'largest-contentful-paint', buffered:true})
  })
  await page.goto(origin, {waitUntil:'domcontentloaded', timeout:10000})
  await page.waitForSelector('button[data-do=write]', {timeout:5000})
  if (scenario === 'cold') {
    await page.waitForFunction(() => window.latestPaint, null, {timeout:5000})
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
  } else {
    await page.locator('.daily .prompt').click({timeout:5000})
    await page.keyboard.insertText('海')
    await page.waitForFunction(() => document.querySelector('#text')?.value === '海', null, {timeout:3000})
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  }
  const metrics = await page.evaluate(cold => {
    const ready = performance.getEntriesByName('yantu-ready')[0].startTime
    if (!cold) return {ready, input:performance.now()}
    return {ready, fcp:performance.getEntriesByName('first-contentful-paint')[0].startTime,
      lcp:window.latestPaint}
  }, scenario === 'cold')
  if (scenario === 'cold') {
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await page.locator('[data-do=skip]').click()
    await page.locator('.daily').waitFor()
  }
  await page.close()
  return metrics
}

for (let i = 0; i < runs; i++) {
  const context = await browser.newContext({isMobile:true, hasTouch:true, viewport:{width:390,height:844}})
  for (const scenario of ['cold','cached','weak','offline']) {
    results[scenario] ??= []
    try {
      results[scenario].push(await navigate(context, scenario))
    } catch (error) {
      console.error(scenario, i, error.message)
      results[scenario].push(null)
    }
  }
  await context.close()
}
await browser.close()
for (const [scenario, entries] of Object.entries(results)) {
  const failures = entries.filter(e => !e).length
  console.log(scenario, 'failures:', failures)
  for (const key of Object.keys(entries.find(Boolean) ?? {})) {
    const times = entries.map(e => e?.[key] ?? Infinity).sort((a,b) => a-b)
    console.log(key, 'p75', Math.round(times[Math.ceil(.75*runs)-1]), 'max', Math.round(times.at(-1)), 'ms')
  }
  if (failures) process.exitCode = 1
}
