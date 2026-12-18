import { CheckCircle2, RotateCcw, X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-enter fixed bottom-20 right-4 left-4 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg sm:left-auto sm:mx-0 md:bottom-4"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" strokeWidth={1.75} />
        <span className="truncate">{toast.message}</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo()
              onDismiss()
            }}
            className="pressable inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-xs font-medium text-white hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            Undo
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  )
}
