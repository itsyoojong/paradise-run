import type { Feature, LineString } from 'geojson'
import type { Food, GoalDistance } from '../data'
import records from './walkingCourses.json'

type LngLat = [longitude: number, latitude: number]

type WalkingCourse = {
  feature: Feature<LineString & { coordinates: LngLat[] }>
  distanceKm: number
}

// Course geometry is derived from OpenStreetMap walkable ways (ODbL).
// Source: https://api.openstreetmap.org/api/0.6/map.json?bbox=127.028,37.534,127.062,37.555
// Attribution and license: https://www.openstreetmap.org/copyright
export function getWalkingCourse(shape: Food['id'], distance: GoalDistance): WalkingCourse {
  const record = records[shape][distance]

  return {
    distanceKm: record.distanceKm,
    feature: {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: record.coordinates.map(([longitude, latitude]) => [longitude, latitude]),
      },
    },
  }
}
