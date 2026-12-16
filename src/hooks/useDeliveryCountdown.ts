import { useEffect, useState } from 'react'

type CountdownStatus = 'waiting' | 'running' | 'return' | 'arrival' | 'ended'

interface CountdownSession {
  planKey: string
  startedAt: number
  deadlineAt: number
  endedAt: number | null
}

interface CountdownOptions {
  planKey: string
  etaSeconds: number
  bufferSeconds: number
}

const storageKey = 'paradise-run.delivery-timer.v1'

export function getCountdownSnapshot(
  etaSeconds: number,
  bufferSeconds: number,
  now: number,
  session: CountdownSession | null,
) {
  const remainingSeconds = session
    ? Math.max(0, Math.min(etaSeconds, Math.ceil((session.deadlineAt - (session.endedAt ?? now)) / 1000)))
    : etaSeconds
  const runRemainingSeconds = Math.max(0, remainingSeconds - bufferSeconds)
  const bufferRemainingSeconds = Math.min(remainingSeconds, bufferSeconds)
  let status: CountdownStatus = 'waiting'

  if (session) {
    if (session.endedAt !== null) status = 'ended'
    else if (remainingSeconds === 0) status = 'arrival'
    else if (runRemainingSeconds === 0) status = 'return'
    else status = 'running'
  }

  return { status, remainingSeconds, runRemainingSeconds, bufferRemainingSeconds }
}

function readSession(): CountdownSession | null {
  try {
    const value: Partial<CountdownSession> | null = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (
      value &&
      typeof value.planKey === 'string' &&
      typeof value.startedAt === 'number' && Number.isFinite(value.startedAt) &&
      typeof value.deadlineAt === 'number' && Number.isFinite(value.deadlineAt) &&
      value.deadlineAt > value.startedAt &&
      (value.endedAt === null || (typeof value.endedAt === 'number' && Number.isFinite(value.endedAt) && value.endedAt >= value.startedAt))
    ) {
      return { planKey: value.planKey, startedAt: value.startedAt, deadlineAt: value.deadlineAt, endedAt: value.endedAt }
    }
  } catch {
    // A blocked or unavailable store still allows a timer in this tab.
  }
  return null
}

export function useDeliveryCountdown({ planKey, etaSeconds, bufferSeconds }: CountdownOptions) {
  const [storedSession, setStoredSession] = useState(readSession)
  const [now, setNow] = useState(Date.now)
  const session = storedSession?.planKey === planKey ? storedSession : null
  const activeDeadline = session?.endedAt === null ? session.deadlineAt : null

  useEffect(() => {
    if (activeDeadline === null) return
    const refresh = () => setNow(Date.now())
    const interval = window.setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)
      if (currentTime >= activeDeadline) window.clearInterval(interval)
    }, 250)
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [activeDeadline])

  function updateSession(next: CountdownSession | null) {
    setStoredSession(next)
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next))
      else localStorage.removeItem(storageKey)
    } catch {
      // The current page still has the timer state in memory.
    }
  }

  function start() {
    if (
      session || !Number.isFinite(etaSeconds) || !Number.isFinite(bufferSeconds)
      || etaSeconds <= bufferSeconds || bufferSeconds < 0
    ) return
    const startedAt = Date.now()
    setNow(startedAt)
    updateSession({ planKey, startedAt, deadlineAt: startedAt + etaSeconds * 1000, endedAt: null })
  }

  function end() {
    if (!session || session.endedAt !== null) return
    updateSession({ ...session, endedAt: Math.max(session.startedAt, Date.now()) })
  }

  function reset() {
    if (session) updateSession(null)
  }

  return { ...getCountdownSnapshot(etaSeconds, bufferSeconds, now, session), start, end, reset }
}
