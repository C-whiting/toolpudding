import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { publisher } from '../src/app/publisher.js'

const allowedEmail = new Set([publisher.contactEmail, publisher.privacyEmail, publisher.feedbackEmail])
const expectedAdsText = 'google.com, pub-7025899149168688, DIRECT, f08c47fec0942fa0\n'
const forbidden = [
  /(?:gmail|googlemail)\.com/i,
  /href=["']tel:/i,
  /adsbygoogle|googlesyndication\.com|google-analytics\.com|googletagmanager\.com|doubleclick\.net/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:AKIA|ASIA)[0-9A-Z]{16}/,
]
let files = 0
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`
    assert.ok(!/^(?:\.git|\.tmp|\.env(?:\..*)?|node_modules|scripts|SEO-AUDIT\.txt)$/.test(entry.name), `Unexpected publish artifact: ${path}`)
    if (entry.isDirectory()) { await inspect(path); continue }
    const text = await readFile(path, 'utf8')
    if (path === 'dist/ads.txt') assert.equal(text.replaceAll('\r\n', '\n'), expectedAdsText, 'Only the exact owner-supplied verification record may be published')
    else assert.ok(!/(?:ca-)?pub-\d{10,}/.test(text), `Ad publisher ID outside the authorized ads.txt file: ${path}`)
    for (const pattern of forbidden) assert.ok(!pattern.test(text), `Private or forbidden integration marker in ${path}`)
    const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []
    for (const email of emails) assert.ok(allowedEmail.has(email), `Unapproved email address in ${path}`)
    files++
  }
}
await inspect('dist')
const sourceAdsText = await readFile('public/ads.txt', 'utf8')
assert.equal(sourceAdsText.replaceAll('\r\n', '\n'), expectedAdsText)
assert.equal(await readFile('dist/ads.txt', 'utf8'), sourceAdsText, 'Build must copy ads.txt byte-for-byte to the root, without BOM or HTML')
console.log(`Passed: ${files} publish artifacts contain only approved emails and the exact owner-supplied ads.txt record; no publisher IDs elsewhere, ad/tracking scripts, private-mail, phone-link, credential, or temporary-file markers`)
