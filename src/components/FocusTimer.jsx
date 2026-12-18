import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Pause, Play, RotateCcw } from 'lucide-react'
import FocusBuddy from './FocusBuddy'
import PomodoroLogModal from './PomodoroLogModal'

const PRESETS = [25, 45]

export default function FocusTimer({ subjects = [], onSavePomodoroSession }) {
  const [selectedMinutes, setSelectedMinutes] = useState(25)
  const [customMinutes, setCustomMinutes] = useState('25')
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60)
  const [selectedSubject, setSelectedSubject] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [mood, setMood] = useState('idle') // idle | running | angry | done
  const [angerCount, setAngerCount] = useState(0)
  const [shakeKey, setShakeKey] = useState(0)
  const [logModalOpen, setLogModalOpen] = useState(false)

  const angerTimeoutRef = useRef(null)

  useEffect(() => {
    if (!isRunning) return undefined
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          setMood('done')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    return () => {
      if (angerTimeoutRef.current) window.clearTimeout(angerTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (selectedSubject && !subjects.includes(selectedSubject)) {
      setSelectedSubject('')
    }
  }, [subjects, selectedSubject])

  const totalSeconds = Math.max(60, selectedMinutes * 60)
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds)
  const elapsedMinutes = Math.floor(elapsedSeconds / 60)
  const canLog = elapsedSeconds > 0
  const progressRatio = Math.min(1, Math.max(0, elapsedSeconds / totalSeconds))
  const displayMins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const displaySecs = String(remainingSeconds % 60).padStart(2, '0')

  function triggerAngry() {
    if (angerTimeoutRef.current) window.clearTimeout(angerTimeoutRef.current)
    setMood('angry')
    setAngerCount((prev) => prev + 1)
    setShakeKey((prev) => prev + 1)
  }

  function applyDuration(minutes) {
    const safe = Math.max(1, Math.min(240, Math.round(minutes)))
    const wasMidSprint = isRunning || (elapsedSeconds > 0 && remainingSeconds > 0)
    setIsRunning(false)
    setSelectedMinutes(safe)
    setCustomMinutes(String(safe))
    setRemainingSeconds(safe * 60)
    if (wasMidSprint) {
      triggerAngry()
    } else {
      setMood('idle')
      setAngerCount(0)
    }
  }

  function handleCustomSubmit(e) {
    e.preventDefault()
    const parsed = Number(customMinutes)
    if (Number.isInteger(parsed) && parsed > 0) {
      applyDuration(parsed)
    }
  }

  function handleStartOrPause() {
    if (isRunning) {
      setIsRunning(false)
      if (remainingSeconds > 0) {
        triggerAngry()
      }
      return
    }

    if (angerTimeoutRef.current) window.clearTimeout(angerTimeoutRef.current)
    if (remainingSeconds === 0) {
      setRemainingSeconds(totalSeconds)
    }
    setIsRunning(true)
    setMood('running')
  }

  function handleReset() {
    const stoppingEarly = isRunning || (elapsedSeconds > 0 && remainingSeconds > 0)
    setIsRunning(false)
    setRemainingSeconds(totalSeconds)
    if (stoppingEarly) {
      triggerAngry()
    } else {
      setMood('idle')
      setAngerCount(0)
    }
  }

  function handleOpenLogModal() {
    if (!canLog) return
    const stoppingEarly = isRunning && remainingSeconds > 0
    setIsRunning(false)
    if (stoppingEarly) {
      triggerAngry()
    }
    setLogModalOpen(true)
  }

  function handleSaveFromModal(sessionData) {
    onSavePomodoroSession(sessionData)
    setLogModalOpen(false)
    setRemainingSeconds(totalSeconds)
    setMood('idle')
    setAngerCount(0)
  }

  return (
    <section
      aria-label="Pomodoro focus timer"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-medium text-slate-900">Pomodoro</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Finish the sprint to keep the buddy happy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => applyDuration(mins)}
              className={`pressable min-h-[44px] rounded-xl border px-3 text-xs font-medium tabular-nums ${
                selectedMinutes === mins
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {mins} min
            </button>
          ))}
          <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5">
            <label htmlFor="custom-timer-mins" className="sr-only">
              Custom timer minutes
            </label>
            <input
              id="custom-timer-mins"
              type="number"
              min="1"
              max="240"
              step="1"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="min-h-[44px] w-16 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-center font-mono text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="pressable min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Set
            </button>
          </form>
        </div>
      </div>

      {/* Optional subject selector */}
      <div className="mt-4">
        <label
          htmlFor="pomodoro-subject"
          className="mb-1.5 block text-xs font-medium text-slate-600"
        >
          Subject (optional)
        </label>
        <select
          id="pomodoro-subject"
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">No subject selected</option>
          {subjects.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>
      </div>

      {/* Animated buddy + countdown */}
      <div className="mt-6 flex flex-col items-center">
        <FocusBuddy mood={mood} angerCount={angerCount} shakeKey={shakeKey} />

        <div className="mt-3 font-mono text-5xl font-medium tracking-tight text-slate-900 tabular-nums sm:text-6xl">
          {displayMins}:{displaySecs}
        </div>

        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
          {remainingSeconds === 0
            ? 'Sprint complete'
            : `${elapsedMinutes}m elapsed · ${selectedMinutes}m target`}
        </p>

        {/* Progress track */}
        <div className="mt-4 h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full origin-left rounded-full transition-[transform,background-color] duration-300 ease-out ${
              mood === 'angry'
                ? 'bg-rose-500'
                : mood === 'done'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-600'
            }`}
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleStartOrPause}
            className={`pressable inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              isRunning
                ? 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500'
                : 'bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-500'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" strokeWidth={1.75} />
                Stop
              </>
            ) : (
              <>
                <Play className="h-4 w-4" strokeWidth={1.75} />
                {elapsedSeconds > 0 && remainingSeconds > 0 ? 'Resume' : 'Start'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="pressable inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Reset
          </button>

          <button
            type="button"
            onClick={handleOpenLogModal}
            disabled={!canLog}
            className="pressable inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <ArrowDownToLine className="h-4 w-4" strokeWidth={1.75} />
            Log this session
          </button>
        </div>

        {!canLog && (
          <p className="mt-2.5 text-center text-xs text-slate-400">
            Start the timer to record minutes before logging.
          </p>
        )}
      </div>

      <PomodoroLogModal
        open={logModalOpen}
        minutes={Math.max(1, Math.round(elapsedSeconds / 60))}
        initialSubject={selectedSubject}
        subjects={subjects}
        onSave={handleSaveFromModal}
        onClose={() => setLogModalOpen(false)}
      />
    </section>
  )
}
