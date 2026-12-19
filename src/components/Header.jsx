import { History, LayoutDashboard, NotebookPen, RotateCcw, Timer, Trash2 } from 'lucide-react'

/** Tabs only for inner pages — Cover is NOT a tab (accessible via ← arrow or logo). */
export const INNER_TABS = [
  { id: 'log', label: 'Log', fullLabel: 'Subjects & Log', icon: NotebookPen },
  { id: 'dashboard', label: 'Dashboard', fullLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'pomodoro', label: 'Pomodoro', fullLabel: 'Pomodoro', icon: Timer },
  { id: 'history', label: 'History', fullLabel: 'History', icon: History },
]

export const ALL_PAGES = [
  { id: 'cover', label: 'Cover', fullLabel: 'Book Cover' },
  ...INNER_TABS,
]

function GoldBookLogo() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M5 9.5C5 8.119 6.119 7 7.5 7H14.5C16.433 7 18 8.567 18 10.5V28.5C18 26.843 16.657 25.5 15 25.5H7.5C6.119 25.5 5 24.381 5 23V9.5Z"
        stroke="#e5c158"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M31 9.5C31 8.119 29.881 7 28.5 7H21.5C19.567 7 18 8.567 18 10.5V28.5C18 26.843 19.343 25.5 21 25.5H28.5C29.881 25.5 31 24.381 31 23V9.5Z"
        stroke="#e5c158"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

export default function Header({
  activePageId,
  onSelectPage,
  onCloseBook,
  onRequestReset,
  onRequestClear,
  animateReveal = false,
}) {
  return (
    <header className="leather-surface border-b backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onCloseBook}
          title="Close book to cover"
          className={`pressable flex min-w-0 items-center gap-3 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
            animateReveal ? 'cinematic-brand-rise' : ''
          }`}
        >
          <GoldBookLogo />
          <div className="min-w-0">
            <h1 className="gold-emboss truncate text-lg font-semibold tracking-wide sm:text-xl">
              StudySprint
            </h1>
            <p className="truncate text-[11px] text-amber-200/65">
              Smart Study Planner · IAIB 2026
            </p>
          </div>
        </button>

        {/* Right group: tabs + separator + Load Sample / Clear Data actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop clickable tabs — NO Cover tab; gold outline draws first on reveal */}
          <nav
            aria-label="Primary navigation"
            className={`hidden items-center gap-1 rounded-xl border border-amber-300/25 bg-black/25 p-1 md:inline-flex ${
              animateReveal ? 'cinematic-tab-frame' : ''
            }`}
          >
            {INNER_TABS.map((page, index) => {
              const Icon = page.icon
              const isActive = activePageId === page.id
              return (
                <button
                  key={page.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectPage(page.id)}
                  style={
                    animateReveal
                      ? { animationDelay: `${960 + index * 130}ms` }
                      : undefined
                  }
                  className={`pressable inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 ${
                    animateReveal ? 'cinematic-tab-item' : ''
                  } ${
                    isActive
                      ? 'bg-[#e5c158] text-[#26170e] shadow-sm'
                      : 'text-amber-100/75 hover:bg-white/5 hover:text-[#f0d57d]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{page.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Subtle divider separating tabs from data controls */}
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-amber-300/25 md:inline-block"
          />

          {/* Data controls in top menu bar */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRequestReset}
              title="Load sample data"
              aria-label="Load Sample Data"
              className="pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300/25 bg-black/25 px-2.5 text-xs font-medium text-amber-100/85 hover:border-[#e5c158]/60 hover:text-[#f0d57d] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="hidden lg:inline">Load Sample</span>
            </button>
            <button
              type="button"
              onClick={onRequestClear}
              title="Clear all data"
              aria-label="Clear Data"
              className="pressable inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-300/25 bg-black/25 px-2.5 text-xs font-medium text-amber-100/85 hover:border-rose-400/60 hover:bg-rose-950/50 hover:text-rose-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="hidden lg:inline">Clear Data</span>
            </button>
          </div>

          {/* Mobile current view pill */}
          <span
            className={`inline-flex shrink-0 items-center rounded-full border border-amber-300/30 bg-black/25 px-2.5 py-1 text-xs font-medium text-[#e5c158] md:hidden ${
              animateReveal ? 'cinematic-tab-frame' : ''
            }`}
          >
            {INNER_TABS.find((p) => p.id === activePageId)?.label}
          </span>
        </div>
      </div>
    </header>
  )
}

export function MobileBottomNav({ activePageId, onSelectPage }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="leather-surface fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-4">
        {INNER_TABS.map((page) => {
          const Icon = page.icon
          const isActive = activePageId === page.id
          return (
            <button
              key={page.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectPage(page.id)}
              className={`pressable flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300/60 ${
                isActive ? 'text-[#f0d57d]' : 'text-amber-100/60'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2 : 1.75} />
              <span className="truncate">{page.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
