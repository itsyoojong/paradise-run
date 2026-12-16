import { StrictMode, Suspense, lazy, useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Flag, Route, Share2, Zap } from 'lucide-react'
import { deliveryFoods, type DeliveryFood } from './data'
import { chooseLoopRoute, type LoopShape } from './data/loopRoutes'
import { calculateRunPlan, bufferPresets, etaPresets, minimumRunSeconds } from './utils/calculateRunPlan'
import { DeliveryTimer } from './components/DeliveryTimer'
import { walkingRoutePreview } from './data/routeGeoJson'
import { matchCelebrity, matchLabels, formatPaceDifference } from './utils/matchCelebrity'
import { defaultPace, formatDuration, formatPace, readPace } from './utils/pace'
import { ChallengeCard } from './ChallengeCard'
import './styles.css'

const RouteMap = lazy(() => import('./RouteMap').then(module => ({ default: module.RouteMap })))

const steps = ['낙원으로 돌아오는 길을 찾고 있습니다.', '배달이 오기 전, 즐겁게 달릴 수 있는 코스를 준비하고 있어요.', '낙원 복귀 코스가 완성되었습니다!']
const pacePresets = [270, 300, 330, 360, 420, 480]
const courseLabels = {
  chicken: '닭다리 모양 코스',
  'sweet-potato': '고구마 모양 코스',
  standard: '서울숲 일대 순환 코스',
} satisfies Record<LoopShape, string>
const planStorageKey = 'paradise-run-delivery-plan'
type PlanInput = { foodId: DeliveryFood['id']; eta: number; buffer: number; pace: number; nickname: string }

function createPlan(input: PlanInput) {
  const food = deliveryFoods.find(item => item.id === input.foodId)
  const calculation = calculateRunPlan(input.eta, input.buffer, input.pace)
  if (!food || !calculation || calculation.availableSeconds < minimumRunSeconds) return null
  const course = chooseLoopRoute(food.shape, calculation.targetKm)
  if (!course) return null

  const finishSeconds = Math.ceil(course.distanceKm * input.pace)
  if (finishSeconds > calculation.availableSeconds) return null
  return {
    ...calculation,
    key: JSON.stringify([food.id, input.eta, input.buffer, input.pace]),
    nickname: input.nickname.trim() || '낙원 러너',
    food,
    paceSeconds: input.pace,
    finishSeconds,
    course,
    courseLabel: courseLabels[course.shape],
    courseNote: course.shape !== food.shape
      ? `남은 시간에 맞는 ${courseLabels[food.shape]}가 없어 서울숲 순환 코스를 골랐어요.`
      : null,
    route: walkingRoutePreview(course.feature),
    match: matchCelebrity(input.pace),
  }
}

type OperationPlan = NonNullable<ReturnType<typeof createPlan>>

function restorePlan(): PlanInput | null {
  try {
    const value = JSON.parse(localStorage.getItem(planStorageKey) ?? 'null')
    return value && typeof value.nickname === 'string' && createPlan(value) ? value : null
  } catch {
    return null
  }
}

function CourseThumbnail({ route }: { route: OperationPlan['route'] }) {
  return <div className="food-course-preview" aria-hidden="true">
    <svg viewBox={route.viewBox}>
      <path d={route.path} fill="none" stroke="currentColor" strokeWidth="2.75" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={route.start.x} cy={route.start.y} r="5" fill="#171815" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
    </svg>
  </div>
}

function ComparePace({ plan }: { plan: OperationPlan }) {
  const match = plan.match
  return <section className="pace-compare" aria-labelledby="compare-title">
    <h2 id="compare-title">당신과 같은 속도로 낙원을 향한 유명인은?</h2>
    {match ? <>
      <p className="compare-heading">{match.level === 'similar' ? `당신의 목표 페이스는 ${match.runner.nameKo}의 ${match.runner.eventName} 평균 페이스와 비슷합니다.` : matchLabels[match.level]}</p>
      <dl className="compare-metrics">
        <div><dt>내 목표 페이스</dt><dd>{formatPace(plan.paceSeconds)}</dd></div>
        <div><dt>{match.runner.nameKo} 평균</dt><dd>{formatPace(match.runner.averagePaceSecondsPerKm)}</dd></div>
      </dl>
      <p className="compare-difference">{formatPaceDifference(match.differenceSecondsPerKm)} 차이</p>
      <div className="event-record">
        <span className="runner-initial" aria-hidden="true">{match.runner.nameKo.slice(0, 1)}</span>
        <div><strong>{match.runner.nameKo}</strong> <span>· {match.runner.occupation}</span>
          <p>{match.runner.eventYear} {match.runner.eventName} · {match.runner.eventDistanceKm}km · {formatDuration(match.runner.finishTimeSeconds)}{match.runner.timingType === 'net' ? ' (넷타임)' : match.runner.timingType === 'gun' ? ' (건타임)' : ''}</p>
          <a href={match.runner.sourceUrl} target="_blank" rel="noreferrer">{match.runner.sourceLabel} <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </div>
      <p className="field-hint">기록은 달라도, 낙원을 향한 마음은 같을지도 모릅니다.</p>
    </> : <p className="field-hint">비교 가능한 기록이 없어요.</p>}
  </section>
}

function App() {
  const [saved] = useState(restorePlan)
  const [page, setPage] = useState<'home' | 'food' | 'setup' | 'search' | 'results'>(saved ? 'results' : 'home')
  const [food, setFood] = useState<DeliveryFood>(() => deliveryFoods.find(item => item.id === saved?.foodId) ?? deliveryFoods[0])
  const [eta, setEta] = useState(String(saved?.eta ?? 40))
  const [customEta, setCustomEta] = useState(!!saved && !(etaPresets as readonly number[]).includes(saved.eta))
  const [buffer, setBuffer] = useState(saved?.buffer ?? 10)
  const [minutes, setMinutes] = useState(String(Math.floor((saved?.pace ?? defaultPace) / 60)))
  const [seconds, setSeconds] = useState(String((saved?.pace ?? defaultPace) % 60).padStart(2, '0'))
  const [nickname, setNickname] = useState(saved?.nickname ?? '')
  const [plan, setPlan] = useState(() => saved ? createPlan(saved) : null)
  const [planError, setPlanError] = useState('')
  const [step, setStep] = useState(0)
  const [share, setShare] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const paceSeconds = readPace(minutes, seconds)

  const draft = paceSeconds === null ? null : calculateRunPlan(Number(eta), buffer, paceSeconds)
  const shortWindow = draft !== null && draft.availableSeconds < minimumRunSeconds
  const previewPlan = page === 'setup' && draft && !shortWindow && paceSeconds !== null
    ? createPlan({ foodId: food.id, eta: Number(eta), buffer, pace: paceSeconds, nickname })
    : null

  function selectFood(nextFood: DeliveryFood) {
    setPlanError('')
    setFood(nextFood)
    setPage('setup')
  }

  function startSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (paceSeconds === null || !draft || shortWindow) return
    const input = { foodId: food.id, eta: Number(eta), buffer, pace: paceSeconds, nickname }
    const nextPlan = previewPlan
    if (!nextPlan) {
      setPlanError('남은 시간에 맞는 순환 코스가 없어요. 오늘은 가볍게 스트레칭해 보세요.')
      return
    }
    try { localStorage.setItem(planStorageKey, JSON.stringify(input)) } catch { /* The plan still works in this tab. */ }
    setPlanError('')
    setPlan(nextPlan)
    setStep(0)
    setPage('search')
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (page !== 'home') heading.current?.focus({ preventScroll: true })
    if (page !== 'search') return
    const timers = [
      window.setTimeout(() => setStep(1), 650),
      window.setTimeout(() => setStep(2), 1200),
      window.setTimeout(() => setPage('results'), 1650),
    ]
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [page])

  return <>
    <header className="site-header">
      <div className="shell header-row">
        <button type="button" className="brand" aria-label="Paradise Run 홈" onClick={() => setPage('home')}><span><Zap size={21} fill="currentColor" /></span>PARADISE <i>RUN</i></button>
        <button type="button" className="header-cta" onClick={() => setPage('food')}>내 낙원으로 출발하기 <ArrowRight size={15} /></button>
      </div>
    </header>

    {page === 'home' && <main>
      <section className="hero">
        <div className="hero-art" role="img" aria-label="라임색 운동복을 입은 러너와 프라이드치킨" />
        <div className="shell hero-content">
          <div className="campaign mono"><span /> RUN FOR THE GOOD STUFF</div>
          <h1>도망친 곳에<br /><em>낙원은 있다.</em></h1>
          <p className="tagline delivery-tagline"><Clock3 size={19} aria-hidden="true" />{food.id === 'chicken' ? '치킨보다 먼저 도착해, 낙원을 즐기세요.' : '가볍게 달리고 돌아와, 기다리던 낙원을 즐기세요.'}</p>
          <p className="slogan">배달을 기다리는 시간, 가볍게 달리고 돌아오세요. 오늘의 결승선은 당신의 집입니다.</p>
          <button type="button" className="primary hero-cta" onClick={() => setPage('food')}>내 낙원으로 출발하기 <ArrowRight size={20} /></button>
        </div>
        <a className="hero-down" href="#choose" aria-label="기다리고 있는 낙원 선택"><ArrowDown size={20} /></a>
      </section>
      <section className="shell choose-section home-choices" id="choose">
        <h2>오늘 기다리고 있는 낙원은?</h2>
        <p className="field-hint">당신의 낙원을 선택해 주세요.</p>
        <div className="mode-grid">
          {deliveryFoods.map(item => <FoodChoice key={item.id} food={item} onSelect={selectFood} />)}
        </div>
      </section>
    </main>}

    {page === 'food' && <main className="shell inner setup">
      <button type="button" className="back" onClick={() => setPage('home')}><ArrowLeft size={17} /> 처음으로</button>
      <h1 ref={heading} tabIndex={-1}>오늘 기다리고 있는 낙원은?</h1>
      <p className="field-hint">당신의 낙원을 선택해 주세요.</p>
      <div className="mode-grid setup-foods">
        {deliveryFoods.map(item => <FoodChoice key={item.id} food={item} onSelect={selectFood} />)}
      </div>
    </main>}

    {page === 'setup' && <main className="shell inner setup">
      <button type="button" className="back" onClick={() => setPage('food')}><ArrowLeft size={17} /> 낙원 다시 선택하기</button>
      <h1 ref={heading} tabIndex={-1}>낙원으로 돌아갈 준비</h1>
      <div className="setup-selected"><span aria-hidden="true">{food.emoji}</span> 기다리는 메뉴 · {food.label}</div>
      <form onSubmit={startSearch} onChange={() => setPlanError('')} className="form-card">
        <fieldset className="form-block">
          <legend><Clock3 size={19} /> 낙원까지 얼마나 남았나요?</legend>
          <div className="options">
            {etaPresets.map(item => <button type="button" key={item} className="choice" aria-pressed={!customEta && Number(eta) === item} onClick={() => { setEta(String(item)); setCustomEta(false); setPlanError('') }}>{item}분</button>)}
            <button type="button" className="choice" aria-pressed={customEta} onClick={() => setCustomEta(true)}>직접 입력</button>
          </div>
          {customEta && <label className="field">배달까지 남은 시간 (분)<input type="number" min="1" max="180" step="1" required value={eta} onChange={event => { setEta(event.target.value); setPlanError('') }} /></label>}
          <p className="field-hint">배달 시간은 예상치입니다. 실제 도착 시간은 달라질 수 있습니다.</p>
        </fieldset>
        <fieldset className="form-block">
          <legend><Route size={19} /> 낙원을 즐길 여유도 남겨두세요.</legend>
          <div className="options">
            {bufferPresets.map(item => <button type="button" key={item} className="choice" aria-pressed={buffer === item} onClick={() => { setBuffer(item); setPlanError('') }}>{item}분</button>)}
          </div>
          <p className="field-hint">준비와 이동, 배달 시간 변동에 대비해 남겨두는 시간입니다.</p>
        </fieldset>
        <fieldset className="form-block">
          <legend><Clock3 size={19} /> 당신은 얼마나 여유롭게 달리시나요?</legend>
          <div className="options">
            {pacePresets.map(pace => <button type="button" key={pace} className="choice" aria-pressed={paceSeconds === pace} onClick={() => { setMinutes(String(Math.floor(pace / 60))); setSeconds(String(pace % 60).padStart(2, '0')) }}>{formatPace(pace)}</button>)}
          </div>
          <div className="pace-fields">
            <label className="field">분<input type="number" min="2" max="20" step="1" inputMode="numeric" required value={minutes} onChange={event => setMinutes(event.target.value)} aria-describedby="pace-hint" /></label>
            <label className="field">초<input type="number" min="0" max="59" step="1" inputMode="numeric" required value={seconds} onChange={event => setSeconds(event.target.value)} aria-describedby="pace-hint" /></label>
            <span>/ km</span>
          </div>
          <p className="field-hint" id="pace-hint">{paceSeconds === null ? '2분 00초에서 20분 00초 사이의 페이스를 입력하세요.' : '1km를 달리는 데 걸릴 목표 시간입니다.'}</p>
        </fieldset>
        <label className="field">도전장 닉네임 <span>(선택)</span><input type="text" value={nickname} maxLength={18} placeholder="낙원 러너" onChange={event => setNickname(event.target.value)} /></label>
        <div className="finish-preview">러닝 가능 시간 <output>{draft ? formatDuration(draft.availableSeconds) : '—'}</output></div>
        {draft && !shortWindow && <div className="finish-preview">시간 내 달릴 수 있는 거리 <output>최대 {draft.targetKm.toFixed(2)} km</output></div>}
        {previewPlan && <>
          <section className="setup-course-preview" aria-label="예정 코스 미리보기">
            <div className="setup-course-heading">
              <strong>{previewPlan.courseLabel}</strong>
              <span>{previewPlan.course.distanceKm.toFixed(2)}km{previewPlan.course.laps > 1 && ` · 한 바퀴 ${previewPlan.course.lapDistanceKm.toFixed(2)}km × ${previewPlan.course.laps}`}</span>
            </div>
            <CourseThumbnail route={previewPlan.route} />
          </section>
          {previewPlan.courseNote && <p className="field-hint">{previewPlan.courseNote}</p>}
        </>}
        {(shortWindow || planError) && <p className="plan-error" role="status">{planError || '배달까지 시간이 얼마 남지 않았어요. 가볍게 스트레칭하며 기다려 보세요.'}</p>}
        <button type="submit" className="primary w-full" disabled={!draft || shortWindow}>낙원 복귀 코스 찾기 <ArrowRight size={20} /></button>
      </form>
    </main>}

    {page === 'search' && <main className="shell searching">
      <div className="radar" aria-hidden="true"><Flag size={42} /></div>
      <h1 ref={heading} tabIndex={-1} role="status">{steps[step]}</h1>
      <div className="progress" aria-hidden="true"><span style={{ width: `${(step + 1) / steps.length * 100}%` }} /></div>
    </main>}

    {page === 'results' && plan && <main className="shell inner result-page">
      <button type="button" className="back" onClick={() => setPage('setup')}><ArrowLeft size={17} /> 목표 수정</button>
      <h1 ref={heading} tabIndex={-1}>당신의 낙원 복귀 코스</h1>
      <p className="result-intro">즐겁게 달리고 돌아오면, 기다리던 낙원이 찾아옵니다.</p>
      <DeliveryTimer key={plan.key} planKey={plan.key} etaSeconds={plan.etaSeconds} bufferSeconds={plan.bufferSeconds} />
      <p className="field-hint">배달 시간에 맞추려고 서두르지 말고, 내 페이스로 여유 있게 돌아오세요.</p>
      <dl className="goal-metrics operation-metrics">
        <div><dt>배달 예정</dt><dd>{formatDuration(plan.etaSeconds)}</dd></div>
        <div><dt>러닝 가능 시간</dt><dd>{formatDuration(plan.availableSeconds)}</dd></div>
        <div><dt>오늘의 도주 거리</dt><dd>{plan.course.distanceKm.toFixed(2)} <small>km</small></dd></div>
        <div><dt>목표 페이스</dt><dd>{formatPace(plan.paceSeconds)}</dd></div>
        <div><dt>낙원 복귀 예상 시간</dt><dd>{formatDuration(plan.finishSeconds)}</dd></div>
        <div><dt>낙원을 기다릴 여유</dt><dd>{formatDuration(plan.bufferSeconds)}</dd></div>
      </dl>
      <div className="result-layout">
        <div>
          <Suspense fallback={<div className="route-map map-stage"><div className="map-canvas" /><p className="map-status" role="status">서울숲 지도를 불러오고 있어요.</p></div>}>
            <RouteMap course={plan.course} shapeLabel={plan.courseLabel} />
          </Suspense>
          <p className="field-hint route-plan-note">{plan.course.laps > 1 && `지도에는 한 바퀴를 표시합니다. 한 바퀴 ${plan.course.lapDistanceKm.toFixed(2)}km × ${plan.course.laps} · `}HOME은 서울숲 일대의 코스 기준점입니다.</p>
          {plan.courseNote && <p className="field-hint route-plan-note">{plan.courseNote}</p>}
        </div>
        <div className="result-side">
          <p className="operation-message">{plan.food.shape === 'sweet-potato' && plan.course.shape === 'standard' ? '가볍게 한 바퀴 돌고 집에서 달콤한 고구마를 즐겨요.' : plan.food.message}<small>예상 복귀 후 배달까지 {formatDuration(plan.etaSeconds - plan.finishSeconds)} 여유</small></p>
          <button type="button" className="primary w-full" onClick={() => setShare(true)}><Share2 size={18} /> 나의 낙원 공유하기</button>
          <ComparePace plan={plan} />
        </div>
      </div>
    </main>}

    <footer><div className="shell footer-row"><span className="mono">PARADISE RUN</span><small>젝커톤 프로토타입</small></div></footer>
    {share && plan && <ChallengeCard plan={plan} onClose={() => setShare(false)} />}
  </>
}

function FoodChoice({ food, onSelect }: { food: DeliveryFood; onSelect: (food: DeliveryFood) => void }) {
  return <button type="button" className="food-choice" onClick={() => onSelect(food)}>
    <span className="food-choice-label"><span><span className="food-choice-emoji" aria-hidden="true">{food.emoji}</span>{food.label}</span><ArrowRight size={20} /></span>
  </button>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
