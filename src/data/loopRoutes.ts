import type { CourseLine } from './routeGeoJson'
import records from './loopRoutes.json'

export type LoopShape = 'chicken' | 'sweet-potato' | 'standard'

type LoopRecord = { distanceKm: number; coordinates: number[][] }

export type LoopRoute = {
  shape: LoopShape
  distanceKm: number
  laps: number
  lapDistanceKm: number
  feature: CourseLine
}

// The map draws one complete lap. The plan displays the lap count and total
// distance separately so the geometry stays compact even on longer plans.
const maxLaps = 8

// © OpenStreetMap contributors (ODbL). Coordinates come from adjacent walkable
// ways in https://api.openstreetmap.org/api/0.6/map.json?bbox=127.028,37.534,127.062,37.555
export function chooseLoopRoute(shape: LoopShape, maxKm: number): LoopRoute | null {
  if (!Number.isFinite(maxKm) || maxKm <= 0) return null

  // Curated outlines stay intact even when a plain loop would use more time.
  if (shape !== 'standard') {
    const themed = findLoop(shape, maxKm)
    if (themed) return themed
  }

  return findLoop('standard', maxKm)
}

function findLoop(shape: LoopShape, maxKm: number): LoopRoute | null {
  let selected: { record: LoopRecord; laps: number; distanceKm: number } | null = null

  for (const record of Object.values(records[shape])) {
    let laps = Math.min(maxLaps, Math.floor(maxKm / record.distanceKm))
    if (laps * record.distanceKm > maxKm) laps--
    const distanceKm = record.distanceKm * laps
    if (laps === 0) continue

    if (selected && (distanceKm < selected.distanceKm || (distanceKm === selected.distanceKm && laps >= selected.laps))) continue

    selected = { record, laps, distanceKm }
  }

  if (!selected) return null

  return {
    shape,
    distanceKm: selected.distanceKm,
    lapDistanceKm: selected.record.distanceKm,
    laps: selected.laps,
    feature: {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: selected.record.coordinates.map(([longitude, latitude]) => [longitude, latitude]),
      },
    },
  }
}
