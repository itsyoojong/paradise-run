export const defaultPace = 360
export const minimumPace = 120
export const maximumPace = 1200

export function formatPace(secondsPerKm: number) {
  const seconds = Math.round(secondsPerKm)
  return `${Math.floor(seconds / 60)}′${String(seconds % 60).padStart(2, '0')}″/km`
}

export function formatDuration(totalSeconds: number) {
  const seconds = Math.round(totalSeconds)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const remainder = seconds % 60
  return [hours && `${hours}시간`, minutes && `${minutes}분`, remainder && `${remainder}초`].filter(Boolean).join(' ') || '0초'
}

export function readPace(minutes: string, seconds: string) {
  if (!/^\d+$/.test(minutes) || !/^\d+$/.test(seconds)) return null
  const secondsPart = Number(seconds)
  const total = Number(minutes) * 60 + secondsPart
  return secondsPart < 60 && total >= minimumPace && total <= maximumPace ? total : null
}
