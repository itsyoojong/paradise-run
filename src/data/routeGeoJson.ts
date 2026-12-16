import type { Feature, LineString } from 'geojson'

type Point = { x: number; y: number }
type LngLat = [longitude: number, latitude: number]
export type CourseLine = Feature<LineString & { coordinates: LngLat[] }>

export const seoulForestCenter: LngLat = [127.039845, 37.544625]

export interface RoutePreview {
  path: string
  start: Point
  end: Point
  viewBox: string
}

const radiansPerDegree = Math.PI / 180
const mercatorY = (latitude: number) => Math.asinh(Math.tan(latitude * radiansPerDegree))

/** Project the same walking geometry used by the map into the share illustrations. */
export function walkingRoutePreview(feature: CourseLine): RoutePreview {
  const originY = mercatorY(seoulForestCenter[1])
  const points = feature.geometry.coordinates.map(([longitude, latitude]) => ({
    x: (longitude - seoulForestCenter[0]) * 30000,
    y: (originY - mercatorY(latitude)) * 30000 / radiansPerDegree,
  }))
  const left = Math.min(...points.map(({ x }) => x))
  const top = Math.min(...points.map(({ y }) => y))
  const width = Math.max(...points.map(({ x }) => x)) - left
  const height = Math.max(...points.map(({ y }) => y)) - top
  const padding = Math.max(width, height) * 0.1
  return {
    path: points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' '),
    start: points[0],
    end: points[points.length - 1],
    viewBox: `${left - padding} ${top - padding} ${width + padding * 2} ${height + padding * 2}`,
  }
}
