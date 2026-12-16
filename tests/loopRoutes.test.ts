import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { chooseLoopRoute, type LoopShape } from '../src/data/loopRoutes'

test('all delivery route types return to the same point within the budget', () => {
  const shapes: LoopShape[] = ['chicken', 'sweet-potato', 'standard']
  for (const shape of shapes) {
    for (const budget of [1, 3, 5, 7, 10, 30]) {
      const route = chooseLoopRoute(shape, budget)
      if (budget === 1 && !route) continue
      assert.ok(route)
      const coordinates = route.feature.geometry.coordinates
      assert.ok(coordinates.length > 3)
      assert.deepEqual(coordinates[0], coordinates.at(-1))
      assert.ok(route.distanceKm <= budget)
      assert.ok(route.laps >= 1)
    }
  }
})

test('returns no route for a budget too small for a complete loop', () => {
  assert.equal(chooseLoopRoute('chicken', 0.01), null)
  assert.equal(chooseLoopRoute('sweet-potato', NaN), null)
})

test('the default 5 km budget selects two distinct food outlines and a plain loop', () => {
  const shapes = ['chicken', 'sweet-potato', 'standard'] as const
  const lines = shapes.map(shape => {
    const route = chooseLoopRoute(shape, 5)
    assert.ok(route)
    assert.equal(route.shape, shape)
    assert.ok(route.distanceKm <= 5)
    const coordinates = route.feature.geometry.coordinates.slice(0, -1)
    assert.equal(new Set(coordinates.map(point => point.join(','))).size, coordinates.length,
      'each lap traces a single outline without retracing road segments')
    return JSON.stringify(coordinates)
  })
  assert.equal(new Set(lines).size, shapes.length)
})

test('a window too short for a food outline falls back to the same plain loop', () => {
  const plain = chooseLoopRoute('standard', 0.65)
  assert.ok(plain)
  assert.deepEqual(chooseLoopRoute('chicken', 0.65), plain)
  assert.equal(chooseLoopRoute('sweet-potato', 0.65)?.shape, 'sweet-potato')
  assert.equal(chooseLoopRoute('sweet-potato', 0.3), null)
})
