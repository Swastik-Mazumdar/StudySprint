import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Trash2 } from 'lucide-react'
import ConfirmModal from './components/ConfirmModal'
import CoverPage from './components/CoverPage'
import DashboardView from './components/DashboardView'
import EditSessionModal from './components/EditSessionModal'
import FocusTimer from './components/FocusTimer'
import Header, { ALL_PAGES, MobileBottomNav } from './components/Header'
import SessionHistory from './components/SessionHistory'
import SubjectsLogView from './components/SubjectsLogView'
import Toast from './components/Toast'
import { generateId } from './data/sampleData'
import { computeDashboardMetrics } from './utils/analytics'
import {
  DEFAULT_WEEKLY_GOAL_HOURS,
  createSampleSessions,
  createSampleSubjects,
  loadInitialExam,
  loadInitialGoal,
  loadInitialSessions,
  loadInitialSubjects,
  saveExam,
  saveGoal,
  saveSessions,
  saveSubjects,
} from './utils/storage'

const SPIRAL_COUNT = 12

function BindingHoles({ side = 'left' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-6 z-10 hidden flex-col gap-[36px] lg:flex ${
        side === 'right' ? 'right-3' : 'left-3'
      }`}
    >
      {Array.from({ length: SPIRAL_COUNT }).map((_, i) => (
        <span key={i} className="flex h-[14px] items-center">
          <span className="binding-hole block" />
        </span>
      ))}
    </div>
  )
}

function SpiralCoils() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-6 -left-[14px] z-30 hidden flex-col gap-[36px] lg:flex"
    >
      {Array.from({ length: SPIRAL_COUNT }).map((_, i) => (
        <span key={i} className="flex h-[14px] items-center">
          <span className="spiral-ring block" />
        </span>
      ))}
    </div>
  )
}

function TopNotepadBinding() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-6 -top-[10px] z-30 flex items-center justify-between lg:hidden"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={i} className="flex flex-col items-center">
          <span className="notepad-ring block" />
        </span>
      ))}
    </div>
  )
}

function TopNotepadHoles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-6 top-2.5 z-10 flex items-center justify-between lg:hidden"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <span key={i} className="binding-hole block h-2.5 w-2.5" />
      ))}
    </div>
  )
}

export default function App() {
  const [pageIndex, setPageIndex] = useState(0) // Starts closed on spiral-bound leather cover
  const [justOpenedFromCover, setJustOpenedFromCover] = useState(false)
  const [flipState, setFlipState] = useState(null) // { fromId, toId, direction, key }
  const [subjects, setSubjects] = useState(loadInitialSubjects)
  const [sessions, setSessions] = useState(loadInitialSessions)
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(loadInitialGoal)
  const [exam, setExam] = useState(loadInitialExam)
  const [editingSession, setEditingSession] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState(null) // { type: 'reset' | 'clear' }
  const [toast, setToast] = useState(null)
  const [prefill, setPrefill] = useState({ minutes: null, subject: '', token: 0 })

  const toastTimerRef = useRef(null)
  const flipTimerRef = useRef(null)
  const formRef = useRef(null)
  const minutesInputRef = useRef(null)

  const currentPage = ALL_PAGES[pageIndex]

  useEffect(() => {
    saveSubjects(subjects)
  }, [subjects])

  useEffect(() => {
    saveSessions(sessions)
  }, [sessions])

  useEffect(() => {
    saveGoal(weeklyGoalHours)
  }, [weeklyGoalHours])

  useEffect(() => {
    saveExam(exam)
  }, [exam])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    }
  }, [])

  const goToPageIndex = useCallback(
    (nextIndex) => {
      if (nextIndex < 0 || nextIndex >= ALL_PAGES.length || nextIndex === pageIndex) {
        return
      }
      const fromId = ALL_PAGES[pageIndex].id
      const toId = ALL_PAGES[nextIndex].id
      const direction = nextIndex > pageIndex ? 'next' : 'prev'

      if (fromId === 'cover' && nextIndex > 0) {
        setJustOpenedFromCover(true)
      } else if (toId === 'cover') {
        setJustOpenedFromCover(false)
      }

      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
      setFlipState({ fromId, toId, direction, key: Date.now() })
      setPageIndex(nextIndex)

      flipTimerRef.current = window.setTimeout(() => {
        setFlipState(null)
      }, 1540)
    },
    [pageIndex]
  )

  const handleSelectPage = useCallback(
    (pageId) => {
      const idx = ALL_PAGES.findIndex((p) => p.id === pageId)
      if (idx !== -1) goToPageIndex(idx)
    },
    [goToPageIndex]
  )

  const handlePrevPage = useCallback(() => {
    goToPageIndex(pageIndex - 1)
  }, [goToPageIndex, pageIndex])

  const handleNextPage = useCallback(() => {
    goToPageIndex(pageIndex + 1)
  }, [goToPageIndex, pageIndex])

  useEffect(() => {
    function handleKeyDown(e) {
      if (editingSession || confirmDialog) return
      const tag = e.target?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable
      ) {
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNextPage()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrevPage()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editingSession, confirmDialog, handleNextPage, handlePrevPage])

  function showToast(message, options = {}) {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast({ message, onUndo: options.onUndo ?? null })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
    }, options.duration ?? 3500)
  }

  const metrics = useMemo(
    () => computeDashboardMetrics(sessions, weeklyGoalHours),
    [sessions, weeklyGoalHours]
  )

  function ensureSubjectExists(name) {
    const trimmed = name.trim()
    if (!trimmed) return
    setSubjects((prev) => {
      if (prev.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
        return prev
      }
      return [...prev, trimmed]
    })
  }

  function handleAddSubject(name) {
    ensureSubjectExists(name)
    showToast(`Added subject ${name}`)
  }

  function handleRemoveSubject(target) {
    setSubjects((prev) => prev.filter((item) => item !== target))
    showToast(`Removed ${target}`)
  }

  function handleAddSession(data) {
    ensureSubjectExists(data.subject)
    const newSession = {
      id: generateId(),
      ...data,
      createdAt: Date.now(),
    }
    setSessions((prev) => [newSession, ...prev])
    showToast(`Saved ${data.subject} (${data.minutes} min)`)
  }

  function handleUpdateSession(updated) {
    ensureSubjectExists(updated.subject)
    setSessions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    )
    setEditingSession(null)
    showToast(`Updated ${updated.subject} session`)
  }

  function handleDeleteSession(target) {
    setSessions((prev) => prev.filter((item) => item.id !== target.id))
    showToast(`Deleted ${target.subject} session`, {
      duration: 5000,
      onUndo: () => {
        setSessions((prev) => [target, ...prev])
      },
    })
  }

  function applySampleData() {
    setSubjects(createSampleSubjects())
    setSessions(createSampleSessions())
    setWeeklyGoalHours(DEFAULT_WEEKLY_GOAL_HOURS)
    setEditingSession(null)
    showToast('Sample data loaded')
  }

  function applyClearAllData() {
    setSubjects([])
    setSessions([])
    setExam(null)
    setEditingSession(null)
    showToast('All data cleared')
  }

  function renderPageContent(pageId, isClone = false) {
    if (pageId === 'cover') {
      return <CoverPage />
    }
    if (pageId === 'log') {
      return (
        <SubjectsLogView
          subjects={subjects}
          onAddSubject={handleAddSubject}
          onRemoveSubject={handleRemoveSubject}
          onLoadSampleData={() => applySampleData()}
          prefill={prefill}
          onAddSession={handleAddSession}
          formRef={isClone ? undefined : formRef}
          minutesInputRef={isClone ? undefined : minutesInputRef}
        />
      )
    }
    if (pageId === 'dashboard') {
      return (
        <DashboardView
          metrics={metrics}
          sessionsCount={sessions.length}
          subjects={subjects}
          weeklyGoalHours={weeklyGoalHours}
          onUpdateGoal={setWeeklyGoalHours}
          exam={exam}
          onSaveExam={setExam}
          onGoToLog={() => handleSelectPage('log')}
          onLoadSampleData={() => applySampleData()}
        />
      )
    }
    if (pageId === 'pomodoro') {
      return (
        <FocusTimer
          subjects={subjects}
          onSavePomodoroSession={handleAddSession}
        />
      )
    }
    return (
      <SessionHistory
        sessions={sessions}
        onEdit={setEditingSession}
        onDelete={handleDeleteSession}
      />
    )
  }

  const basePageId =
    flipState && flipState.direction === 'prev' ? flipState.fromId : currentPage.id
  const turningPageId = flipState
    ? flipState.direction === 'next'
      ? flipState.fromId
      : flipState.toId
    : null

  const isCover = currentPage.id === 'cover'
  const isClosingToCover = Boolean(flipState && flipState.toId === 'cover')
  const isOpeningFromCover = Boolean(flipState && flipState.fromId === 'cover')
  const showOpenLeftPage = !isCover && !isOpeningFromCover
  const canGoPrev = pageIndex > 0
  const canGoNext = pageIndex < ALL_PAGES.length - 1

  return (
    <div className="flex min-h-screen flex-col text-slate-900">
      {/* Header stays hidden on closed cover; fades smoothly without abrupt vanish on close */}
      {!isCover && (
        <Header
          activePageId={currentPage.id}
          onSelectPage={handleSelectPage}
          onCloseBook={() => goToPageIndex(0)}
          animateReveal={justOpenedFromCover}
        />
      )}

      {/* Left & right viewport-edge arrows (shown on Cover even on mobile to open!) */}
      <button
        type="button"
        onClick={handlePrevPage}
        disabled={!canGoPrev}
        aria-label={canGoPrev ? `Previous page: ${ALL_PAGES[pageIndex - 1].fullLabel}` : 'No previous page'}
        title={canGoPrev ? `${ALL_PAGES[pageIndex - 1].fullLabel} (←)` : undefined}
        className={`pressable fixed top-1/2 left-2 z-30 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300/35 bg-[#2a1a10]/90 text-[#e5c158] shadow-lg backdrop-blur-sm hover:border-[#e5c158] hover:bg-[#3a2416] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:pointer-events-none disabled:opacity-25 sm:left-4 sm:h-12 sm:w-12 ${
          isCover ? 'inline-flex' : 'hidden md:inline-flex'
        }`}
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={2} />
      </button>

      <button
        type="button"
        onClick={handleNextPage}
        disabled={!canGoNext}
        aria-label={canGoNext ? `Next page: ${ALL_PAGES[pageIndex + 1].fullLabel}` : 'No next page'}
        title={canGoNext ? `${ALL_PAGES[pageIndex + 1].fullLabel} (→)` : undefined}
        className={`pressable fixed top-1/2 right-2 z-30 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300/35 bg-[#2a1a10]/90 text-[#e5c158] shadow-lg backdrop-blur-sm hover:border-[#e5c158] hover:bg-[#3a2416] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:pointer-events-none disabled:opacity-25 sm:right-4 sm:h-12 sm:w-12 ${
          isCover ? 'inline-flex' : 'hidden md:inline-flex'
        }`}
      >
        <ChevronRight className="h-5 w-5" strokeWidth={2} />
      </button>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 pb-24 pl-6 sm:px-6 md:px-16 md:py-7 md:pb-8 lg:px-20">
        <div
          className={`book-spread w-full ${
            isCover && !isClosingToCover ? 'is-closed-spread' : 'is-open-spread'
          }`}
        >
          {/* Left spacer keeps grid 50/50 when left page is hidden (cover closed or mid cover-flip) */}
          {!showOpenLeftPage && <div aria-hidden="true" className="spread-left-spacer" />}

          {/* LEFT side of open book spread (desktop):
              - Page 1 (Log): pure inside leather cover with gold outline ONLY
              - Pages 2+: blank interleaf parchment back (nothing written on back) */}
          {showOpenLeftPage && (
            <div
              aria-hidden="true"
              className={`spread-left-page ${
                pageIndex === 1 ? 'is-leather-inside' : 'is-blank-parchment'
              }`}
            >
              {pageIndex === 1 ? (
                <div className="pointer-events-none absolute inset-5 rounded-l-xl rounded-r-sm border border-[#e5c158]/45" />
              ) : (
                <div className="interleaf-empty absolute inset-0 rounded-l-2xl rounded-r-sm" />
              )}
              <BindingHoles side="right" />
            </div>
          )}

          {/* RIGHT side (full width notepad on phone, right half on desktop) */}
          <div className="spread-right-wrap">
            {/* Desktop left spiral coils + mobile top notepad rings */}
            <SpiralCoils />
            <TopNotepadBinding />

            {/* Base page underneath */}
            <div
              className={`${
                basePageId === 'cover' ? 'cover-page' : 'parchment-page'
              } relative z-0 rounded-b-2xl rounded-t-md px-4 pt-9 pb-4 sm:px-5 lg:rounded-l-md lg:rounded-r-2xl lg:py-5 lg:pl-12 lg:pr-6`}
            >
              <BindingHoles side="left" />
              <TopNotepadHoles />
              <div className={`relative z-10 h-full ${basePageId !== 'cover' ? 'page-scroll-content pr-1' : ''}`}>
                {renderPageContent(basePageId)}
              </div>
              {flipState && (
                <div
                  key={`shadow-${flipState.key}`}
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-20 rounded-l-md rounded-r-2xl ${
                    flipState.direction === 'next'
                      ? 'under-shadow-next'
                      : 'under-shadow-prev'
                  }`}
                />
              )}
            </div>

            {/* 3D turning leaf hinged cleanly on the center spiral binding */}
            {flipState && (
              <div
                key={flipState.key}
                aria-hidden="true"
                className={`book-sheet ${
                  flipState.direction === 'next'
                    ? 'leaf-turning-next'
                    : 'leaf-turning-prev'
                }`}
              >
                <div
                  className={`book-sheet-face px-4 pt-9 pb-4 sm:px-5 lg:py-5 lg:pl-12 lg:pr-6 ${
                    turningPageId === 'cover' ? 'is-cover' : ''
                  }`}
                >
                  <BindingHoles side="left" />
                  <TopNotepadHoles />
                  <div className={`relative z-10 h-full ${turningPageId !== 'cover' ? 'page-scroll-content pr-1' : ''}`}>
                    {renderPageContent(turningPageId, true)}
                  </div>
                </div>
                {/* Blank interleaf backside (or plain inside leather when closing cover) */}
                <div
                  className={`book-sheet-back ${
                    turningPageId === 'cover' ? 'is-cover-back' : ''
                  }`}
                >
                  <BindingHoles side="right" />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {!isCover && (
        <footer className="leather-surface mb-[56px] border-t md:mb-0">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="text-xs text-amber-100/65">
              Stored locally via <span className="font-mono text-[#e5c158]">localStorage</span>. Use{' '}
              <kbd className="rounded border border-amber-300/30 bg-black/30 px-1 py-0.5 font-mono text-[10px] text-[#e5c158]">←</kbd>{' '}
              <kbd className="rounded border border-amber-300/30 bg-black/30 px-1 py-0.5 font-mono text-[10px] text-[#e5c158]">→</kbd>{' '}
              or tabs to open, flip, and close the book.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDialog({ type: 'reset' })}
                className="pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-300/30 bg-black/25 px-3 text-xs font-medium text-amber-100/90 hover:border-[#e5c158]/60 hover:text-[#f0d57d]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Reset Sample Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmDialog({ type: 'clear' })}
                className="pressable inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-300/30 bg-black/25 px-3 text-xs font-medium text-amber-100/90 hover:border-rose-400/60 hover:bg-rose-950/50 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                Clear All Data
              </button>
            </div>
          </div>
        </footer>
      )}

      {!isCover && (
        <MobileBottomNav activePageId={currentPage.id} onSelectPage={handleSelectPage} />
      )}

      <EditSessionModal
        session={editingSession}
        subjects={subjects}
        onSave={handleUpdateSession}
        onClose={() => setEditingSession(null)}
      />

      <ConfirmModal
        open={confirmDialog?.type === 'reset'}
        title="Reset sample data?"
        description="This replaces your current subjects and sessions with 5 sample subjects, 6 fictional sessions, and a 10-hour weekly goal."
        confirmLabel="Reset data"
        variant="primary"
        onConfirm={applySampleData}
        onClose={() => setConfirmDialog(null)}
      />

      <ConfirmModal
        open={confirmDialog?.type === 'clear'}
        title="Clear all study data?"
        description="This removes all subjects, sessions, and your exam countdown from this browser. Refreshing will keep it empty until you add new data or load samples."
        confirmLabel="Clear all"
        variant="danger"
        onConfirm={applyClearAllData}
        onClose={() => setConfirmDialog(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
