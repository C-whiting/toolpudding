import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

export const sha256 = text => createHash('sha256').update(text).digest('hex')

export function selectedNotice(text, selection) {
  if (!selection) return text
  if (selection !== 'vite-core') throw new Error(`Unreviewed notice selection: ${selection}`)
  const end = text.indexOf('# Licenses of bundled dependencies')
  const start = text.indexOf('MIT License')
  if (start < 0 || end <= start) throw new Error('Vite license layout changed; manual review required')
  return text.slice(start, end)
}

export function assertReviewedModules(chunks, policy) {
  const paths = new Set()
  const helpers = new Set()
  for (const chunk of chunks) for (const id of chunk.modules) {
    if (id.startsWith('[virtual]')) {
      if (!policy.virtualModules.includes(id)) throw new Error(`Unreviewed injected helper: ${id}`)
      helpers.add(id)
    } else if (id.includes('node_modules/')) {
      const prefix = id.slice(0, id.lastIndexOf('node_modules/') + 'node_modules/'.length)
      const parts = id.slice(prefix.length).split('/')
      const name = parts.slice(0, parts[0].startsWith('@') ? 2 : 1).join('/')
      if (!policy.packages.some(pkg => pkg.name === name)) throw new Error(`Unreviewed bundled dependency: ${name}`)
      paths.add(prefix + name)
    } else if (!id.startsWith('src/') && id !== 'index.html') {
      throw new Error(`Unreviewed external module: ${id}`)
    }
  }
  return { paths: [...paths].sort(), helpers: [...helpers].sort() }
}

export async function readLicenseAudit() {
  const policy = JSON.parse(await readFile('licenses/reviewed-packages.json', 'utf8'))
  const chunks = JSON.parse(await readFile('dist/.vite/distributed-modules.json', 'utf8'))
  const bundled = JSON.parse(await readFile('dist/.vite/dependency-licenses.json', 'utf8'))
  const lock = JSON.parse(await readFile('package-lock.json', 'utf8'))
  const graph = assertReviewedModules(chunks, policy)
  const paths = new Set(graph.paths)
  if (graph.helpers.some(id => id.startsWith('[virtual]vite/'))) paths.add('node_modules/vite')
  if (graph.helpers.includes('[virtual]rolldown/runtime.js')) paths.add('node_modules/rolldown')
  const packages = []
  for (const path of [...paths].sort()) {
    const pkg = JSON.parse(await readFile(`${path}/package.json`, 'utf8'))
    const reviewed = policy.packages.find(item => item.name === pkg.name && item.version === pkg.version)
    if (!reviewed || pkg.license !== reviewed.license) throw new Error(`Unreviewed package/license: ${pkg.name}@${pkg.version}`)
    if (lock.packages[path]?.version !== pkg.version) throw new Error(`Installed/locked version mismatch: ${path}`)
    const noticeNames = (await readdir(path)).filter(name => /^(?:licen[cs]e|copying|notice|copyright|authors|third-party-licen[cs]e|third-party-notices?)(?:[.-].*)?$/i.test(name)).sort()
    if (JSON.stringify(noticeNames) !== JSON.stringify(reviewed.files.map(file => file.name).sort())) throw new Error(`Notice files changed: ${pkg.name}`)
    const notices = []
    for (const file of reviewed.files) {
      const source = await readFile(`${path}/${file.name}`, 'utf8')
      if (sha256(source) !== file.sha256) throw new Error(`Notice changed: ${pkg.name}/${file.name}; manual review required`)
      notices.push({ file: file.name, selection: file.selection || 'full file', sourceSha256: file.sha256, text: selectedNotice(source, file.selection) })
    }
    const browser = graph.paths.includes(path)
    if (browser) {
      const viteEntry = bundled.find(entry => entry.name === pkg.name && entry.version === pkg.version)
      if (!viteEntry || viteEntry.identifier !== pkg.license || !notices.some(notice => notice.text.trim() === viteEntry.text)) throw new Error(`Bundler license inventory mismatch: ${pkg.name}`)
    }
    packages.push({ name: pkg.name, version: pkg.version, license: pkg.license, path, scope: browser ? 'bundled browser dependency' : 'injected build helper only', notices })
  }
  if (bundled.some(entry => !packages.some(pkg => pkg.scope === 'bundled browser dependency' && pkg.name === entry.name && pkg.version === entry.version))) throw new Error('Bundler lists an unreviewed dependency')
  const notDistributed = []
  for (const path of Object.keys(lock.packages).sort()) {
    if (!path || paths.has(path) || !existsSync(`${path}/package.json`)) continue
    const pkg = JSON.parse(await readFile(`${path}/package.json`, 'utf8'))
    notDistributed.push({ name: pkg.name, version: pkg.version, declaredLicense: pkg.license || null, dev: lock.packages[path].dev === true })
  }
  return { packages, injectedModules: graph.helpers, notDistributed }
}

export function renderNotices(audit) {
  let text = 'ToolPudding - Third-Party Software Notices\n\n'
  text += 'These notices apply to the listed third-party components distributed with this build.\nThey do not grant a license to or change the license of ToolPudding original source code.\nVersions and notices are taken from the installed packages used for this build.\nBuild-tool entries cover injected browser helpers, not distribution of the entire toolchain.\n\n'
  for (const pkg of audit.packages) {
    text += `======================================================================\n${pkg.name} ${pkg.version} (${pkg.license})\nScope: ${pkg.scope}\n`
    for (const notice of pkg.notices) text += `\nSource: ${pkg.name}/${notice.file} (${notice.selection})\n\n${notice.text}${notice.text.endsWith('\n') ? '' : '\n'}`
    text += '\n'
  }
  return text
}
