import { diffCalendarDays, getTodayString, isWithinLast7Days, shiftLocalDate } from './dateUtils'

export function sortSessionsNewestFirst(sessions) {
  return [...sessions].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date)
    return (b.createdAt ?? 0) - (a.createdAt ?? 0)
  })
}

export function getUniqueSubjects(sessions) {
  const seen = new Map()
  for (const session of sessions) {
    const key = session.subject.trim().toLowerCase()
    if (!seen.has(key)) {
      seen.set(key, session.subject.trim())
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b))
}

export function computeDashboardMetrics(sessions, weeklyGoalHours, todayStr = getTodayString()) {
  const last7Minutes = sessions
    .filter((s) => isWithinLast7Days(s.date, todayStr))
    .reduce((sum, s) => sum + Number(s.minutes || 0), 0)

  const last7Hours = last7Minutes / 60
  const safeGoal = Number.isFinite(weeklyGoalHours) && weeklyGoalHours > 0 ? weeklyGoalHours : 10
  const rawGoalPercent = (last7Hours / safeGoal) * 100
  const goalPercentRounded = Math.round(rawGoalPercent)
  const goalBarPercent = Math.min(100, Math.max(0, rawGoalPercent))
  const goalMet = last7Hours >= safeGoal - 1e-9
  const hoursShort = Math.max(0, safeGoal - last7Hours)

  // Group by subject (case-insensitive key, preserve first display casing)
  const subjectStatsMap = new Map()
  for (const s of sessions) {
    const label = s.subject.trim()
    const key = label.toLowerCase()
    if (!subjectStatsMap.has(key)) {
      subjectStatsMap.set(key, {
        subject: label,
        confidenceSum: 0,
        count: 0,
        totalMinutesAllTime: 0,
        totalMinutesLast7: 0,
        latestDate: s.date,
      })
    }
    const entry = subjectStatsMap.get(key)
    entry.confidenceSum += Number(s.confidence || 0)
    entry.count += 1
    entry.totalMinutesAllTime += Number(s.minutes || 0)
    if (isWithinLast7Days(s.date, todayStr)) {
      entry.totalMinutesLast7 += Number(s.minutes || 0)
    }
    if (s.date > entry.latestDate) {
      entry.latestDate = s.date
    }
  }

  const subjectStats = Array.from(subjectStatsMap.values()).map((entry) => ({
    subject: entry.subject,
    avgConfidence: entry.count > 0 ? entry.confidenceSum / entry.count : 0,
    count: entry.count,
    totalMinutesAllTime: entry.totalMinutesAllTime,
    totalMinutesLast7: entry.totalMinutesLast7,
    latestDate: entry.latestDate,
    daysSinceLast: diffCalendarDays(entry.latestDate, todayStr),
  }))

  // Weakest subject: lowest average confidence; tie-break by fewer recent minutes, then name
  let weakestSubject = null
  if (subjectStats.length > 0) {
    weakestSubject = [...subjectStats].sort((a, b) => {
      if (Math.abs(a.avgConfidence - b.avgConfidence) > 1e-9) {
        return a.avgConfidence - b.avgConfidence
      }
      if (a.totalMinutesLast7 !== b.totalMinutesLast7) {
        return a.totalMinutesLast7 - b.totalMinutesLast7
      }
      return a.subject.localeCompare(b.subject)
    })[0]
  }

  // Date-based inactivity alerts (days since most recent session >= 3)
  const inactivityAlerts = subjectStats
    .filter((entry) => entry.daysSinceLast !== null && entry.daysSinceLast >= 3)
    .sort((a, b) => b.daysSinceLast - a.daysSinceLast)

  // Consecutive study streak ending today (or yesterday if nothing logged today yet)
  const studiedDates = new Set(sessions.map((s) => s.date))
  let streak = 0
  let cursor = studiedDates.has(todayStr) ? todayStr : shiftLocalDate(todayStr, -1)
  while (studiedDates.has(cursor)) {
    streak += 1
    cursor = shiftLocalDate(cursor, -1)
  }

  return {
    last7Minutes,
    last7Hours,
    safeGoal,
    goalPercentRounded,
    goalBarPercent,
    goalMet,
    hoursShort,
    subjectStats,
    weakestSubject,
    inactivityAlerts,
    streak,
  }
}

export function buildChartData(subjectStats, range = 'last7') {
  return [...subjectStats]
    .map((entry) => {
      const minutes = range === 'all' ? entry.totalMinutesAllTime : entry.totalMinutesLast7
      return {
        subject: entry.subject,
        minutes,
        hours: Number((minutes / 60).toFixed(2)),
        sessions: entry.count,
      }
    })
    .filter((entry) => (range === 'all' ? entry.minutes > 0 : true))
    .sort((a, b) => b.minutes - a.minutes)
}

export function formatShortSubjectLabel(name) {
  if (!name) return ''
  if (name === 'Computer Science') return 'CS'
  if (name === 'Social Studies') return 'Social'
  return name.length > 10 ? `${name.slice(0, 9)}…` : name
}
