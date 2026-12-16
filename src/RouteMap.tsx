import { useEffect, useRef, useState } from 'react'
import { CircleDot, Map as MapIcon } from 'lucide-react'
import { AttributionControl, LngLatBounds, Map, Marker, NavigationControl, type GeoJSONSource } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { seoulForestCenter } from './data/routeGeoJson'
import type { LoopRoute } from './data/loopRoutes'

type RouteMapProps = {
  course: LoopRoute
  shapeLabel: string
}

const styleUrl = 'https://tiles.openfreemap.org/styles/positron'
const courseSource = 'paradise-walking-course'
const homeSource = 'paradise-walking-home'
const lime = '#c0ff49'
const outline = '#26321a'

export function RouteMap({ course, shapeLabel }: RouteMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Map | null>(null)
  const [styleReady, setStyleReady] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const { feature } = course
  const coordinates = feature.geometry.coordinates
  const start = coordinates[0]

  useEffect(() => {
    if (!container.current) return
    const target = container.current
    let map: Map
    try {
      map = new Map({
        container: target,
        style: styleUrl,
        center: seoulForestCenter,
        zoom: 13.3,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        maxPitch: 0,
      })
    } catch {
      setStatus('error')
      return
    }
    mapRef.current = map
    map.touchZoomRotate.disableRotation()
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    map.addControl(new AttributionControl({ compact: false }), 'bottom-right')
    map.on('style.load', () => setStyleReady(true))
    map.on('load', () => setStatus('ready'))
    map.on('error', () => {
      if (!map.getStyle()?.layers?.length) setStatus('error')
    })
    const resizeObserver = new ResizeObserver(() => map.resize())
    resizeObserver.observe(target)
    return () => {
      resizeObserver.disconnect()
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !styleReady) return
    const home: GeoJSON.Point = { type: 'Point', coordinates: start }
    const existingCourse = map.getSource<GeoJSONSource>(courseSource)
    if (existingCourse) {
      existingCourse.setData(feature)
      map.getSource<GeoJSONSource>(homeSource)?.setData(home)
    } else {
      map.addSource(courseSource, { type: 'geojson', data: feature, tolerance: 0 })
      map.addSource(homeSource, { type: 'geojson', data: home })
      const layout = { 'line-cap': 'round', 'line-join': 'round' } as const
      map.addLayer({ id: 'paradise-course-outline', type: 'line', source: courseSource, layout, paint: { 'line-color': outline, 'line-width': 9 } })
      map.addLayer({ id: 'paradise-course-line', type: 'line', source: courseSource, layout, paint: { 'line-color': lime, 'line-width': 5.5 } })
      map.addLayer({
        id: 'paradise-course-home',
        type: 'circle',
        source: homeSource,
        paint: {
          'circle-radius': 6,
          'circle-color': lime,
          'circle-stroke-color': outline,
          'circle-stroke-width': 2.5,
        },
      })
    }

    const bounds = new LngLatBounds(start, start)
    for (const [lng, lat] of coordinates) bounds.extend([lng, lat])
    map.fitBounds(bounds, { padding: { top: 42, right: 32, bottom: 32, left: 32 }, maxZoom: 17.3, duration: 0 })
    const label = document.createElement('span')
    label.className = 'map-home-label'
    label.textContent = 'HOME'
    label.setAttribute('aria-hidden', 'true')
    const marker = new Marker({ element: label, anchor: 'bottom', offset: [0, -9] }).setLngLat(start).addTo(map)
    return () => { marker.remove() }
  }, [coordinates, feature, start, styleReady])

  return (
    <section className="route-map" aria-label="서울숲 보행 코스 지도">
      <header className="map-header">
        <h2 className="map-heading"><MapIcon size={20} aria-hidden="true" /> 서울숲 러닝 지도</h2>
        <span className="map-shape">{shapeLabel}</span>
      </header>
      <div className="map-stage">
        <div className="map-canvas" ref={container} />
        {status !== 'ready' && (
          <p className="map-status" role="status">
            {status === 'error' ? '지도를 불러올 수 없어요. 네트워크 연결 또는 브라우저의 WebGL 지원을 확인해 주세요.' : '서울숲 지도를 불러오고 있어요.'}
          </p>
        )}
      </div>
      <div className="map-legend">
        <div className="map-stop"><CircleDot size={16} fill={lime} aria-hidden="true" /><strong>HOME · 출발 및 귀환</strong></div>
      </div>
      <p className="map-note">
        {course.shape === 'standard' ? '서울숲 일대 보행로를 따라 구성했습니다.' : '서울숲 일대 보행로를 이어 음식 윤곽에 가깝게 만든 코스입니다.'} 현장 통행 상태는 지도와 다를 수 있습니다.
        {' '}<a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap 기여자</a>
        {' · '}<a className="underline" href="https://www.openstreetmap.org/edit#map=15/37.544625/127.039845" target="_blank" rel="noreferrer">지도 수정</a>
      </p>
    </section>
  )
}
