import { AlertTriangle, CheckCircle2, Clock, Target } from 'lucide-react'
import { formatDuration } from '../utils/dateUtils'

export default function SmartAlerts({
  inactivityAlerts,
  goalMet,
  hoursShort,
  last7Hours,
  safeGoal,
  hasSessions,
}) {
  const remainingMinutes = Math.round(hoursShort * 60)
  const dailyPaceMinutes = Math.ceil(remainingMinutes / 7)

  return (
    <section aria-label="Smart alerts" className="grid grid-cols-1 items-stretch gap-2.5">
      {/* Left column: Inactivity Alerts */}
      <div className="flex flex-col gap-2">
        {!hasSessions ? (
          <div className="flex h-full items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" strokeWidth={1.75} />
            <p className="text-sm text-slate-600">
              Log your first study session to enable inactivity alerts.
            </p>
          </div>
        ) : inactivityAlerts.length > 0 ? (
          inactivityAlerts.map((alert) => (
            <div
              key={alert.subject}
              role="status"
              className="flex flex-1 items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 shadow-sm"
            >
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-amber-700"
                strokeWidth={1.75}
              />
              <p className="text-sm leading-snug text-amber-950">
                You haven’t studied <span className="font-semibold">{alert.subject}</span> for{' '}
                <span className="font-semibold tabular-nums">{alert.daysSinceLast}</span>{' '}
                {alert.daysSinceLast === 1 ? 'day' : 'days'}. Time to revise it!
              </p>
            </div>
          ))
        ) : (
          <div
            role="status"
            className="flex h-full items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 shadow-sm"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-700"
              strokeWidth={1.75}
            />
            <p className="text-sm leading-snug text-emerald-950">
              Great consistency! You've revised every subject recently.
            </p>
          </div>
        )}
      </div>

      {/* Right column: Balanced Weekly Goal Alert with actionable daily pace */}
      <div
        role="status"
        className={`flex h-full flex-col justify-between gap-2 rounded-2xl border px-4 py-3 shadow-sm ${
          goalMet
            ? 'border-emerald-200 bg-emerald-50/80'
            : 'border-rose-200 bg-rose-50/70'
        }`}
      >
        <div className="flex items-start gap-3">
          <Target
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              goalMet ? 'text-emerald-700' : 'text-rose-700'
            }`}
            strokeWidth={1.75}
          />
          <p
            className={`text-sm leading-snug ${
              goalMet ? 'text-emerald-950' : 'text-rose-950'
            }`}
          >
            {goalMet ? (
              <>
                Goal reached! You studied{' '}
                <span className="font-semibold tabular-nums">{last7Hours.toFixed(1)}</span>{' '}
                hours this week.
              </>
            ) : (
              <>
                You’re{' '}
                <span className="font-semibold tabular-nums">{hoursShort.toFixed(1)}</span>{' '}
                hours short of this week’s target.
              </>
            )}
          </p>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs ${
            goalMet
              ? 'border-emerald-200/70 text-emerald-900/80'
              : 'border-rose-200/70 text-rose-900/80'
          }`}
        >
          {goalMet ? (
            <span>Keep a light daily review to maintain your streak.</span>
          ) : (
            <span>
              Daily pace:{' '}
              <span className="font-mono font-medium tabular-nums">
                ~{formatDuration(dailyPaceMinutes)} / day
              </span>{' '}
              over the next 7 days
            </span>
          )}
          <span className="font-mono font-medium tabular-nums">
            {last7Hours.toFixed(1)} / {safeGoal} hrs
          </span>
        </div>
      </div>
    </section>
  )
}
