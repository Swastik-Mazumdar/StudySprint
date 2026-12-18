import { createSampleSessions } from '../data/sampleData'

export const SESSIONS_STORAGE_KEY = 'studysprint_sessions'
export const SUBJECTS_STORAGE_KEY = 'studysprint_subjects'
export const GOAL_STORAGE_KEY = 'studysprint_goal'
export const INIT_STORAGE_KEY = 'studysprint_initialized'
export const EXAM_STORAGE_KEY = 'studysprint_exam'
export const DEFAULT_WEEKLY_GOAL_HOURS = 10

export function createSampleSubjects() {
  return ['Maths', 'Science', 'English', 'Social Studies', 'Computer Science']
}

/**
 * Ensures first-ever browser load (including Incognito) auto-seeds realistic
 * sample subjects, 6 sample sessions, and the 10-hour weekly goal.
 * Once `studysprint_initialized` is set, clearing all data stays empty on reload.
 */
function ensureInitialized() {
  try {
    const initialized = window.localStorage.getItem(INIT_STORAGE_KEY)
    if (initialized === 'true') return

    // Respect pre-existing sessions/subjects if present from older versions
    const existingSessions = window.localStorage.getItem(SESSIONS_STORAGE_KEY)
    const existingSubjects = window.localStorage.getItem(SUBJECTS_STORAGE_KEY)
    if (existingSessions === null && existingSubjects === null) {
      const sampleSubjects = createSampleSubjects()
      const sampleSessions = createSampleSessions()
      window.localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(sampleSubjects))
      window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sampleSessions))
      window.localStorage.setItem(GOAL_STORAGE_KEY, String(DEFAULT_WEEKLY_GOAL_HOURS))
    }
    window.localStorage.setItem(INIT_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage write failures (private mode / quota)
  }
}

export function loadInitialSubjects() {
  ensureInitialized()
  try {
    const raw = window.localStorage.getItem(SUBJECTS_STORAGE_KEY)
    if (raw === null) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim())
  } catch {
    return []
  }
}

export function saveSubjects(subjects) {
  try {
    window.localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects))
    window.localStorage.setItem(INIT_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage write failures
  }
}

export function loadInitialSessions() {
  ensureInitialized()
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY)
    if (raw === null) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveSessions(sessions) {
  try {
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions))
    window.localStorage.setItem(INIT_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage quota or private-mode write failures
  }
}

export function loadInitialGoal() {
  ensureInitialized()
  try {
    const raw = window.localStorage.getItem(GOAL_STORAGE_KEY)
    if (raw === null) return DEFAULT_WEEKLY_GOAL_HOURS
    const parsed = Number(raw)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
    return DEFAULT_WEEKLY_GOAL_HOURS
  } catch {
    return DEFAULT_WEEKLY_GOAL_HOURS
  }
}

export function saveGoal(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return
  try {
    window.localStorage.setItem(GOAL_STORAGE_KEY, String(hours))
  } catch {
    // Ignore storage write failures
  }
}

export function loadInitialExam() {
  try {
    const raw = window.localStorage.getItem(EXAM_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed.subject === 'string' &&
      typeof parsed.date === 'string'
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function saveExam(exam) {
  try {
    if (!exam) {
      window.localStorage.removeItem(EXAM_STORAGE_KEY)
    } else {
      window.localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(exam))
    }
  } catch {
    // Ignore storage write failures
  }
}

export { createSampleSessions }
