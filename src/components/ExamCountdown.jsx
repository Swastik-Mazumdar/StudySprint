import { useState } from 'react'
import { CalendarClock, Check, Pencil, X } from 'lucide-react'
import { diffCalendarDays, getTodayString, isValidLocalDate } from '../utils/dateUtils'

export default function ExamCountdown({ exam, subjects = [], onSaveExam }) {
  const [editing, setEditing] = useState(false)
  const [subject, setSubject] = useState(exam?.subject ?? '')
  const [date, setDate] = useState(exam?.date ?? '')
  const [error, setError] = useState('')

  const daysLeft = exam?.date ? diffCalendarDays(getTodayString(), exam.date) : null

  function openEditor() {
    setSubject(exam?.subject ?? subjects[0] ?? '')
    setDate(exam?.date ?? '')
    setError('')
    setEditing(true)
  }

  function handleSave(e) {
    e.preventDefault()
    const trimmedSubj = subject.trim()
    const trimmedDate = date.trim()
    if (!trimmedSubj) {
      setError('Enter an exam subject')
      return
    }
    if (!trimmedDate || !isValidLocalDate(trimmedDate)) {
      setError('Enter a valid exam date')
      return
    }
    onSaveExam({ subject: trimmedSubj, date: trimmedDate })
    setEditing(false)
    setError('')
  }

  function handleClear() {
    onSaveExam(null)
    setEditing(false)
    setError('')
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-2 rounded-2xl border border-indigo-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Exam subject (e.g., Science)"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value)
              if (error) setError('')
            }}
            aria-label="Exam subject"
            className="min-h-[40px] min-w-[140px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="date"
            value={date}
            min={getTodayString()}
            onChange={(e) => {
              setDate(e.target.value)
              if (error) setError('')
            }}
            aria-label="Exam date"
            className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {error && (
            <span role="alert" className="w-full text-[11px] font-medium text-rose-600 sm:w-auto">
              {error}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {exam && (
            <button
              type="button"
              onClick={handleClear}
              className="pressable inline-flex min-h-[40px] items-center rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Cancel exam edit"
            className="pressable inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="submit"
            aria-label="Save exam countdown"
            className="pressable inline-flex h-[40px] items-center gap-1 rounded-xl bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
            Save
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
      <div className="flex min-w-0 items-center gap-2.5">
        <CalendarClock className="h-4 w-4 shrink-0 text-indigo-600" strokeWidth={1.75} />
        {exam && daysLeft !== null ? (
          <p className="truncate text-xs text-slate-700 sm:text-sm">
            <span className="font-medium text-slate-900">{exam.subject}</span> exam ·{' '}
            <span className="font-mono font-medium text-indigo-700 tabular-nums">
              {daysLeft > 0
                ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`
                : daysLeft === 0
                  ? 'Today'
                  : `${Math.abs(daysLeft)}d ago`}
            </span>
            <span className="ml-1.5 hidden text-xs text-slate-400 tabular-nums sm:inline">
              ({exam.date})
            </span>
          </p>
        ) : (
          <p className="truncate text-xs text-slate-500">
            No exam countdown set yet
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={openEditor}
        className="pressable inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
      >
        <Pencil className="h-3 w-3" strokeWidth={1.75} />
        <span>{exam ? 'Edit' : 'Set exam'}</span>
      </button>
    </div>
  )
}
