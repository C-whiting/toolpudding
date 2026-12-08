import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { canonicalRoutes, toolMetadata, canonicalFor } from '../src/app/metadata.js'
import { structuredDataFor } from '../src/app/seo.js'
import { startQaServer } from './qa-server.mjs'
import { publisher } from '../src/app/publisher.js'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'file:///C:/Users/chris/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs')
const server = await startQaServer()
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const chunks = Object.values(manifest).filter(entry => entry.isDynamicEntry)
const assets = new Set(Object.values(manifest).map(entry => `/${entry.file}`))
let browser
const errors = []
try {
  const sitemap = await (await fetch(`${server.origin}/sitemap.xml`)).text()
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]), canonicalRoutes.map(page => canonicalFor(page.path)))
  for (const route of canonicalRoutes) {
    const response = await fetch(server.origin + route.path)
    assert.equal(response.status, 200)
    const html = await response.text()
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) {
      const linked = await fetch(server.origin + href)
      assert.equal(linked.status, 200, `broken internal link: ${route.path} -> ${href}`)
    }
    const redirect = await fetch(`${server.origin}${route.path}index.html?check=1`, { redirect: 'manual' })
    assert.equal(redirect.status, 301)
    assert.equal(redirect.headers.get('location'), `${route.path}?check=1`)
    if (route.path !== '/') {
      const slash = await fetch(server.origin + route.path.slice(0, -1), { redirect: 'manual' })
      assert.equal(slash.status, 301)
      assert.equal(slash.headers.get('location'), route.path)
    }
  }
  for (const path of ['/missing/', '/missing', '/missing/index.html']) {
    const response = await fetch(server.origin + path)
    assert.equal(response.status, 404)
    const html = await response.text()
    assert.ok(!html.includes('rel="canonical"'))
    assert.ok(!html.includes('application/ld+json'))
  }
  assert.match(await (await fetch(`${server.origin}/robots.txt`)).text(), /Sitemap: https:\/\/toolpudding.com\/sitemap.xml/)
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  await mkdir('.tmp/seo', { recursive: true })
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    for (const route of canonicalRoutes) {
      const js = new Set()
      const listener = request => { if (new URL(request.url()).pathname.endsWith('.js')) js.add(new URL(request.url()).pathname) }
      page.on('request', listener)
      await page.goto(server.origin + route.path, { waitUntil: 'networkidle' })
      const schema = await page.locator('#route-structured-data').allTextContents()
      const expected = structuredDataFor(route.path)
      assert.equal(schema.length, expected ? 1 : 0)
      if (expected) assert.deepEqual(JSON.parse(schema[0]), expected)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: ${route.path} overflow`)
      if (['/about/', '/contact/', '/privacy/', '/terms/'].includes(route.path)) {
        await page.getByText(`${publisher.websiteName} is operated by ${publisher.name}.`, { exact: true }).waitFor()
        const contactEmail = route.path === '/privacy/' ? publisher.privacyEmail : publisher.contactEmail
        assert.ok(await page.locator(`a[href="mailto:${contactEmail}"]`).count() > 0)
        const allowed = [publisher.contactEmail, publisher.privacyEmail, publisher.feedbackEmail]
        for (const href of await page.locator('a[href^="mailto:"]').evaluateAll(elements => elements.map(element => element.getAttribute('href')))) assert.ok(allowed.includes(href.slice(7)))
        if (route.path === '/contact/') {
          for (const email of allowed) assert.ok(await page.locator(`a[href="mailto:${email}"]`).count() > 0)
          assert.ok(!/delivery confirmation|confirmed contact route|not currently published/i.test(await page.locator('main').innerText()))
          await page.screenshot({ path: `.tmp/seo/contact-${width}.png`, fullPage: true })
        }
        if (route.path === '/privacy/') await page.screenshot({ path: `.tmp/seo/privacy-${width}.png`, fullPage: true })
      }
      const tool = toolMetadata.find(tool => tool.path === route.path)
      const ownChunk = chunks.find(chunk => chunk.src.startsWith(`src/tools/${tool?.id}/`))
      for (const chunk of chunks) assert.equal(js.has(`/${chunk.file}`), chunk === ownChunk, `${route.path} requested unrelated chunk ${chunk.file}`)
      for (const path of js) assert.ok(assets.has(path))
      page.off('request', listener)
    }
    // Schema and canonical must follow SPA navigation, not remain from the entry page.
    await page.goto(server.origin)
    for (const tool of toolMetadata) {
      await page.locator('.tool-nav').getByRole('link', { name: tool.title, exact: true }).click()
      await page.waitForFunction(expected => JSON.parse(document.getElementById('route-structured-data')?.textContent || '{}').url === expected, canonicalFor(tool.path))
      await page.locator('.tool-guide').waitFor()
      await page.waitForLoadState('networkidle')
      assert.equal(await page.title(), tool.pageTitle)
      assert.equal(await page.locator('h1').count(), 1)
      if (tool.id === 'image-resizer') {
        const png = await page.evaluate(() => { const canvas = document.createElement('canvas'); canvas.width = 400; canvas.height = 200; canvas.getContext('2d').fillRect(0, 0, 400, 200); return canvas.toDataURL().split(',')[1] })
        await page.getByLabel('Choose an image', { exact: true }).setInputFiles({ name: 'check.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
        await page.getByLabel('Width', { exact: true }).fill('100')
        assert.equal(await page.getByLabel('Height', { exact: true }).inputValue(), '50')
        await page.waitForFunction(() => document.querySelector('.download')?.href.startsWith('blob:'))
        assert.deepEqual(await page.locator('.download').evaluate(async element => { const bitmap = await createImageBitmap(await (await fetch(element.href)).blob()); const size = [bitmap.width, bitmap.height]; bitmap.close(); return size }), [100, 50])
      }
      if (tool.id === 'name-generator') {
        await page.getByRole('button', { name: /Generate names/ }).click()
        assert.equal(await page.locator('.name-results .name-card').count(), 12)
        await page.locator('.name-results .favorite-button').first().click()
        assert.equal(await page.locator('.saved-names .name-card').count(), 1)
      }
    }
    await page.locator('footer').getByRole('link', { name: 'Privacy', exact: true }).click()
    await page.getByRole('heading', { name: 'Privacy', exact: true }).waitFor()
    assert.equal(await page.locator('#route-structured-data').count(), 0)
    // Basic keyboard access: skip link reaches the main landmark; visible focus retained.
    await page.goto(server.origin, { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    assert.equal(await page.locator('.skip-link').evaluate(el => el === document.activeElement), true)
    await page.keyboard.press('Enter')
    assert.equal(await page.locator('main').evaluate(el => el === document.activeElement), true)
    await page.screenshot({ path: `.tmp/seo/home-${width}.png`, fullPage: true })
    await page.locator('footer').getByRole('link', { name: 'Third-Party Licenses', exact: true }).click()
    await page.waitForURL(`${server.origin}/THIRD-PARTY-NOTICES.txt`)
    assert.ok((await page.locator('body').innerText()).includes('Copyright (c) Meta Platforms, Inc. and affiliates.'))
    assert.ok((await page.locator('body').innerText()).includes('rolldown 1.2.12'))
    await context.close()
    console.log(`${width}px: routes/schema, selective tool loading, SPA metadata, keyboard skip link, no overflow passed`)
  }
  // All useful content and styling remain available without executing JavaScript.
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const staticPage = await noJs.newPage()
  for (const tool of toolMetadata) {
    await staticPage.goto(server.origin + tool.path)
    assert.equal(await staticPage.locator('h1').count(), 1)
    await staticPage.locator('.tool-guide').waitFor()
    assert.ok(await staticPage.locator('.tool-guide a').count() > 0)
    assert.ok(await staticPage.locator('link[rel=stylesheet]').count() > 0)
  }
  await noJs.close()
  // Delay initial tool code: static interface should never be replaced by a loading blank.
  const delayed = await browser.newContext()
  const page = await delayed.newPage()
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/assets/DateCalculator-*.js', async route => { await gate; await route.continue() })
  await page.goto(`${server.origin}/date-calculator/`, { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'Date Calculator', exact: true }).waitFor()
  await page.getByLabel('Starting date', { exact: true }).waitFor()
  await page.getByRole('heading', { name: 'Date calculator FAQ', exact: true }).waitFor()
  assert.equal(await page.getByText('Loading your tool…', { exact: true }).count(), 0)
  release()
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: '7 days', exact: true }).click()
  assert.equal(await page.getByLabel('Amount', { exact: true }).inputValue(), '7')
  await delayed.close()
  // Failed initial/navigation chunk requests produce an accessible recovery route.
  for (const initial of [true, false]) {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.route('**/assets/DateCalculator-*.js', route => route.abort())
    await page.goto(server.origin + (initial ? '/date-calculator/' : '/'))
    if (!initial) await page.locator('.tool-nav').getByRole('link', { name: 'Date Calculator', exact: true }).click()
    await page.getByRole('alert').filter({ hasText: 'could not load' }).waitFor()
    if (initial) await page.getByRole('heading', { name: 'Date calculator FAQ', exact: true }).waitFor()
    else assert.equal(await page.getByRole('link', { name: 'Reload tool', exact: true }).getAttribute('href'), '/date-calculator/')
    await context.close()
  }
  assert.deepEqual(errors, [])
  console.log('Passed local HTTP statuses, all internal links, sitemap, redirect/query mappings, no-JS content, delayed/failed chunks, and zero unexpected page errors')
} finally {
  await browser?.close()
  await server.close()
}
