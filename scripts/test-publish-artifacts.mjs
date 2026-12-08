import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { publisher } from '../src/app/publisher.js'

const allowedEmail = new Set([publisher.contactEmail, publisher.privacyEmail, publisher.feedbackEmail])
const forbidden = [
  /(?:gmail|googlemail)\.com/i,
  /href=["']tel:/i,
  /(?:ca-)?pub-\d{10,}/,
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
    for (const pattern of forbidden) assert.ok(!pattern.test(text), `Private or forbidden integration marker in ${path}`)
    const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []
    for (const email of emails) assert.ok(allowedEmail.has(email), `Unapproved email address in ${path}`)
    files++
  }
}
await inspect('dist')
await assert.rejects(readFile('dist/ads.txt'), { code: 'ENOENT' })
console.log(`Passed: ${files} publish artifacts contain only approved email addresses; no private-mail, phone-link, credential, ad/tracking ID, ad-script, or temporary-file markers; no ads.txt invented`)
