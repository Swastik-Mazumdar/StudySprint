import { getDaysAgoString, getTodayString, isValidLocalDate } from '../utils/dateUtils'

export const DEFAULT_SUBJECTS = [
  'Maths',
  'Science',
  'English',
  'Social Studies',
  'Computer Science',
]

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `ss-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function createSampleSessions() {
  const now = Date.now()
  return [
    {
      id: generateId(),
      date: getDaysAgoString(4),
      subject: 'Science',
      topic: 'Chemical Reactions',
      minutes: 45,
      confidence: 2,
      createdAt: now - 4 * 86400000,
    },
    {
      id: generateId(),
      date: getDaysAgoString(0),
      subject: 'Maths',
      topic: 'Algebra',
      minutes: 60,
      confidence: 3,
      createdAt: now - 1000,
    },
    {
      id: generateId(),
      date: getDaysAgoString(1),
      subject: 'English',
      topic: 'Essay Writing',
      minutes: 40,
      confidence: 4,
      createdAt: now - 1 * 86400000,
    },
    {
      id: generateId(),
      date: getDaysAgoString(2),
      subject: 'Computer Science',
      topic: 'Loops & Arrays',
      minutes: 75,
      confidence: 5,
      createdAt: now - 2 * 86400000,
    },
    {
      id: generateId(),
      date: getDaysAgoString(3),
      subject: 'Social Studies',
      topic: 'Modern History',
      minutes: 50,
      confidence: 3,
      createdAt: now - 3 * 86400000,
    },
    {
      id: generateId(),
      date: getDaysAgoString(5),
      subject: 'Maths',
      topic: 'Linear Equations',
      minutes: 30,
      confidence: 4,
      createdAt: now - 5 * 86400000,
    },
  ]
}

export function validateSessionInput({ date, subject, customSubject, isCustomSubject, minutes, confidence }) {
  const errors = {}

  const trimmedDate = typeof date === 'string' ? date.trim() : ''
  if (!trimmedDate) {
    errors.date = 'Date is required'
  } else if (!isValidLocalDate(trimmedDate)) {
    errors.date = 'Enter a valid calendar date (YYYY-MM-DD)'
  } else if (trimmedDate > getTodayString()) {
    errors.date = 'Future dates are not allowed'
  }

  const resolvedSubject = isCustomSubject
    ? (typeof customSubject === 'string' ? customSubject.trim() : '')
    : (typeof subject === 'string' ? subject.trim() : '')

  if (!resolvedSubject) {
    errors.subject = isCustomSubject ? 'Enter a custom subject name' : 'Select a subject'
  }

  const rawMinutes = String(minutes ?? '').trim()
  if (!rawMinutes) {
    errors.minutes = 'Minutes are required'
  } else if (!/^\d+$/.test(rawMinutes)) {
    errors.minutes = 'Enter a whole number greater than 0'
  } else {
    const parsedMinutes = Number(rawMinutes)
    if (!Number.isInteger(parsedMinutes) || parsedMinutes <= 0) {
      errors.minutes = 'Minutes must be a whole number greater than 0'
    }
  }

  const parsedConfidence = Number(confidence)
  if (!Number.isInteger(parsedConfidence) || parsedConfidence < 1 || parsedConfidence > 5) {
    errors.confidence = 'Choose a confidence rating between 1 and 5'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    resolvedSubject,
    parsedMinutes: Number(rawMinutes),
    parsedConfidence,
  }
}
