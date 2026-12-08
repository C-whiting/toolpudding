import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { assertReviewedModules, selectedNotice, renderNotices } from './license-notices.mjs'

const policy = JSON.parse(await readFile('licenses/reviewed-packages.json', 'utf8'))
test('unknown injected helpers and non-project module sources require review', () => {
  assert.throws(() => assertReviewedModules([{ modules: ['[virtual]new-helper'] }], policy), /Unreviewed injected helper/)
  assert.throws(() => assertReviewedModules([{ modules: ['vendor/copied.js'] }], policy), /Unreviewed external module/)
  assert.throws(() => assertReviewedModules([{ modules: ['node_modules/new-library/index.js'] }], policy), /Unreviewed bundled dependency/)
  const graph = assertReviewedModules([{ modules: ['node_modules/react/index.js', '[virtual]vite/preload-helper.js'] }], policy)
  assert.deepEqual(graph.paths, ['node_modules/react'])
})
test('Vite selection preserves the exact core notice and rejects changed formats', () => {
  const text = '# Core\nMIT License\n\nCopyright X\n\n# Licenses of bundled dependencies\nBuild-only notices'
  assert.equal(selectedNotice(text, 'vite-core'), 'MIT License\n\nCopyright X\n\n')
  assert.throws(() => selectedNotice('Changed source', 'vite-core'), /manual review/)
})
test('notice rendering keeps copyright, permission, and disclaimer text verbatim', () => {
  const text = 'Copyright X\r\nPermission unchanged\r\nDisclaimer unchanged\r\n'
  const rendered = renderNotices({ packages: [{ name: 'example', version: '1', license: 'MIT', scope: 'test', notices: [{ file: 'LICENSE', selection: 'full file', text }] }] })
  assert.ok(rendered.includes(text))
})
