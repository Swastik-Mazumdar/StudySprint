function CoverGoldLogo() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M5 9.5C5 8.119 6.119 7 7.5 7H14.5C16.433 7 18 8.567 18 10.5V28.5C18 26.843 16.657 25.5 15 25.5H7.5C6.119 25.5 5 24.381 5 23V9.5Z"
        stroke="#e5c158"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M31 9.5C31 8.119 29.881 7 28.5 7H21.5C19.567 7 18 8.567 18 10.5V28.5C18 26.843 19.343 25.5 21 25.5H28.5C29.881 25.5 31 24.381 31 23V9.5Z"
        stroke="#e5c158"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

/**
 * Spiral-bound leather front cover rendered inside the same book stage as pages.
 * Opened and closed strictly with the arrow buttons (or keyboard Left/Right).
 */
export default function CoverPage() {
  return (
    <div
      aria-label="StudySprint leather cover"
      className="relative flex h-full min-h-0 w-full flex-col items-center justify-center overflow-hidden px-6 py-8"
    >
      {/* Inner debossed gold trim frame (cover only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-l-sm rounded-r-xl border border-[#e5c158]/50 sm:inset-7"
      />

      {/* Metallic gold corner brackets (cover only) */}
      <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 h-7 w-7 rounded-tr-xl border-t-2 border-r-2 border-[#f0d57d] sm:top-7 sm:right-7" />
      <span aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4 h-7 w-7 rounded-br-xl border-r-2 border-b-2 border-[#f0d57d] sm:right-7 sm:bottom-7" />
      <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 h-7 w-7 rounded-tl-sm border-t-2 border-l-2 border-[#f0d57d] sm:top-7 sm:left-7" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 rounded-bl-sm border-b-2 border-l-2 border-[#f0d57d] sm:bottom-7 sm:left-7" />

      {/* Subtle stitched spine line beside the punched spiral holes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-4 left-7 border-l border-dashed border-[#e5c158]/35 sm:inset-y-7 sm:left-10"
      />

      {/* Gold-outline book logo + refined StudySprint title */}
      <div className="flex flex-col items-center gap-3.5 text-center">
        <CoverGoldLogo />
        <h2
          className="gold-emboss select-none text-4xl font-semibold tracking-wider sm:text-5xl"
          style={{ color: '#e5c158' }}
        >
          StudySprint
        </h2>
      </div>
    </div>
  )
}
