import { useMemo, useRef, useState } from 'react'
import { AlertCircle, Pencil, Search, Star, Trash2, X } from 'lucide-react'
import { getUniqueSubjects, sortSessionsNewestFirst } from '../utils/analytics'
import { formatDisplayDate, formatDuration } from '../utils/dateUtils'

function getConfidenceTone(score) {
  if (score <= 2) return 'border-amber-200 bg-amber-50 text-amber-800'
  if (score === 3) return 'border-slate-200 bg-slate-100 text-slate-700'
  return 'border-emerald-200 bg-emerald-50 text-emerald-800'
}

export default function SessionHistory({ sessions, onEdit, onDelete }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('ALL')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const searchInputRef = useRef(null)

  const subjects = useMemo(() => getUniqueSubjects(sessions), [sessions])

  const sortedSessions = useMemo(
    () => sortSessionsNewestFirst(sessions),
    [sessions]
  )

  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate)

  const filteredSessions = useMemo(() => {
    if (invalidDateRange) return []
    const query = searchQuery.trim().toLowerCase()
    return sortedSessions.filter((session) => {
      if (query) {
        const subjectMatch = session.subject.toLowerCase().includes(query)
        const topicMatch = (session.topic ?? '').toLowerCase().includes(query)
        if (!subjectMatch && !topicMatch) return false
      }
      if (
        subjectFilter !== 'ALL' &&
        session.subject.trim().toLowerCase() !== subjectFilter.toLowerCase()
      ) {
        return false
      }
      if (fromDate && session.date < fromDate) return false
      if (toDate && session.date > toDate) return false
      return true
    })
  }, [sortedSessions, searchQuery, subjectFilter, fromDate, toDate, invalidDateRange])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    subjectFilter !== 'ALL' ||
    Boolean(fromDate) ||
    Boolean(toDate)

  function clearFilters() {
    setSearchQuery('')
    setSubjectFilter('ALL')
    setFromDate('')
    setToDate('')
  }

  function handleClearSearch() {
    setSearchQuery('')
    searchInputRef.current?.focus()
  }

  return (
    <section
      aria-label="Saved study history"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-medium text-slate-900">Saved history</h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Showing {filteredSessions.length} of {sessions.length}{' '}
            {sessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="pressable inline-flex min-h-[40px] self-start items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:self-auto"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            Clear filters
          </button>
        )}
      </div>

      {/* Filters bar — custom React clear button avoids flaky WebKit search clear bug */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <label htmlFor="history-search" className="sr-only">
            Search sessions
          </label>
          <input
            ref={searchInputRef}
            id="history-search"
            type="text"
            placeholder="Search subject or topic"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="pressable absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div>
          <label htmlFor="history-subject-filter" className="sr-only">
            Filter by subject
          </label>
          <select
            id="history-subject-filter"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="ALL">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="history-from-date"
            className="w-9 shrink-0 text-xs font-medium text-slate-500"
          >
            From
          </label>
          <input
            id="history-from-date"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-invalid={invalidDateRange}
            className={`min-h-[44px] w-full min-w-0 rounded-xl border bg-slate-50 px-3 text-sm text-slate-900 tabular-nums focus:bg-white focus:outline-none focus:ring-2 ${
              invalidDateRange
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="history-to-date"
            className="w-9 shrink-0 text-xs font-medium text-slate-500"
          >
            To
          </label>
          <input
            id="history-to-date"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-invalid={invalidDateRange}
            className={`min-h-[44px] w-full min-w-0 rounded-xl border bg-slate-50 px-3 text-sm text-slate-900 tabular-nums focus:bg-white focus:outline-none focus:ring-2 ${
              invalidDateRange
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
        </div>
      </div>

      {/* Inline date range error */}
      <div className="min-h-[22px] pt-1.5">
        {invalidDateRange && (
          <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            Start date cannot be after end date. Adjust the range or clear filters.
          </p>
        )}
      </div>

      {/* Session list */}
      <div className="mt-2 space-y-2.5">
        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">No sessions saved yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the Log tab to record your first study session.
            </p>
          </div>
        ) : invalidDateRange ? null : filteredSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">No matching sessions</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search or clearing the active filters.
            </p>
          </div>
        ) : (
          filteredSessions.map((session) => (
            <article
              key={session.id}
              className="hover-lift flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-800">
                    {session.subject}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {formatDisplayDate(session.date)} · {session.date}
                  </span>
                </div>
                <p className="truncate text-sm font-medium text-slate-900">
                  {session.topic ? session.topic : 'General revision'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {formatDuration(session.minutes)}
                  </span>
                  <span
                    aria-label={`Confidence ${session.confidence} out of 5`}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium tabular-nums ${getConfidenceTone(
                      session.confidence
                    )}`}
                  >
                    <Star className="h-3 w-3 fill-current" strokeWidth={1.75} />
                    {session.confidence}/5
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(session)}
                    aria-label={`Edit ${session.subject} session on ${session.date}`}
                    className="pressable inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(session)}
                    aria-label={`Delete ${session.subject} session on ${session.date}`}
                    className="pressable inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
