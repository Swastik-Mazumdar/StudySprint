/**
 * Local-timezone date helpers using YYYY-MM-DD strings.
 * Avoids toISOString().slice(0, 10) which shifts dates across UTC offsets (e.g., IST).
 */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getTodayString() {
  return formatLocalDate(new Date())
}

export function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string') return null
  const match = DATE_PATTERN.exec(dateStr.trim())
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function isValidLocalDate(dateStr) {
  return parseLocalDate(dateStr) !== null
}

export function shiftLocalDate(dateStr, deltaDays) {
  const date = parseLocalDate(dateStr)
  if (!date) return getTodayString()
  date.setDate(date.getDate() + deltaDays)
  return formatLocalDate(date)
}

export function getDaysAgoString(daysAgo, baseDate = new Date()) {
  const date = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate())
  date.setDate(date.getDate() - daysAgo)
  return formatLocalDate(date)
}

/**
 * Returns (laterDateStr - earlierDateStr) in whole calendar days.
 * Uses parsed local Y/M/D placed into UTC midnight to stay immune to DST shifts.
 */
export function diffCalendarDays(earlierDateStr, laterDateStr) {
  const a = parseLocalDate(earlierDateStr)
  const b = parseLocalDate(laterDateStr)
  if (!a || !b) return null
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((utcB - utcA) / 86400000)
}

/**
 * "This week" strictly means the last 7 days inclusive:
 * today + the 6 days immediately before today.
 */
export function isWithinLast7Days(dateStr, todayStr = getTodayString()) {
  const daysAgo = diffCalendarDays(dateStr, todayStr)
  return daysAgo !== null && daysAgo >= 0 && daysAgo <= 6
}

export function formatDisplayDate(dateStr, todayStr = getTodayString()) {
  const parsed = parseLocalDate(dateStr)
  if (!parsed) return dateStr

  const diff = diffCalendarDays(dateStr, todayStr)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'

  const sameYear = parsed.getFullYear() === parseLocalDate(todayStr)?.getFullYear()
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export function formatDuration(totalMinutes) {
  const mins = Math.max(0, Math.round(totalMinutes))
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  const remainder = mins % 60
  if (remainder === 0) return `${hours}h`
  return `${hours}h ${remainder}m`
}

export function formatHours(totalMinutes) {
  return (totalMinutes / 60).toFixed(1)
}
