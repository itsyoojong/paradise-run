import { maximumPace, minimumPace } from './pace'

export const minimumRunSeconds = 5 * 60
export const etaPresets = [20, 30, 40, 50, 60] as const
export const bufferPresets = [5, 10, 15] as const

export function calculateRunPlan(etaMinutes: number, bufferMinutes: number, paceSeconds: number) {
  if (!Number.isInteger(etaMinutes) || etaMinutes < 1 || etaMinutes > 180 ||
    !(bufferPresets as readonly number[]).includes(bufferMinutes) ||
    !Number.isInteger(paceSeconds) || paceSeconds < minimumPace || paceSeconds > maximumPace) return null

  const etaSeconds = etaMinutes * 60
  const bufferSeconds = bufferMinutes * 60
  const availableSeconds = Math.max(0, etaSeconds - bufferSeconds)
  return { etaSeconds, bufferSeconds, availableSeconds, targetKm: availableSeconds / paceSeconds }
}
