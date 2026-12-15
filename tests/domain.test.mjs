import test from 'node:test'
import assert from 'node:assert/strict'
import { estimate, presets } from '../src/estimate.ts'
import { lookup } from '../src/tracking.ts'
test('Tracking ID normalization and unknown values', () => {
  assert.equal(lookup(' #hz784391 ').stage, 2)
  assert.equal(lookup('HZ784325').stage, 3)
  assert.equal(lookup('0000'), undefined)
})
test('All four freight scenarios yield estimates', () => {
  for (const item of presets) assert.match(estimate(item).price, /^\$\d/)
  assert.deepEqual(estimate(presets[0]), { price: '$100', time: '1–2 days' })
})
test('Invalid routes, modes and weights are rejected', () => {
  for (const patch of [
    { kg: 0 },
    { kg: 20001 },
    { kg: NaN },
    { mode: 'other' },
    { from: 1 },
    { mode: 'road' },
  ])
    assert.ok(estimate({ ...presets[1], ...patch }).error)
})
