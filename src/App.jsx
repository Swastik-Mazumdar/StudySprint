import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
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
  const touchStartYRef = useRef(null)
  const touchStartTargetRef = useRef(null)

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

      const isDesktop = window.matchMedia('(min-width: 1024px)').matches
      flipTimerRef.current = window.setTimeout(() => {
        setFlipState(null)
      }, isDesktop ? 1560 : 1090)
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

  // Swipe up/down gesture for touch screens where side arrows are hidden
  const handleTouchStart = useCallback((e) => {
    if (editingSession || confirmDialog) return
    if (e.touches.length !== 1) return
    touchStartYRef.current = e.touches[0].clientY
    touchStartTargetRef.current = e.target
  }, [editingSession, confirmDialog])

  const handleTouchEnd = useCallback((e) => {
    if (touchStartYRef.current === null || !e.changedTouches.length) return
    const endY = e.changedTouches[0].clientY
    const deltaY = touchStartYRef.current - endY
    const target = touchStartTargetRef.current
    touchStartYRef.current = null
    touchStartTargetRef.current = null

    if (Math.abs(deltaY) < 45) return
    const tag = target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return
    const scrollEl = target?.closest?.('.page-scroll-content')
    if (scrollEl && scrollEl.scrollHeight > scrollEl.clientHeight + 4) {
      // Only flip when at scroll boundary so inner scrolling stays natural
      if (deltaY > 0 && scrollEl.scrollTop + scrollEl.clientHeight < scrollEl.scrollHeight - 4) return
      if (deltaY < 0 && scrollEl.scrollTop > 4) return
    }
    if (deltaY > 0) handleNextPage()
    else handlePrevPage()
  }, [handleNextPage, handlePrevPage])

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
  // During a forward flip, keep the PREVIOUS left surface underneath until the leaf lands.
  // During a backward flip, reveal the TARGET left surface underneath as the leaf lifts away.
  const leftSurfacePageId = flipState
    ? flipState.direction === 'next'
      ? flipState.fromId
      : flipState.toId
    : currentPage.id
  const leftPageIsLeather = leftSurfacePageId === 'log'
  const canGoPrev = pageIndex > 0
  const canGoNext = pageIndex < ALL_PAGES.length - 1

  return (
    <div className="mobile-app-shell flex min-h-screen flex-col overflow-x-clip text-slate-900">
      {/* Header stays hidden on closed cover; fades smoothly without abrupt vanish on close */}
      {!isCover && (
        <Header
          activePageId={currentPage.id}
          onSelectPage={handleSelectPage}
          onCloseBook={() => goToPageIndex(0)}
          onRequestReset={() => setConfirmDialog({ type: 'reset' })}
          onRequestClear={() => setConfirmDialog({ type: 'clear' })}
          animateReveal={justOpenedFromCover}
        />
      )}

      {/* Side arrows strictly on md+ screens where they fit without overlapping the book */}
      <button
        type="button"
        onClick={handlePrevPage}
        disabled={!canGoPrev}
        aria-label={canGoPrev ? `Previous page: ${ALL_PAGES[pageIndex - 1].fullLabel}` : 'No previous page'}
        title={canGoPrev ? `${ALL_PAGES[pageIndex - 1].fullLabel} (←)` : undefined}
        className="pressable fixed top-1/2 left-4 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300/35 bg-[#2a1a10]/90 text-[#e5c158] shadow-lg backdrop-blur-sm hover:border-[#e5c158] hover:bg-[#3a2416] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:pointer-events-none disabled:opacity-25 md:inline-flex"
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={2} />
      </button>

      <button
        type="button"
        onClick={handleNextPage}
        disabled={!canGoNext}
        aria-label={canGoNext ? `Next page: ${ALL_PAGES[pageIndex + 1].fullLabel}` : 'No next page'}
        title={canGoNext ? `${ALL_PAGES[pageIndex + 1].fullLabel} (→)` : undefined}
        className="pressable fixed top-1/2 right-4 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300/35 bg-[#2a1a10]/90 text-[#e5c158] shadow-lg backdrop-blur-sm hover:border-[#e5c158] hover:bg-[#3a2416] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:pointer-events-none disabled:opacity-25 md:inline-flex"
      >
        <ChevronRight className="h-5 w-5" strokeWidth={2} />
      </button>

      <main
        className={`notepad-swipe-area mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center overflow-x-clip px-4 py-4 sm:px-6 md:px-16 md:py-6 lg:px-20 ${
          isCover ? '' : 'pb-20 md:pb-6'
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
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
                leftPageIsLeather ? 'is-leather-inside' : 'is-blank-parchment'
              }`}
            >
              {leftPageIsLeather ? (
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
                onAnimationEnd={(e) => {
                  if (e.target === e.currentTarget) {
                    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
                    setFlipState(null)
                  }
                }}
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
                  <div className={`relative z-10 h-full pr-1 ${turningPageId !== 'cover' ? 'page-clone-content' : 'overflow-hidden'}`}>
                    {renderPageContent(turningPageId, true)}
                  </div>
                </div>
                {/* Blank interleaf backside (or plain inside leather with inner gold line when flipping cover) */}
                <div
                  className={`book-sheet-back ${
                    turningPageId === 'cover' ? 'is-cover-back' : ''
                  }`}
                >
                  {turningPageId === 'cover' ? (
                    <div className="pointer-events-none absolute inset-5 rounded-l-xl rounded-r-sm border border-[#e5c158]/45" />
                  ) : (
                    <div className="interleaf-empty absolute inset-0 rounded-l-2xl rounded-r-sm" />
                  )}
                  <BindingHoles side="right" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quiet swipe hint shown on screens where side arrows are hidden */}
        <p className="mt-3 text-center text-[11px] tracking-wide text-amber-200/65 md:hidden">
          {isCover ? 'Swipe up to open' : 'Swipe up or down to flip pages'}
        </p>
      </main>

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
