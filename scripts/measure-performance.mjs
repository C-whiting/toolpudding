import { mkdir, writeFile, readdir, readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { startQaServer } from './qa-server.mjs'

const label = process.argv[2] || 'current'
if (!/^[a-z0-9-]+$/i.test(label)) throw new Error('Use a simple label')
const repetitions = 3
const profiles = [
  { name: 'desktop', width: 1440, height: 1000, cpu: 1, latency: 20, down: 10_000_000, up: 5_000_000 },
  { name: 'mobile', width: 390, height: 844, cpu: 4, latency: 150, down: 1_600_000, up: 750_000 },
]
const routes = ['/', '/date-calculator/', '/spin-the-wheel/']
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'file:///C:/Users/chris/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs')
const server = await startQaServer(process.argv[3] || 'dist')
let browser
const runs = []
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  for (const profile of profiles) for (const path of routes) {
    for (let run = 0; run < repetitions; run++) {
      const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, isMobile: profile.name === 'mobile', hasTouch: profile.name === 'mobile' })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      const cdp = await context.newCDPSession(page)
      await cdp.send('Network.enable')
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: profile.latency, downloadThroughput: profile.down / 8, uploadThroughput: profile.up / 8 })
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu })
      await page.addInitScript(() => {
        window.__lab = { lcp: 0, shifts: [], longTasks: [], ready: 0 }
        new PerformanceObserver(list => { for (const e of list.getEntries()) window.__lab.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
        new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__lab.shifts.push({ time: e.startTime, value: e.value }) }).observe({ type: 'layout-shift', buffered: true })
        new PerformanceObserver(list => { for (const e of list.getEntries()) window.__lab.longTasks.push({ start: e.startTime, duration: e.duration }) }).observe({ type: 'longtask', buffered: true })
        // Same criterion before/after: React has attached handlers to the route UI.
        const poll = () => {
          const control = document.querySelector('.date-fields input, #wheel-choices, .tool-directory a')
          if (control && Object.keys(control).some(key => key.startsWith('__reactProps'))) window.__lab.ready = performance.now()
          else requestAnimationFrame(poll)
        }
        requestAnimationFrame(poll)
      })
      await page.goto(server.origin + path, { waitUntil: 'networkidle' })
      await page.waitForFunction(() => window.__lab.ready > 0)
      await page.waitForTimeout(750)
      const result = await page.evaluate(() => {
        const lab = window.__lab
        let cls = 0, sum = 0, first = 0, last = 0
        for (const shift of lab.shifts) {
          if (shift.time - last > 1000 || shift.time - first > 5000) { sum = 0; first = shift.time }
          sum += shift.value; last = shift.time; cls = Math.max(cls, sum)
        }
        const resources = performance.getEntriesByType('resource')
        return {
          fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
          lcp: lab.lcp, cls, ready: lab.ready,
          blockingMs: lab.longTasks.filter(e => e.start >= (performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0)).reduce((sum, e) => sum + Math.max(0, e.duration - 50), 0),
          jsGzipBytes: resources.filter(e => new URL(e.name).pathname.endsWith('.js')).reduce((sum, e) => sum + e.encodedBodySize, 0),
          cssGzipBytes: resources.filter(e => new URL(e.name).pathname.endsWith('.css')).reduce((sum, e) => sum + e.encodedBodySize, 0),
          jsRequests: resources.filter(e => new URL(e.name).pathname.endsWith('.js')).length,
          resources: resources.map(e => ({ path: new URL(e.name).pathname, start: e.startTime, end: e.responseEnd, bytes: e.encodedBodySize, initiator: e.initiatorType })),
        }
      })
      if (errors.length) throw new Error(errors.join('\n'))
      runs.push({ profile: profile.name, path, run: run + 1, ...result })
      await context.close()
    }
    console.log(`${label}: ${profile.name} ${path} measured (${repetitions} cold runs)`)
  }
  const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
  const summaries = profiles.flatMap(profile => routes.map(path => {
    const values = runs.filter(run => run.profile === profile.name && run.path === path)
    return { profile: profile.name, path, ...Object.fromEntries(['fcp', 'lcp', 'cls', 'ready', 'blockingMs', 'jsGzipBytes', 'cssGzipBytes', 'jsRequests'].map(key => [key, +median(values.map(run => run[key])).toFixed(3)])) }
  }))
  const assets = []
  const directory = `${process.argv[3] || 'dist'}/assets`
  for (const file of await readdir(directory)) {
    const body = await readFile(`${directory}/${file}`)
    assets.push({ file, bytes: body.length, gzipBytes: gzipSync(body).length })
  }
  await mkdir('.tmp/performance', { recursive: true })
  await writeFile(`.tmp/performance/${label}.json`, JSON.stringify({ label, browser: browser.version(), repetitions, profiles, notes: 'Local gzip server; fresh contexts/cache disabled; CDP applied network and CPU throttling. FCP/LCP/CLS are lab observations; ready is a custom React-handler marker. blockingMs is observed long-task blocking after FCP, not Lighthouse TBT or field INP. Each page observed through network idle plus 750ms.', assets, runs, summaries }, null, 2))
  console.table(summaries)
} finally {
  await browser?.close()
  await server.close()
}
