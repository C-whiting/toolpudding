import { writeFile } from 'node:fs/promises'
import { readLicenseAudit, renderNotices } from './license-notices.mjs'

const audit = await readLicenseAudit()
await writeFile('dist/THIRD-PARTY-NOTICES.txt', renderNotices(audit))
await writeFile('dist/.vite/license-audit.json', JSON.stringify(audit, null, 2) + '\n')
console.log(`Preserved exact notices for ${audit.packages.length} distributed dependencies/helper packages; ${audit.notDistributed.length} installed packages are not in the browser bundle.`)
