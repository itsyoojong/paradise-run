import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { calculateRunPlan } from '../src/utils/calculateRunPlan'

test('40-minute delivery leaves 30 minutes and 5 km at 6:00/km', () => {
  assert.deepEqual(calculateRunPlan(40, 10, 360), {
    etaSeconds: 2400, bufferSeconds: 600, availableSeconds: 1800, targetKm: 5,
  })
  assert.equal(calculateRunPlan(40, 10, 300)?.targetKm, 6)
})

test('an ETA within the return buffer produces no run budget', () => {
  assert.equal(calculateRunPlan(10, 10, 360)?.targetKm, 0)
  assert.equal(calculateRunPlan(4, 15, 360)?.availableSeconds, 0)
})

test('rejects invalid, fractional and excessive inputs', () => {
  assert.equal(calculateRunPlan(300, 10, 360), null)
  assert.equal(calculateRunPlan(40.5, 10, 360), null)
  assert.equal(calculateRunPlan(40, 8, 360), null)
  assert.equal(calculateRunPlan(40, 10, NaN), null)
  assert.equal(calculateRunPlan(40, 10, 0), null)
})
