import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalFor, normalizePathname, informationMetadata, toolMetadata } from '../src/app/metadata.js'
import { addDate, addBusinessDays, daysBetween } from '../src/tools/date-calculator/dateMath.js'
import { createSpin, winnerAtRotation, parseChoices, STORAGE_KEY } from '../src/tools/spin-the-wheel/wheelLogic.js'

test('known index aliases normalize without turning unknown pages into valid canonicals', () => {
  for (const path of ['/', ...toolMetadata.map(tool => tool.path), ...informationMetadata.map(page => page.path)]) {
    assert.equal(normalizePathname(`${path}index.html`), path)
    assert.equal(canonicalFor(`${path}index.html`), `https://toolpudding.com${path}`)
    assert.equal(canonicalFor(path), `https://toolpudding.com${path}`)
  }
  assert.equal(canonicalFor('/missing/index.html'), null)
  assert.equal(new Set(toolMetadata.map(tool => tool.id)).size, 4)
})

test('published date examples and shortcuts match the unchanged arithmetic', () => {
  assert.equal(addDate('2026-06-01', 14, 'days'), '2026-06-15')
  assert.equal(daysBetween('2026-06-01', '2026-06-07'), 6)
  assert.equal(daysBetween('2026-06-01', '2026-06-07', true), 7)
  assert.equal(addBusinessDays('2026-06-05', 1), '2026-06-08')
  assert.equal(addDate('2026-01-31', 1, 'months'), '2026-02-28')
  assert.equal(addDate('2026-01-31', 30, 'days'), '2026-03-02')
  assert.equal(addDate('2028-02-28', 1, 'days'), '2028-02-29')
  assert.equal(addDate('2028-02-29', 1, 'years'), '2029-02-28')
  for (const amount of [7, 14, 30, 60, 90]) {
    const shifted = addDate('2026-06-01', amount, 'days')
    assert.equal(addDate(shifted, amount, 'days', 'subtract'), '2026-06-01')
  }
})

test('wheel keeps duplicate source lines and lands on the selected entry with and without motion', () => {
  const choices = parseChoices('Alex\n\nAlex\nSam')
  assert.deepEqual(choices.map(choice => choice.lineIndex), [0, 2, 3])
  assert.equal(STORAGE_KEY, 'toolpudding.wheel-choices.v1')
  for (const count of [2, 3, 24, 100]) for (const reduced of [false, true]) for (let i = 0; i < 50; i++) {
    const spin = createSpin(137, count, reduced)
    assert.equal(winnerAtRotation(spin.rotation, count), spin.winnerIndex)
    assert.equal(spin.duration === 0, reduced)
  }
})
