import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { celebrityRunners } from '../src/data/celebrityRunners'
import { matchCelebrity } from '../src/utils/matchCelebrity'

test('stores 30 unique, sourced finishers and calculates average pace from distance', () => {
  assert.equal(celebrityRunners.length, 30)
  assert.equal(new Set(celebrityRunners.map(runner => runner.id)).size, 30)
  assert.equal(new Set(celebrityRunners.map(runner => runner.nameOriginal)).size, 30)
  for (const runner of celebrityRunners) {
    assert.equal(new URL(runner.sourceUrl).protocol, 'https:')
    assert.equal(runner.verified, true)
    assert.equal(runner.averagePaceSecondsPerKm, runner.finishTimeSeconds / runner.eventDistanceKm)
    const [minutes, seconds] = runner.averagePaceFormatted.replace('/km', '').split(':').map(Number)
    assert.equal(minutes * 60 + seconds, Math.round(runner.averagePaceSecondsPerKm))
  }
  const villa = celebrityRunners.find(runner => runner.id === 'david-villa')
  assert.equal(villa?.finishTimeSeconds, 2289)
  assert.equal(villa?.averagePaceFormatted, '3:49/km')
  assert.equal(villa?.timingType, 'net')
})

test('matches using unrounded seconds and applies both boundaries', () => {
  const runner = { ...celebrityRunners[0], averagePaceSecondsPerKm: 300 }
  const next = { ...celebrityRunners[1], averagePaceSecondsPerKm: 315 }
  assert.equal(matchCelebrity(310, [runner, next])?.runner.id, next.id)
  assert.equal(matchCelebrity(310, [runner])?.level, 'similar')
  assert.equal(matchCelebrity(310.01, [runner])?.level, 'closest')
  assert.equal(matchCelebrity(330, [runner])?.level, 'closest')
  assert.equal(matchCelebrity(330.01, [runner])?.level, 'closest-in-dataset')
  assert.equal(matchCelebrity(310, [{ ...runner, verified: false }, next])?.runner.id, next.id)
})

test('returns null for missing valid records and invalid target paces', () => {
  assert.equal(matchCelebrity(300, []), null)
  assert.equal(matchCelebrity(300, [{ ...celebrityRunners[0], averagePaceSecondsPerKm: NaN }]), null)
  assert.equal(matchCelebrity(NaN), null)
  assert.equal(matchCelebrity(0), null)
})
