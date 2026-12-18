export default function KpiCards({
  last7Hours,
  last7Minutes,
  weakestSubject,
  safeGoal,
  goalPercentRounded,
  goalBarPercent,
  goalMet,
}) {
  return (
    <section aria-label="Study summary" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      {/* KPI 1: Last 7 Days Total */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <span className="text-xs font-medium text-slate-500">Last 7 days</span>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-medium tracking-tight text-slate-900 tabular-nums sm:text-2xl">
            {last7Hours.toFixed(1)} hrs
          </span>
        </div>
        <span className="mt-1 text-[11px] text-slate-500 tabular-nums">
          {last7Minutes} min logged
        </span>
      </div>

      {/* KPI 2: Weakest Subject */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <span className="text-xs font-medium text-slate-500">Weakest subject</span>
        {weakestSubject ? (
          <>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="text-lg font-medium tracking-tight text-slate-900">
                {weakestSubject.subject}
              </span>
              <span
                className={`font-mono text-xs font-medium tabular-nums ${
                  weakestSubject.avgConfidence <= 2.5
                    ? 'text-rose-700'
                    : weakestSubject.avgConfidence <= 3.5
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                }`}
              >
                ({weakestSubject.avgConfidence.toFixed(1)}/5)
              </span>
            </div>
            <span className="mt-1 text-[11px] text-slate-500 tabular-nums">
              {weakestSubject.count}{' '}
              {weakestSubject.count === 1 ? 'session' : 'sessions'}
            </span>
          </>
        ) : (
          <>
            <span className="mt-1.5 text-base font-medium text-slate-400">No data yet</span>
            <span className="mt-1 text-[11px] text-slate-400">
              Add a session
            </span>
          </>
        )}
      </div>

      {/* KPI 3: Weekly Goal Progress */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-xs font-medium text-slate-500">Weekly goal</span>
          <span
            className={`font-mono text-[11px] font-medium tabular-nums ${
              goalMet ? 'text-emerald-700' : 'text-indigo-700'
            }`}
          >
            {last7Hours.toFixed(1)}/{safeGoal}h · {goalPercentRounded}%
          </span>
        </div>

        <div className="mt-2.5">
          <div
            role="progressbar"
            aria-valuenow={Math.min(100, goalPercentRounded)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly study goal progress"
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className={`h-full origin-left rounded-full transition-[transform,background-color] duration-300 ease-out ${
                goalMet ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
              style={{ transform: `scaleX(${goalBarPercent / 100})` }}
            />
          </div>
        </div>

        <span className="mt-1.5 text-[11px] text-slate-500">
          {goalMet ? 'Target achieved' : 'Rolling 7-day window'}
        </span>
      </div>
    </section>
  )
}
