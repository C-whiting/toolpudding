import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { informationMetadata, toolMetadata } from '../src/app/metadata.js'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'file:///C:/Users/chris/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs')
const root = resolve('dist')
const redirects = (await readFile('dist/_redirects', 'utf8')).split('\n').filter(line => line.includes('301!')).map(line => line.trim().split(/\s+/))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }
// This exercises the shipped explicit mappings, not Netlify's own routing engine.
const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  const redirect = redirects.find(([from]) => from === path)
  if (redirect) { response.writeHead(301, { Location: redirect[1] }); response.end(); return }
  try {
    const target = resolve(root, `.${path}${extname(path) ? '' : 'index.html'}`)
    if (!target.startsWith(root + sep)) throw new Error('Outside root')
    const body = await readFile(target)
    response.setHeader('Content-Type', types[extname(target)] || 'text/plain')
    response.end(body)
  } catch { response.writeHead(404, { 'Content-Type': 'text/html' }); response.end(await readFile('dist/404.html')) }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`
const errors = []
const external = []
let browser
try {
  await mkdir('.tmp/foundation', { recursive: true })
  for (const [from, to] of redirects) {
    const response = await fetch(origin + from, { redirect: 'manual' })
    assert.equal(response.status, 301)
    assert.equal(response.headers.get('location'), to)
  }
  assert.equal((await fetch(origin + '/missing/')).status, 404)
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => { if (!request.url().startsWith(origin)) external.push(request.url()) })
    for (const path of ['/', ...informationMetadata.map(page => page.path), ...toolMetadata.map(tool => tool.path)]) {
      await page.goto(origin + path)
      assert.equal(await page.locator('h1').count(), 1)
      const tool = toolMetadata.find(tool => tool.path === path)
      if (tool) assert.ok((await page.locator('h1').innerText()).includes(tool.title))
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), `https://toolpudding.com${path}`)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} overflow: ${path}`)
      if (path === '/date-calculator/' || path === '/spin-the-wheel/' || path === '/contact/') await page.screenshot({ path: `.tmp/foundation/${width}-${path.split('/')[1]}.png`, fullPage: true })
    }
    await page.goto(origin + '/date-calculator/')
    const panel = page.getByRole('tabpanel', { name: 'Add / Subtract', exact: true })
    const start = panel.getByLabel('Starting date', { exact: true })
    const top = (await start.boundingBox()).y
    assert.ok(top < (width < 600 ? 460 : 650), `controls too low: ${top}`)
    await start.fill('2026-06-01')
    await panel.getByLabel('Operation', { exact: true }).selectOption('subtract')
    await panel.getByLabel('Unit', { exact: true }).selectOption('months')
    for (const days of [7, 14, 30, 60, 90]) {
      await page.getByRole('button', { name: `${days} days`, exact: true }).click()
      assert.equal(await start.inputValue(), '2026-06-01')
      assert.equal(await panel.getByLabel('Amount', { exact: true }).inputValue(), String(days))
      assert.equal(await panel.getByLabel('Unit', { exact: true }).inputValue(), 'days')
      assert.equal(await panel.getByLabel('Operation', { exact: true }).inputValue(), 'subtract')
      assert.equal(await page.getByRole('button', { name: `${days} days`, exact: true }).getAttribute('aria-pressed'), 'true')
    }
    await page.getByRole('button', { name: '7 days', exact: true }).focus()
    await page.keyboard.press('Enter')
    assert.match(await page.locator('.date-result').innerText(), /May 25, 2026/)
    await page.getByRole('tab', { name: 'Business Days', exact: true }).click()
    assert.equal(await page.getByRole('group', { name: 'Calendar day presets' }).count(), 0)
    await page.goto(origin + '/spin-the-wheel/')
    const saved = 'Alex\n\nAlex\nSam'
    await page.evaluate(value => localStorage.setItem('toolpudding.wheel-choices.v1', value), saved)
    await page.reload()
    const choices = page.getByLabel('Your choices', { exact: true })
    assert.equal(await choices.inputValue(), saved)
    const editorBox = await page.locator('.choice-editor').boundingBox()
    const wheelBox = await page.locator('.wheel-panel').boundingBox()
    if (width <= 760) assert.ok(editorBox.y < wheelBox.y)
    await page.locator('.wheel-ready').click()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').waitFor()
    const winner = await page.locator('#winner-choice').innerText()
    await page.getByRole('button', { name: 'Remove Winner', exact: true }).click()
    const remaining = (await choices.inputValue()).split('\n').filter(Boolean)
    assert.equal(remaining.length, 2)
    assert.equal(remaining.filter(x => x === winner).length, winner === 'Alex' ? 1 : 0)
    await page.reload()
    assert.deepEqual((await choices.inputValue()).split('\n').filter(Boolean), remaining)
    await choices.fill('')
    await page.reload()
    assert.equal(await choices.inputValue(), '')
    await page.evaluate(() => localStorage.setItem('boring-tools.saved-names.v1', JSON.stringify([{ name: 'Bright Pine' }])))
    await page.goto(origin + '/name-generator/')
    await page.getByRole('button', { name: 'Unsave Bright Pine', exact: true }).waitFor()
    await page.reload()
    await page.getByRole('button', { name: 'Unsave Bright Pine', exact: true }).waitFor()
    await page.locator('footer').getByRole('link', { name: 'About', exact: true }).click()
    await page.getByRole('heading', { name: 'About', exact: true }).waitFor()
    assert.equal(await page.title(), 'About | ToolPudding')
    await page.goBack()
    await page.getByRole('heading', { name: 'Name Generator.' }).waitFor()
    await context.close()
    console.log(`${width}px: all routes, no overflow, presets, editor order, keyboard spin, exact winner removal, empty-list and legacy favorite persistence, SPA/back navigation passed`)
  }
  // Bypass redirects to test the client fallback for an index alias itself.
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.route('**/date-calculator/index.html', async route => route.fulfill({ contentType: 'text/html', body: await readFile('dist/date-calculator/index.html', 'utf8') }))
  await page.goto(origin + '/date-calculator/index.html')
  await page.getByLabel('Starting date', { exact: true }).waitFor()
  assert.equal(await page.title(), toolMetadata.find(tool => tool.id === 'date-calculator').pageTitle)
  await context.close()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  console.log('Passed local redirect mapping checks, 404, index-alias client fallback, zero browser errors and zero external requests')
} finally {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
}
