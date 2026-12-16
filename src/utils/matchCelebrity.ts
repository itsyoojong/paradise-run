import { celebrityRunners, type CelebrityRunner } from '../data/celebrityRunners'

export type MatchLevel = 'similar' | 'closest' | 'closest-in-dataset'

export const matchLabels: Record<MatchLevel, string> = {
  similar: '목표 페이스가 비슷합니다.',
  closest: '가장 가까운 유명인 기록입니다.',
  'closest-in-dataset': '현재 데이터에서 가장 가까운 기록입니다.',
}

export type CelebrityMatch = {
  runner: CelebrityRunner
  differenceSecondsPerKm: number
  level: MatchLevel
}

export function matchCelebrity(
  paceSecondsPerKm: number,
  runners: readonly CelebrityRunner[] = celebrityRunners,
): CelebrityMatch | null {
  if (!Number.isFinite(paceSecondsPerKm) || paceSecondsPerKm <= 0) return null

  let closest: CelebrityMatch | null = null
  for (const runner of runners) {
    const averagePace = runner.averagePaceSecondsPerKm
    if (!runner.verified || !Number.isFinite(averagePace) || averagePace <= 0) continue

    const differenceSecondsPerKm = Math.abs(paceSecondsPerKm - averagePace)
    if (closest && differenceSecondsPerKm >= closest.differenceSecondsPerKm) continue

    closest = {
      runner,
      differenceSecondsPerKm,
      level: differenceSecondsPerKm <= 10 ? 'similar' : differenceSecondsPerKm <= 30 ? 'closest' : 'closest-in-dataset',
    }
  }
  return closest
}

export function formatPaceDifference(secondsPerKm: number) {
  return secondsPerKm > 0 && secondsPerKm < 0.5 ? '1초/km 미만' : `${Math.round(secondsPerKm)}초/km`
}
