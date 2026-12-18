import { useEffect } from 'react'
import { X } from 'lucide-react'
import SessionForm from './SessionForm'

export default function EditSessionModal({ session, subjects, onSave, onClose }) {
  useEffect(() => {
    if (!session) return undefined
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [session, onClose])

  if (!session) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-session-modal-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-surface w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-lg">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2
              id="edit-session-modal-title"
              className="text-base font-medium text-slate-900"
            >
              Edit study session
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Updates recalculate totals, charts, and alerts immediately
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

        <SessionForm
          mode="edit"
          subjects={subjects}
          initialSession={session}
          onSubmit={(updated) => onSave({ ...session, ...updated })}
          onCancel={onClose}
        />
      </div>
    </div>
  )
}
