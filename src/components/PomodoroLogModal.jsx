import { useEffect, useState } from 'react'
import { Star, X } from 'lucide-react'
import { getTodayString } from '../utils/dateUtils'

export default function PomodoroLogModal({
  open,
  minutes,
  initialSubject,
  subjects = [],
  onSave,
  onClose,
}) {
  const [subject, setSubject] = useState(initialSubject || subjects[0] || '')
  const [customSubject, setCustomSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [confidence, setConfidence] = useState(3)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setSubject(initialSubject || subjects[0] || '__custom__')
    setCustomSubject('')
    setTopic('')
    setConfidence(3)
    setError('')
  }, [open, initialSubject, subjects])

  useEffect(() => {
    if (!open) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const useCustom = subject === '__custom__' || subjects.length === 0

  function handleSubmit(e) {
    e.preventDefault()
    const resolvedSubject = useCustom ? customSubject.trim() : subject.trim()
    if (!resolvedSubject) {
      setError('Select or enter a subject before saving')
      return
    }
    onSave({
      date: getTodayString(),
      subject: resolvedSubject,
      topic: topic.trim(),
      minutes: Math.max(1, Math.round(minutes)),
      confidence,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pomodoro-log-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-surface w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="pomodoro-log-title"
              className="text-base font-medium text-slate-900"
            >
              Log Pomodoro sprint
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {minutes} {minutes === 1 ? 'minute' : 'minutes'} studied · Today ({getTodayString()})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="pomodoro-modal-subject"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Subject
            </label>
            {subjects.length > 0 && (
              <select
                id="pomodoro-modal-subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value)
                  if (error) setError('')
                }}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
                <option value="__custom__">Other / Custom</option>
              </select>
            )}
            {useCustom && (
              <input
                type="text"
                placeholder="Enter subject name"
                value={customSubject}
                onChange={(e) => {
                  setCustomSubject(e.target.value)
                  if (error) setError('')
                }}
                className={`min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
                  subjects.length > 0 ? 'mt-2' : ''
                }`}
              />
            )}
            <div className="min-h-[18px] pt-1">
              {error && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="pomodoro-modal-topic"
              className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700"
            >
              <span>Topic</span>
              <span className="font-normal text-slate-400">Optional</span>
            </label>
            <input
              id="pomodoro-modal-topic"
              type="text"
              placeholder="e.g., Practice problems"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              How confident do you feel? (1–5)
            </span>
            <div
              role="radiogroup"
              aria-label="Confidence rating"
              className="grid grid-cols-5 gap-2"
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const selected = confidence === value
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setConfidence(value)}
                    className={`pressable flex min-h-[44px] items-center justify-center gap-1 rounded-xl border text-sm font-medium tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      selected
                        ? value <= 2
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : value === 3
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${selected ? 'fill-current' : 'text-slate-400'}`}
                      strokeWidth={1.75}
                    />
                    {value}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="pressable min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pressable min-h-[44px] flex-1 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Save session
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
