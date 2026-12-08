import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { readLicenseAudit, renderNotices } from './license-notices.mjs'
import { canonicalRoutes } from '../src/app/metadata.js'

const audit = await readLicenseAudit()
const notices = await readFile('dist/THIRD-PARTY-NOTICES.txt', 'utf8')
assert.equal(notices, renderNotices(audit), 'Notices must exactly preserve the reviewed installed license text')
assert.deepEqual(JSON.parse(await readFile('dist/.vite/license-audit.json', 'utf8')), audit)
for (const chunk of JSON.parse(await readFile('dist/.vite/distributed-modules.json', 'utf8'))) {
  assert.ok((await readFile(`dist/${chunk.file}`, 'utf8')).includes('Third-party software notices: /THIRD-PARTY-NOTICES.txt'), `Missing chunk notice pointer: ${chunk.file}`)
}
for (const name of ['react', 'react-dom', 'scheduler']) assert.ok(audit.packages.some(pkg => pkg.name === name && pkg.scope === 'bundled browser dependency'))
for (const page of [...canonicalRoutes.map(page => `${page.path}index.html`), '/404.html']) {
  const html = await readFile(`dist${page}`, 'utf8')
  assert.ok(html.includes('href="/THIRD-PARTY-NOTICES.txt"'), `License link absent: ${page}`)
}
console.log(`License verification passed: ${audit.packages.map(pkg => `${pkg.name}@${pkg.version}`).join(', ')}; exact notices and footer links present.`)
