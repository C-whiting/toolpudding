import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { publisher, policyEffectiveDate } from '../src/app/publisher.js'
import { canonicalRoutes, informationMetadata, canonicalFor } from '../src/app/metadata.js'
import { structuredDataFor } from '../src/app/seo.js'

const routes = canonicalRoutes
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const redirects = await readFile('dist/_redirects', 'utf8')
const escape = value => value.replaceAll('&', '&amp;')
for (const page of routes) {
  const html = await readFile(`dist${page.path}index.html`, 'utf8')
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, page.path)
  assert.ok(html.includes(`<title>${escape(page.title)}</title>`), page.path)
  assert.ok(html.includes(`rel="canonical" href="${canonicalFor(page.path)}"`), page.path)
  assert.ok(html.includes(`name="description" content="${escape(page.description)}"`), page.path)
  assert.ok(sitemap.includes(`<loc>${canonicalFor(page.path)}</loc>`))
  const scripts = [...html.matchAll(/<script id="route-structured-data" type="application\/ld\+json">(.*?)<\/script>/g)]
  const expectedSchema = structuredDataFor(page.path)
  assert.equal(scripts.length, expectedSchema ? 1 : 0)
  if (expectedSchema) assert.deepEqual(JSON.parse(scripts[0][1]), expectedSchema)
  if (informationMetadata.some(info => info.path === page.path)) {
    assert.ok(html.includes(`${publisher.websiteName} is operated by ${publisher.name}.`), page.path)
    const contactEmail = page.path === '/privacy/' ? publisher.privacyEmail : publisher.contactEmail
    assert.ok(html.includes(`mailto:${contactEmail}`), page.path)
  }
  assert.ok(redirects.includes(`${page.path}index.html ${page.path} 301!`))
  for (const info of informationMetadata) assert.ok(html.includes(`href="${info.path}"`))
  assert.ok(!/adsbygoogle|googletagmanager|google-analytics|example@|you@example/.test(html))
}
assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length)
assert.ok(redirects.trim().endsWith('/* /404.html 404'))
assert.ok(!(await readFile('dist/404.html', 'utf8')).includes('rel="canonical"'))
assert.equal(await readFile('dist/robots.txt', 'utf8'), await readFile('public/robots.txt', 'utf8'))
const privacy = await readFile('dist/privacy/index.html', 'utf8')
assert.ok(privacy.includes(policyEffectiveDate))
const contact = await readFile('dist/contact/index.html', 'utf8')
assert.ok(contact.includes(`mailto:${escape(publisher.contactEmail)}`))
for (const email of [publisher.contactEmail, publisher.privacyEmail, publisher.feedbackEmail]) assert.ok(contact.includes(`href="mailto:${email}"`))
assert.ok(!/delivery confirmation|confirmed contact route|not currently published/i.test(contact))
assert.ok(privacy.includes(`href="mailto:${publisher.privacyEmail}"`))
assert.ok(!/delivery confirmation|confirmed contact route|not currently published/i.test(privacy))
console.log(`Passed: ${routes.length} static pages, canonical URLs, metadata, footer links, sitemap, redirects, policy date, and no advertising/analytics/placeholders`)
