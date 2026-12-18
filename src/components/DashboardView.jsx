import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Flame, LayoutDashboard, RotateCcw, Sparkles, Target } from 'lucide-react'
import { formatDuration } from '../utils/dateUtils'
import ExamCountdown from './ExamCountdown'
import KpiCards from './KpiCards'
import SmartAlerts from './SmartAlerts'
import SubjectChart from './SubjectChart'

function buildStudyCoachTip(metrics) {
  const { weakestSubject, inactivityAlerts, goalMet, hoursShort } = metrics
  const mostNeglected = inactivityAlerts[0] ?? null

  if (mostNeglected && weakestSubject && mostNeglected.subject === weakestSubject.subject) {
    return `Next best session: ${weakestSubject.subject} (${mostNeglected.daysSinceLast}d gap, ${weakestSubject.avgConfidence.toFixed(1)}/5 confidence). Do 45m active recall today.`
  }
  if (mostNeglected) {
    const gap = `it has been ${mostNeglected.daysSinceLast} days`
    const weakNote = weakestSubject
      ? ` Then revisit ${weakestSubject.subject} (${weakestSubject.avgConfidence.toFixed(1)}/5).`
      : ''
    return `Next best session: ${mostNeglected.subject} (${gap}).${weakNote}`
  }
  if (weakestSubject && weakestSubject.avgConfidence <= 3.5) {
    const pace = !goalMet ? ` A 45m block trims your ${hoursShort.toFixed(1)}h gap.` : ''
    return `Next best session: ${weakestSubject.subject} (${weakestSubject.avgConfidence.toFixed(1)}/5 confidence).${pace}`
  }
  if (!goalMet) {
    const dailyMins = Math.ceil((hoursShort * 60) / 7)
    return `All subjects are fresh. Log ~${formatDuration(dailyMins)} today to stay on pace for your weekly target.`
  }
  return 'Strong momentum: all subjects revised recently and weekly target reached.'
}

export default function DashboardView({
  metrics,
  sessionsCount,
  subjects,
  weeklyGoalHours,
  onUpdateGoal,
  exam,
  onSaveExam,
  onGoToLog,
  onLoadSampleData,
}) {
  const [goalDraft, setGoalDraft] = useState(String(weeklyGoalHours))
  const [goalError, setGoalError] = useState('')

  useEffect(() => {
    setGoalDraft(String(weeklyGoalHours))
  }, [weeklyGoalHours])

  const coachTip = useMemo(() => buildStudyCoachTip(metrics), [metrics])

  if (sessionsCount === 0) {
    return (
      <section
        aria-label="Dashboard empty state"
        className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <LayoutDashboard className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <h2 className="mt-4 text-base font-medium text-slate-900">
          No dashboard data yet
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500">
          Add a subject and log your first study session, or load the sample dataset to preview alerts and charts.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {onGoToLog && (
            <button
              type="button"
              onClick={onGoToLog}
              className="pressable inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Go to Subjects &amp; Log
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
          {onLoadSampleData && (
            <button
              type="button"
              onClick={onLoadSampleData}
              className="pressable inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              Load Sample Data
            </button>
          )}
        </div>
      </section>
    )
  }

  function handleGoalChange(e) {
    const val = e.target.value
    setGoalDraft(val)

    const trimmed = val.trim()
    if (!trimmed) {
      setGoalError('Enter a value > 0')
      return
    }
    const parsed = Number(trimmed)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setGoalError('Goal must be > 0')
      return
    }
    setGoalError('')
    onUpdateGoal(parsed)
  }

  function handleGoalBlur() {
    const parsed = Number(goalDraft.trim())
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setGoalDraft(String(weeklyGoalHours))
      setGoalError('')
    }
  }

  return (
    <div className="space-y-3.5">
      {/* Compact Dashboard bar: Streak + Weekly Goal + Exam Countdown */}
      <section
        aria-label="Weekly goal and streak controls"
        className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <h2 className="text-base font-medium text-slate-900">Dashboard</h2>
          <p className="text-xs text-slate-500">
            Diagnostics, alerts, weekly target, and study streak
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700"
            title="Consecutive days studied ending today or yesterday"
          >
            <Flame className="h-4 w-4 text-amber-600" strokeWidth={1.75} />
            <span className="tabular-nums">{metrics.streak}-day streak</span>
          </div>

          <div className="flex flex-col items-end">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 ${
                goalError
                  ? 'border-rose-300 bg-rose-50/40'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <Target className="h-4 w-4 shrink-0 text-slate-500" strokeWidth={1.5} />
              <label
                htmlFor="dashboard-weekly-goal"
                className="whitespace-nowrap text-xs font-medium text-slate-600"
              >
                Weekly goal
              </label>
              <input
                id="dashboard-weekly-goal"
                type="number"
                min="0.5"
                step="0.5"
                value={goalDraft}
                onChange={handleGoalChange}
                onBlur={handleGoalBlur}
                aria-invalid={Boolean(goalError)}
                className="min-h-[38px] w-16 bg-transparent text-right font-mono text-sm font-medium text-slate-900 tabular-nums focus:outline-none"
              />
              <span className="text-xs text-slate-500">hrs</span>
            </div>
            {goalError && (
              <span role="alert" className="mt-0.5 text-[11px] font-medium text-rose-600">
                {goalError}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Bonus: Study Coach deterministic tip + Exam Countdown */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-2.5">
          <Sparkles className="h-4 w-4 shrink-0 text-indigo-600" strokeWidth={1.75} />
          <p className="text-xs leading-snug text-indigo-950 sm:text-[13px]">
            <span className="font-semibold">Study Coach:</span> {coachTip}
          </p>
        </div>
        <ExamCountdown exam={exam} subjects={subjects} onSaveExam={onSaveExam} />
      </div>

      {/* Balanced Smart Alerts */}
      <SmartAlerts
        inactivityAlerts={metrics.inactivityAlerts}
        goalMet={metrics.goalMet}
        hoursShort={metrics.hoursShort}
        last7Hours={metrics.last7Hours}
        safeGoal={metrics.safeGoal}
        hasSessions={sessionsCount > 0}
      />

      {/* KPI Cards */}
      <KpiCards
        last7Hours={metrics.last7Hours}
        last7Minutes={metrics.last7Minutes}
        weakestSubject={metrics.weakestSubject}
        safeGoal={metrics.safeGoal}
        goalPercentRounded={metrics.goalPercentRounded}
        goalBarPercent={metrics.goalBarPercent}
        goalMet={metrics.goalMet}
      />

      {/* Main Chart */}
      <SubjectChart subjectStats={metrics.subjectStats} />
    </div>
  )
}
