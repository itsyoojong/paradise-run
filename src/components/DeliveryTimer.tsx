import { useId } from 'react'
import { Clock3, RotateCcw, Square } from 'lucide-react'
import { useDeliveryCountdown } from '../hooks/useDeliveryCountdown'
import { formatDuration } from '../utils/pace'
import './deliveryTimer.css'

const statusLabels = {
  waiting: '출발 전',
  running: '낙원으로 돌아가는 중입니다.',
  return: '여유롭게 돌아올 시간',
  arrival: '배달 예상 시각',
  ended: '낙원 복귀 완료!',
}

interface DeliveryTimerProps {
  planKey: string
  etaSeconds: number
  bufferSeconds: number
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function DeliveryTimer(props: DeliveryTimerProps) {
  const headingId = useId()
  const { etaSeconds, bufferSeconds } = props
  const countdown = useDeliveryCountdown(props)
  const { status, remainingSeconds, runRemainingSeconds, bufferRemainingSeconds } = countdown
  const isWaiting = status === 'waiting'
  const isEnded = status === 'ended'
  const isEarlyReturn = isEnded && remainingSeconds > 0
  const timerLabel = isEnded ? '복귀를 확인했을 때 남은 예상 시간' : '낙원이 도착하기까지'
  const runBudget = Math.max(0, etaSeconds - bufferSeconds)

  return (
    <section className="delivery-timer" aria-labelledby={headingId} data-status={status}>
      <div className="delivery-timer-header">
        <h2 id={headingId}><Clock3 size={19} aria-hidden="true" /> 배달 타이머</h2>
        <p className="delivery-timer-status" role="status">{statusLabels[status]}</p>
      </div>
      <div className="delivery-timer-display">
        <span>{timerLabel}</span>
        <strong className="delivery-timer-clock" role="timer" aria-label={`${timerLabel} ${formatDuration(remainingSeconds)}`}>{formatCountdown(remainingSeconds)}</strong>
      </div>
      <div className="delivery-timer-track" aria-hidden="true">
        <div className="delivery-timer-run-track" style={{ flexGrow: runBudget }}>
          <span style={{ width: `${runBudget ? (runRemainingSeconds / runBudget) * 100 : 0}%` }} />
        </div>
        <div className="delivery-timer-buffer-track" style={{ flexGrow: bufferSeconds }}>
          <span style={{ width: `${bufferSeconds ? (bufferRemainingSeconds / bufferSeconds) * 100 : 0}%` }} />
        </div>
      </div>
      <dl className="delivery-timer-breakdown">
        <div><dt>러닝 가능 시간</dt><dd>{formatDuration(runRemainingSeconds)}</dd></div>
        <div><dt>낙원을 기다릴 여유</dt><dd>{formatDuration(bufferRemainingSeconds)}</dd></div>
      </dl>
      <p className="delivery-timer-notice">
        {status === 'return' && '남겨둔 여유 시간에 들어왔어요. 편안한 페이스로 돌아오세요.'}
        {status === 'arrival' && '낙원이 도착할 시간입니다. 실제 배달 상황을 확인해 보세요.'}
        {status === 'waiting' && '출발하면 입력한 배달 예정 시간부터 카운트다운이 시작돼요.'}
        {status === 'running' && '배달 예정 시간은 달라질 수 있어요. 집에 돌아오면 복귀를 확인해 주세요.'}
        {isEarlyReturn && '낙원에 먼저 도착하셨군요! 입력한 배달 예정 시간 기준이에요.'}
        {isEnded && !isEarlyReturn && '복귀를 확인했어요. 이제 집에서 여유를 즐기세요.'}
      </p>
      <div className="delivery-timer-actions">
        {!isEnded && <button type="button" className="primary" onClick={isWaiting ? countdown.start : countdown.end} disabled={isWaiting && !runBudget}>
          {isWaiting ? '낙원을 향한 도주 시작' : <><Square size={14} aria-hidden="true" /> 낙원 복귀 확인</>}
        </button>}
        {!isWaiting && <button type="button" className="delivery-timer-reset" onClick={countdown.reset}><RotateCcw size={15} aria-hidden="true" /> 타이머 초기화</button>}
      </div>
    </section>
  )
}
