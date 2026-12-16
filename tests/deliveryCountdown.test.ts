import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { getCountdownSnapshot } from '../src/hooks/useDeliveryCountdown'

const etaSeconds = 2400
const bufferSeconds = 600
const startedAt = 2_000_000
const session = {
  planKey: 'chicken',
  startedAt,
  deadlineAt: startedAt + etaSeconds * 1000,
  endedAt: null,
}

test('computes remaining time after the tab misses ticks', () => {
  assert.deepEqual(getCountdownSnapshot(etaSeconds, bufferSeconds, startedAt, null), {
    status: 'waiting',
    remainingSeconds: 2400,
    runRemainingSeconds: 1800,
    bufferRemainingSeconds: 600,
  })
  assert.deepEqual(getCountdownSnapshot(etaSeconds, bufferSeconds, startedAt + 753_500, session), {
    status: 'running',
    remainingSeconds: 1647,
    runRemainingSeconds: 1047,
    bufferRemainingSeconds: 600,
  })
})

test('marks the start of the return buffer and delivery estimate without ending the operation', () => {
  assert.deepEqual(getCountdownSnapshot(etaSeconds, bufferSeconds, startedAt + 1_800_000, session), {
    status: 'return',
    remainingSeconds: 600,
    runRemainingSeconds: 0,
    bufferRemainingSeconds: 600,
  })
  assert.deepEqual(getCountdownSnapshot(etaSeconds, bufferSeconds, session.deadlineAt + 19_000, session), {
    status: 'arrival',
    remainingSeconds: 0,
    runRemainingSeconds: 0,
    bufferRemainingSeconds: 0,
  })
})

test('freezes the clock when the runner explicitly ends the operation', () => {
  const ended = { ...session, endedAt: startedAt + 2_100_000 }
  assert.deepEqual(getCountdownSnapshot(etaSeconds, bufferSeconds, session.deadlineAt + 19_000, ended), {
    status: 'ended',
    remainingSeconds: 300,
    runRemainingSeconds: 0,
    bufferRemainingSeconds: 300,
  })
})
