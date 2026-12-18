import { useEffect, useState } from 'react'
import { Plus, Star } from 'lucide-react'
import { validateSessionInput } from '../data/sampleData'
import { getTodayString } from '../utils/dateUtils'

const OTHER_VALUE = '__other__'

function buildInitialState(initialSession, subjects, prefillMinutes, prefillSubject) {
  if (initialSession) {
    const inList = subjects.includes(initialSession.subject)
    return {
      date: initialSession.date,
      subjectChoice: inList ? initialSession.subject : OTHER_VALUE,
      customSubject: inList ? '' : initialSession.subject,
      topic: initialSession.topic ?? '',
      minutes: String(initialSession.minutes ?? ''),
      confidence: Number(initialSession.confidence) || 3,
    }
  }

  const defaultChoice =
    prefillSubject && subjects.includes(prefillSubject)
      ? prefillSubject
      : subjects.length > 0
        ? subjects[0]
        : OTHER_VALUE

  return {
    date: getTodayString(),
    subjectChoice: defaultChoice,
    customSubject: '',
    topic: '',
    minutes: prefillMinutes ? String(prefillMinutes) : '',
    confidence: 3,
  }
}

export default function SessionForm({
  mode = 'add',
  subjects = [],
  initialSession = null,
  prefillMinutes = null,
  prefillSubject = '',
  prefillToken = 0,
  onSubmit,
  onCancel,
  formRef,
  minutesInputRef,
}) {
  const [form, setForm] = useState(() =>
    buildInitialState(initialSession, subjects, prefillMinutes, prefillSubject)
  )
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (mode === 'edit' && initialSession) {
      setForm(buildInitialState(initialSession, subjects, null, ''))
      setErrors({})
    }
  }, [mode, initialSession, subjects])

  useEffect(() => {
    if (mode !== 'add') return
    setForm((prev) => {
      if (prev.subjectChoice === OTHER_VALUE && subjects.length === 0) return prev
      if (prev.subjectChoice !== OTHER_VALUE && !subjects.includes(prev.subjectChoice)) {
        return {
          ...prev,
          subjectChoice: subjects.length > 0 ? subjects[0] : OTHER_VALUE,
        }
      }
      return prev
    })
  }, [mode, subjects])

  useEffect(() => {
    if (mode === 'add' && prefillToken > 0) {
      setForm((prev) => ({
        ...prev,
        ...(prefillMinutes !== null ? { minutes: String(prefillMinutes) } : {}),
        ...(prefillSubject && subjects.includes(prefillSubject)
          ? { subjectChoice: prefillSubject, customSubject: '' }
          : {}),
      }))
      setErrors((prev) => {
        const next = { ...prev }
        delete next.minutes
        if (prefillSubject) delete next.subject
        return next
      })
    }
  }, [mode, prefillMinutes, prefillSubject, prefillToken, subjects])

  const isLocked = mode === 'add' && subjects.length === 0
  const isCustomSubject = !isLocked && form.subjectChoice === OTHER_VALUE
  const idPrefix = mode === 'edit' ? 'edit-session' : 'add-session'
  const todayStr = getTodayString()

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field] && !(field === 'subjectChoice' || field === 'customSubject')) {
        return prev
      }
      const next = { ...prev }
      delete next[field]
      if (field === 'subjectChoice' || field === 'customSubject') {
        delete next.subject
      }
      return next
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (isLocked) return
    const validation = validateSessionInput({
      date: form.date,
      subject: form.subjectChoice,
      customSubject: form.customSubject,
      isCustomSubject,
      minutes: form.minutes,
      confidence: form.confidence,
    })

    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    onSubmit({
      date: form.date.trim(),
      subject: validation.resolvedSubject,
      topic: form.topic.trim(),
      minutes: validation.parsedMinutes,
      confidence: validation.parsedConfidence,
    })

    setErrors({})
    if (mode === 'add') {
      const nextChoice = subjects.includes(validation.resolvedSubject)
        ? validation.resolvedSubject
        : subjects.length > 0
          ? subjects[0]
          : OTHER_VALUE
      setForm({
        date: getTodayString(),
        subjectChoice: nextChoice,
        customSubject: '',
        topic: '',
        minutes: '',
        confidence: 3,
      })
    }
  }

  const inputBase =
    'min-h-[42px] w-full min-w-0 rounded-xl border bg-slate-50 px-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2'
  const inputNormal = 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
  const inputError = 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-100'

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={
        mode === 'add'
          ? 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
          : 'space-y-3'
      }
    >
      {mode === 'add' && (
        <div className="mb-4">
          <h2 className="text-base font-medium text-slate-900">Log study session</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Record duration and confidence to update Dashboard diagnostics
          </p>
        </div>
      )}

      {isLocked && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-900"
        >
          Add at least one subject first to log a study session.
        </div>
      )}

      <fieldset disabled={isLocked} className={`space-y-1.5 ${isLocked ? 'opacity-60' : ''}`}>
        {/* Date & Minutes — reserved error slot prevents vertical layout shift */}
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${idPrefix}-date`}
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id={`${idPrefix}-date`}
              type="date"
              max={todayStr}
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={`${idPrefix}-date-error`}
              className={`${inputBase} tabular-nums ${errors.date ? inputError : inputNormal}`}
            />
            <div className="min-h-[20px] pt-1">
              {errors.date && (
                <p
                  id={`${idPrefix}-date-error`}
                  role="alert"
                  className="text-xs font-medium leading-tight text-rose-600"
                >
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-minutes`}
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Minutes studied
            </label>
            <input
              ref={minutesInputRef}
              id={`${idPrefix}-minutes`}
              type="text"
              inputMode="numeric"
              placeholder="45"
              value={form.minutes}
              onChange={(e) => updateField('minutes', e.target.value)}
              aria-invalid={Boolean(errors.minutes)}
              aria-describedby={`${idPrefix}-minutes-error`}
              className={`${inputBase} font-mono tabular-nums ${
                errors.minutes ? inputError : inputNormal
              }`}
            />
            <div className="min-h-[20px] pt-1">
              {errors.minutes && (
                <p
                  id={`${idPrefix}-minutes-error`}
                  role="alert"
                  className="text-xs font-medium leading-tight text-rose-600"
                >
                  {errors.minutes}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Subject Dropdown */}
        <div>
          <label
            htmlFor={`${idPrefix}-subject`}
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Subject
          </label>
          <select
            id={`${idPrefix}-subject`}
            value={form.subjectChoice}
            onChange={(e) => updateField('subjectChoice', e.target.value)}
            aria-invalid={Boolean(errors.subject && !isCustomSubject)}
            className={`${inputBase} ${
              errors.subject && !isCustomSubject ? inputError : inputNormal
            }`}
          >
            {subjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
            <option value={OTHER_VALUE}>Other / Custom</option>
          </select>

          {isCustomSubject && (
            <div className="mt-2.5">
              <label
                htmlFor={`${idPrefix}-custom-subject`}
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Custom subject name
              </label>
              <input
                id={`${idPrefix}-custom-subject`}
                type="text"
                placeholder="e.g., Physics"
                value={form.customSubject}
                onChange={(e) => updateField('customSubject', e.target.value)}
                aria-invalid={Boolean(errors.subject)}
                className={`${inputBase} ${errors.subject ? inputError : inputNormal}`}
              />
            </div>
          )}

          <div className="min-h-[20px] pt-1">
            {errors.subject && (
              <p role="alert" className="text-xs font-medium leading-tight text-rose-600">
                {errors.subject}
              </p>
            )}
          </div>
        </div>

        {/* Topic */}
        <div className="pb-2">
          <label
            htmlFor={`${idPrefix}-topic`}
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700"
          >
            <span>Topic</span>
            <span className="font-normal text-slate-400">Optional</span>
          </label>
          <input
            id={`${idPrefix}-topic`}
            type="text"
            placeholder="e.g., Thermodynamics"
            value={form.topic}
            onChange={(e) => updateField('topic', e.target.value)}
            className={`${inputBase} ${inputNormal}`}
          />
        </div>

        {/* Confidence 1-5 */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-700">
            Confidence (1–5)
          </span>
          <div
            role="radiogroup"
            aria-label="Confidence level"
            className="grid grid-cols-5 gap-2"
          >
            {[1, 2, 3, 4, 5].map((value) => {
              const selected = form.confidence === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateField('confidence', value)}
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
                  <span>{value}</span>
                </button>
              )
            })}
          </div>
          <div className="min-h-[18px] pt-1">
            {errors.confidence && (
              <p role="alert" className="text-xs font-medium leading-tight text-rose-600">
                {errors.confidence}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {mode === 'edit' && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="pressable min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isLocked}
            className="pressable inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:hover:bg-slate-300"
          >
            {mode === 'add' ? (
              <>
                <Plus className="h-4 w-4" strokeWidth={2} />
                Add session
              </>
            ) : (
              'Save changes'
            )}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
