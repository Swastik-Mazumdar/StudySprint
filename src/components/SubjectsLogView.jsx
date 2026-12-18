import { useState } from 'react'
import { Plus, RotateCcw, X } from 'lucide-react'
import SessionForm from './SessionForm'

export default function SubjectsLogView({
  subjects,
  onAddSubject,
  onRemoveSubject,
  onLoadSampleData,
  prefill,
  onAddSession,
  formRef,
  minutesInputRef,
}) {
  const [newSubject, setNewSubject] = useState('')
  const [subjectError, setSubjectError] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = newSubject.trim()
    if (!trimmed) {
      setSubjectError('Enter a subject name')
      return
    }
    const exists = subjects.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    )
    if (exists) {
      setSubjectError('Subject already added')
      return
    }
    setSubjectError('')
    onAddSubject(trimmed)
    setNewSubject('')
  }

  return (
    <div className="space-y-4">
      {/* Top: Total subjects manager */}
      <section
        aria-label="Manage subjects"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-medium text-slate-900">Your subjects</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Add the subjects you are studying to populate forms and Pomodoro
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 tabular-nums">
            {subjects.length} total
          </span>
        </div>

        <form onSubmit={handleAdd} noValidate className="mt-4">
          <label htmlFor="new-subject-input" className="sr-only">
            New subject name
          </label>
          <div className="flex items-center gap-2">
            <input
              id="new-subject-input"
              type="text"
              placeholder="e.g., Physics"
              value={newSubject}
              onChange={(e) => {
                setNewSubject(e.target.value)
                if (subjectError) setSubjectError('')
              }}
              aria-invalid={Boolean(subjectError)}
              className={`min-h-[42px] min-w-0 flex-1 rounded-xl border bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                subjectError
                  ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-100'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            <button
              type="submit"
              className="pressable inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add
            </button>
          </div>
          <div className="min-h-[20px] pt-1">
            {subjectError && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {subjectError}
              </p>
            )}
          </div>
        </form>

        <div className="mt-2">
          {subjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
              <p className="text-sm font-medium text-slate-700">No subjects yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Add at least one subject above to unlock session logging, or load sample data.
              </p>
              {onLoadSampleData && (
                <button
                  type="button"
                  onClick={onLoadSampleData}
                  className="pressable mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                  Load Sample Data
                </button>
              )}
            </div>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {subjects.map((subject) => (
                <li
                  key={subject}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-1.5 text-sm font-medium text-slate-800"
                >
                  <span>{subject}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSubject(subject)}
                    aria-label={`Remove ${subject}`}
                    className="pressable inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Bottom: Log study session form */}
      <div>
        <SessionForm
          mode="add"
          subjects={subjects}
          prefillMinutes={prefill.minutes}
          prefillSubject={prefill.subject}
          prefillToken={prefill.token}
          onSubmit={onAddSession}
          formRef={formRef}
          minutesInputRef={minutesInputRef}
        />
      </div>
    </div>
  )
}
