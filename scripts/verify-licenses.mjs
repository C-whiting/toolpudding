import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { canonicalRoutes } from '../src/app/metadata.js'

const target = new URL(process.argv[2] || 'http://127.0.0.1:4173')
assert.ok(target.protocol === 'https:' || ['127.0.0.1', 'localhost'].includes(target.hostname), 'Use HTTPS or localhost')
const origin = target.origin
const expected = await readFile('dist/THIRD-PARTY-NOTICES.txt', 'utf8')
const response = await fetch(`${origin}/THIRD-PARTY-NOTICES.txt`)
assert.equal(response.status, 200)
assert.match(response.headers.get('content-type') || '', /^text\/plain/i)
assert.equal(await response.text(), expected, 'Deployed license notices differ from the exact reviewed build')
for (const path of [...canonicalRoutes.map(page => page.path), '/ip-review-unknown-page/']) {
  const response = await fetch(origin + path)
  assert.equal(response.status, path === '/ip-review-unknown-page/' ? 404 : 200)
  assert.ok((await response.text()).includes('href="/THIRD-PARTY-NOTICES.txt"'), `Missing license link on ${path}`)
}
console.log(`Deployed exact notices, text/plain response, and all page/404 footer links passed: ${origin}/THIRD-PARTY-NOTICES.txt`)
