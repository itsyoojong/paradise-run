import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, Copy, Download, X, Zap } from 'lucide-react'
import type { RoutePreview } from './data/routeGeoJson'
import { formatPaceDifference, matchLabels, type matchCelebrity } from './utils/matchCelebrity'
import { formatDuration, formatPace } from './utils/pace'
import './challenge.css'

interface ChallengePlan {
  nickname: string
  food: { id: string; label: string; emoji: string }
  courseLabel: string
  course: { distanceKm: number; laps: number }
  paceSeconds: number
  finishSeconds: number
  etaSeconds: number
  availableSeconds: number
  bufferSeconds: number
  route: RoutePreview
  match: ReturnType<typeof matchCelebrity>
}

const colors = {
  ink: '#171815',
  paper: '#f7f6ef',
  lime: '#c0ff49',
  soft: '#b7bcae',
  map: '#22251e',
  roads: '#4a5042',
  orange: '#ffb582',
}

const routeAttribution = '보행 코스 데이터 © OpenStreetMap contributors'
const attributionUrl = 'https://www.openstreetmap.org/copyright'
const planNotice = '사용자 입력 기반 러닝 계획이며 실제 배달 및 GPS 정보와 연동되지 않습니다.'
const cardBrand = 'PARADISE RUN'
const cardTitle = '도망친 곳에 낙원은 있다.'
const cardSubtitle = '오늘의 낙원 복귀 작전'
const cardClosing = '오늘도 도망친 곳에서 낙원을 찾았습니다.'

const cardWidth = 900
const cardHeight = 1320
const mapAspect = 2.5

function mapBounds(route: RoutePreview) {
  const [x, y, width, height] = route.viewBox.split(' ').map(Number)
  const mapWidth = Math.max(width + 28, (height + 24) * mapAspect)
  const mapHeight = mapWidth / mapAspect
  return {
    x: x + (width - mapWidth) / 2,
    y: y + (height - mapHeight) / 2,
    width: mapWidth,
    height: mapHeight,
  }
}

function describe(plan: ChallengePlan) {
  const runner = plan.match?.runner
  return {
    owner: `${plan.nickname || '러너'} · 내가 기다리는 낙원 ${plan.food.label}`,
    metrics: [
      ['배달 예정', formatDuration(plan.etaSeconds)],
      ['러닝 가능 시간', formatDuration(plan.availableSeconds)],
      ['낙원을 기다릴 여유', formatDuration(plan.bufferSeconds)],
      ['오늘의 도주 거리', `${plan.course.distanceKm.toFixed(2)} km`],
      ['목표 페이스', formatPace(plan.paceSeconds)],
      ['예상 복귀 시간', formatDuration(plan.finishSeconds)],
    ],
    courseDistance: `${plan.courseLabel} · ${plan.course.laps}바퀴`,
    matchLabel: plan.match ? matchLabels[plan.match.level] : '',
    matchDifference: plan.match ? formatPaceDifference(plan.match.differenceSecondsPerKm) + ' 차이' : '',
    matchName: runner ? `${runner.nameKo} · ${runner.occupation}` : '비교 가능한 기록 없음',
    matchPace: runner ? formatPace(runner.averagePaceSecondsPerKm) : '',
    matchRace: runner ? `${runner.eventYear} ${runner.eventName}` : '',
  }
}

function ChallengeMap({ route }: { route: RoutePreview }) {
  const bounds = mapBounds(route)
  return (
    <div className="challenge-map-wrap">
      <svg className="challenge-map" viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`} role="img" aria-label="출발지로 돌아오는 러닝 코스 미니맵">
        <rect {...bounds} fill={colors.map} />
        <path d={route.path} fill="none" stroke={colors.lime} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={route.start.x} cy={route.start.y} r={bounds.width * 0.012} fill={colors.orange} stroke={colors.ink} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="challenge-home mono"><i aria-hidden="true" />HOME</span>
    </div>
  )
}

async function renderPng(plan: ChallengePlan): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = cardWidth
  canvas.height = cardHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  const details = describe(plan)
  const left = 62
  const contentWidth = cardWidth - left * 2
  const font = '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif'
  const mono = '"Courier New", monospace'
  const write = (value: string, x: number, y: number, style: string, color = colors.paper, maxWidth = contentWidth) => {
    ctx.font = style
    ctx.fillStyle = color
    ctx.fillText(value, x, y, maxWidth)
  }
  const line = (y: number) => {
    ctx.fillStyle = colors.roads
    ctx.fillRect(left, y, contentWidth, 2)
  }

  ctx.fillStyle = colors.ink
  ctx.fillRect(0, 0, cardWidth, cardHeight)
  ctx.fillStyle = colors.lime
  ctx.fillRect(0, 0, cardWidth, 10)
  write(cardBrand, left, 72, `bold 31px ${mono}`, colors.lime)
  write(cardTitle, left, 143, `900 56px ${font}`)
  write(cardSubtitle, left, 189, `bold 31px ${font}`, colors.lime)
  write(details.owner, left, 224, `bold 26px ${font}`, colors.soft, contentWidth - 65)
  write(plan.food.emoji, cardWidth - left - 53, 225, '40px "Apple Color Emoji", "Segoe UI Emoji", sans-serif', colors.paper, 53)

  const mapY = 249
  const mapH = contentWidth / mapAspect
  const bounds = mapBounds(plan.route)
  const mapScale = contentWidth / bounds.width
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, mapY, contentWidth, mapH)
  ctx.clip()
  ctx.fillStyle = colors.map
  ctx.fillRect(left, mapY, contentWidth, mapH)
  ctx.translate(left - bounds.x * mapScale, mapY - bounds.y * mapScale)
  ctx.scale(mapScale, mapScale)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = colors.lime
  ctx.lineWidth = 6 / mapScale
  ctx.stroke(new Path2D(plan.route.path))
  ctx.beginPath()
  ctx.arc(plan.route.start.x, plan.route.start.y, 9 / mapScale, 0, Math.PI * 2)
  ctx.fillStyle = colors.orange
  ctx.fill()
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = 3 / mapScale
  ctx.stroke()
  ctx.restore()

  write('● HOME', left, 590, `bold 22px ${mono}`, colors.orange)
  write(details.courseDistance, left + 138, 590, `bold 24px ${font}`, colors.soft, contentWidth - 138)
  line(612)
  for (const [index, [label, value]] of details.metrics.entries()) {
    const columnWidth = contentWidth / 3
    const x = left + columnWidth * (index % 3)
    const y = index < 3 ? 652 : 751
    write(label, x, y, `bold 22px ${font}`, colors.soft)
    write(value, x, y + 52, `900 40px ${font}`, index === 0 ? colors.orange : colors.paper, columnWidth - 22)
  }
  line(831)
  write('유명인 페이스 매칭', left, 884, `bold 25px ${font}`, colors.lime)
  if (plan.match) write(details.matchLabel, left + 314, 884, `bold 22px ${font}`, colors.soft, contentWidth - 320)
  write([details.matchName, details.matchPace].filter(Boolean).join(' · '), left, 940, `900 37px ${font}`)
  if (details.matchRace) write(`${details.matchRace} · ${details.matchDifference}`, left, 985, `bold 24px ${font}`, colors.soft)
  line(1018)
  write(cardClosing, left, 1074, `bold 31px ${font}`)
  write(planNotice, left, 1163, `bold 24px ${font}`, colors.soft)
  write(routeAttribution, left, 1217, `bold 21px ${font}`, colors.soft)
  write(attributionUrl, left, 1249, `20px ${font}`, colors.soft)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png')
  })
}

export function ChallengeCard({ plan, onClose }: { plan: ChallengePlan; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'manual'>('idle')
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const details = describe(plan)
  const shareText = [
    cardBrand,
    cardTitle,
    cardSubtitle,
    `${details.owner} ${plan.food.emoji}`,
    ...details.metrics.map(([label, value]) => `${label} ${value}`),
    details.courseDistance,
    plan.match
      ? `${details.matchLabel} · ${details.matchName} · ${details.matchPace} · ${details.matchRace} · ${details.matchDifference}\n출처 ${plan.match.runner.sourceUrl}`
      : details.matchName,
    cardClosing,
    planNotice,
    `${routeAttribution} · ${attributionUrl}`,
  ].filter(Boolean).join('\n')

  useEffect(() => { dialog.current?.showModal() }, [])

  async function copyText() {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopyState('done')
    } catch {
      setCopyState('manual')
    }
  }

  async function saveImage() {
    setSaveState('saving')
    try {
      const blob = await renderPng(plan)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `paradise-run-${plan.food.id}-operation.png`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setSaveState('done')
    } catch {
      setSaveState('error')
    }
  }

  return (
    <dialog ref={dialog} className="share-dialog challenge-dialog" onClose={onClose} aria-labelledby="challenge-heading">
      <div className="share-top">
        <h2 id="challenge-heading">나의 낙원 공유하기</h2>
        <button className="icon-button" type="button" aria-label="닫기" onClick={() => dialog.current?.close()}><X /></button>
      </div>
      <article className="challenge-card" style={{ '--challenge-map-aspect': mapAspect } as CSSProperties}>
        <header>
          <span className="challenge-brand mono"><Zap size={14} fill="currentColor" /> {cardBrand}</span>
          <h3>{cardTitle}</h3>
          <p className="challenge-message">{cardSubtitle}</p>
          <p className="challenge-owner mb-3">{details.owner} <span aria-hidden="true">{plan.food.emoji}</span></p>
        </header>
        <ChallengeMap route={plan.route} />
        <p className="challenge-note">{details.courseDistance}</p>
        <dl className="challenge-metrics">
          {details.metrics.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="challenge-match">
          <p className="challenge-match-heading">유명인 페이스 매칭 {plan.match && <span>{details.matchLabel}</span>}</p>
          <p className="challenge-match-result">{details.matchName}{details.matchPace && <span> · {details.matchPace}</span>}</p>
          {details.matchRace && <p className="challenge-event">{details.matchRace} · {details.matchDifference}</p>}
          {plan.match && <a className="challenge-event underline" href={plan.match.runner.sourceUrl} target="_blank" rel="noreferrer">출처 확인</a>}
        </div>
        <p className="challenge-message">{cardClosing}</p>
        <p className="challenge-note">{planNotice}</p>
        <p className="challenge-note"><a className="underline" href={attributionUrl} target="_blank" rel="noreferrer">{routeAttribution}</a></p>
      </article>
      <div className="challenge-actions">
        <button className="primary" type="button" onClick={saveImage} disabled={saveState === 'saving'}>
          {saveState === 'done' ? <Check size={17} /> : <Download size={17} />}
          {saveState === 'saving' ? '이미지 만드는 중…' : 'PNG 저장'}
        </button>
        <button className="challenge-copy" type="button" onClick={copyText} title="공유 문구를 클립보드에 복사">
          {copyState === 'done' ? <Check size={17} /> : <Copy size={17} />}
          {copyState === 'done' ? '복사했어요!' : '나의 낙원 공유하기'}
        </button>
      </div>
      <p className={saveState === 'error' ? 'challenge-error' : 'sr-only'} role="status">
        {saveState === 'error' ? '이미지를 저장하지 못했어요. 나의 낙원 공유하기로 문구를 복사해 보세요.' : [
          saveState === 'done' && 'PNG 다운로드를 시작했습니다.',
          copyState === 'done' && '공유 문구를 클립보드에 복사했습니다.',
        ].filter(Boolean).join(' ')}
      </p>
      {copyState === 'manual' && <label className="field">공유 문구를 선택해서 복사하세요
        <textarea readOnly rows={5} value={shareText} onFocus={event => event.target.select()} />
      </label>}
    </dialog>
  )
}
