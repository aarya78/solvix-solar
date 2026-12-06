/** India has no daylight saving time, so a fixed offset is exact. */
const istOffsetMs = 330 * 60_000
const dayMs = 86_400_000

export const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/

/** Start and end of the India calendar day that contains `now`. */
export function istDayBounds(now: Date) {
  const local = new Date(now.getTime() + istOffsetMs)
  const start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - istOffsetMs
  return { start: new Date(start), end: new Date(start + dayMs) }
}

/** Start (inclusive) and end (exclusive) of an India calendar month given as YYYY-MM. */
export function istMonthBounds(month: string) {
  const [year, monthIndex] = month.split('-').map(Number) as [number, number]
  const start = Date.UTC(year, monthIndex - 1, 1) - istOffsetMs
  const end = Date.UTC(year, monthIndex, 1) - istOffsetMs
  return { start: new Date(start), end: new Date(end) }
}

export function currentIstMonth(now: Date) {
  const local = new Date(now.getTime() + istOffsetMs)
  return `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, '0')}`
}

export function formatIst(date: Date) {
  return date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
}
