import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalRoutes, canonicalFor, toolMetadata } from '../src/app/metadata.js'
import { structuredDataFor, serializeStructuredData } from '../src/app/seo.js'
import { publisher } from '../src/app/publisher.js'

test('canonical registry is unique and preserves all existing tool URLs', () => {
  assert.equal(new Set(canonicalRoutes.map(page => page.path)).size, canonicalRoutes.length)
  for (const tool of toolMetadata) assert.equal(canonicalFor(tool.path), `https://toolpudding.com/${tool.id}/`)
  const wheel = toolMetadata.find(tool => tool.id === 'spin-the-wheel')
  assert.equal(wheel.title, 'Random Choice Wheel')
  assert.ok(wheel.pageTitle.startsWith('Random Choice Wheel'))
  assert.equal(wheel.path, '/spin-the-wheel/')
})

test('structured data describes only visible website and application facts', () => {
  assert.equal(structuredDataFor('/')['@type'], 'WebSite')
  for (const tool of toolMetadata) {
    const schema = structuredDataFor(`${tool.path}index.html`)
    assert.equal(schema['@type'], 'WebApplication')
    assert.equal(schema.name, tool.title)
    assert.equal(schema.description, tool.description)
    assert.equal(schema.url, canonicalFor(tool.path))
    assert.equal(schema.isAccessibleForFree, true)
    assert.equal(schema.isPartOf['@id'], structuredDataFor('/')['@id'])
    assert.equal(schema.publisher.name, publisher.name)
    assert.equal(schema.publisher['@type'], 'Person')
    assert.equal(schema.publisher.url, canonicalFor('/about/'))
    assert.deepEqual(schema.publisher, structuredDataFor('/').publisher)
    assert.deepEqual(Object.keys(schema.publisher).sort(), ['@type', '@id', 'name', 'url'].sort())
    for (const key of ['aggregateRating', 'review', 'author', 'offers']) assert.equal(key in schema, false)
  }
  for (const path of ['/privacy/', '/about/', '/contact/', '/terms/', '/missing/']) assert.equal(structuredDataFor(path), null)
})

test('JSON-LD serialization cannot terminate an HTML script element', () => {
  const data = { text: '</script><script>alert(1)</script>\u2028\u2029' }
  const serialized = serializeStructuredData(data)
  assert.ok(!serialized.includes('<'))
  assert.deepEqual(JSON.parse(serialized), data)
})

test('publisher configuration reflects operator-confirmed delivery for all aliases', () => {
  assert.equal(publisher.websiteName, 'ToolPudding')
  assert.equal(publisher.name, 'Chris Whiting')
  assert.equal(publisher.contactEmail, 'support@toolpudding.com')
  assert.equal(publisher.privacyEmail, 'privacy@toolpudding.com')
  assert.equal(publisher.feedbackEmail, 'hello@toolpudding.com')
  assert.deepEqual(publisher.emailDeliveryConfirmed, { support: true, privacy: true, feedback: true })
})
