import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { buildChartData } from '../utils/analytics'
import { formatDuration, formatHours } from '../utils/dateUtils'

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <p className="text-xs font-medium text-slate-900">{item.subject}</p>
      <p className="mt-0.5 font-mono text-xs text-indigo-700 tabular-nums">
        {formatDuration(item.minutes)} ({formatHours(item.minutes)} hrs)
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
        {item.sessions} {item.sessions === 1 ? 'session' : 'sessions'}
      </p>
    </div>
  )
}

export default function SubjectChart({ subjectStats }) {
  const [range, setRange] = useState('last7')

  const chartData = useMemo(
    () =>
      buildChartData(subjectStats, range).map((item) => ({
        ...item,
        durationLabel: item.minutes > 0 ? formatDuration(item.minutes) : '',
      })),
    [subjectStats, range]
  )

  const maxMinutes = useMemo(
    () => Math.max(0, ...chartData.map((d) => d.minutes)),
    [chartData]
  )

  const hasData = chartData.some((d) => d.minutes > 0)

  return (
    <section
      aria-label="Study time per subject chart"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-medium text-slate-900">
            Study time by subject
          </h2>
          <p className="text-xs text-slate-500">
            {range === 'last7' ? 'Last 7 days inclusive' : 'All recorded sessions'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chart time range"
          className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={range === 'last7'}
            onClick={() => setRange('last7')}
            className={`pressable min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
              range === 'last7'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={range === 'all'}
            onClick={() => setRange('all')}
            className={`pressable min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors duration-150 ${
              range === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      <div className="mt-3 min-h-[220px]">
        {hasData ? (
          <ResponsiveContainer width="100%" height={235}>
            <BarChart
              data={chartData}
              margin={{ top: 24, right: 12, left: -12, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#d8c5a0"
              />
              <XAxis
                dataKey="subject"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={{ fill: '#4a3220', fontSize: 12 }}
                tickMargin={8}
                angle={chartData.length > 4 ? -14 : 0}
                textAnchor={chartData.length > 4 ? 'end' : 'middle'}
                height={42}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b4f36', fontSize: 11 }}
                tickFormatter={(v) => `${v}m`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(139, 94, 52, 0.1)', radius: 8 }}
                content={<CustomTooltip />}
              />
              <Bar dataKey="minutes" radius={[8, 8, 0, 0]} maxBarSize={52}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.subject}
                    fill={
                      entry.minutes === maxMinutes && entry.minutes > 0
                        ? '#6b4423'
                        : '#cbb58e'
                    }
                  />
                ))}
                <LabelList
                  dataKey="durationLabel"
                  position="top"
                  offset={6}
                  fill="#3b2618"
                  fontSize={12}
                  fontWeight={600}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center">
            <p className="text-sm font-medium text-slate-600">
              No study time in this period
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {range === 'last7'
                ? 'Log a session from the last 7 days or switch to All Time.'
                : 'Add a session to visualize your subject breakdown.'}
            </p>
          </div>
        )}
      </div>

      {hasData && (
        <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
            <span>Top subject</span>
          </div>
          <span className="font-mono tabular-nums">
            Total {formatDuration(chartData.reduce((s, d) => s + d.minutes, 0))}
          </span>
        </div>
      )}
    </section>
  )
}
