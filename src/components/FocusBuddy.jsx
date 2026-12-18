/**
 * Animated study buddy SVG character for the Pomodoro timer.
 * Reacts to state: idle | running | angry | done.
 */
export default function FocusBuddy({ mood = 'idle', angerCount = 0, shakeKey = 0 }) {
  const angryMessages = [
    "Hey! Don't stop yet!",
    'Finish the sprint first!',
    'Seriously? Back to work!',
    'Not on my watch. Keep going!',
  ]

  const bubbleText =
    mood === 'angry'
      ? angryMessages[(Math.max(1, angerCount) - 1) % angryMessages.length]
      : mood === 'running'
        ? 'Stay locked in.'
        : mood === 'done'
          ? 'Sprint complete!'
          : 'Ready when you are.'

  const animClass =
    mood === 'angry'
      ? 'buddy-angry'
      : mood === 'running'
        ? 'buddy-focus'
        : mood === 'done'
          ? 'buddy-happy'
          : 'buddy-idle'

  const bodyFill =
    mood === 'angry'
      ? '#f5ddd8'
      : mood === 'running'
        ? '#efe1c9'
        : mood === 'done'
          ? '#dde8d9'
          : '#ede2cd'

  const bodyStroke =
    mood === 'angry'
      ? '#8b2c2c'
      : mood === 'running'
        ? '#6b4423'
        : mood === 'done'
          ? '#3f6a46'
          : '#7d6346'

  const bubbleStyle =
    mood === 'angry'
      ? 'border-rose-300 bg-rose-50 text-rose-900'
      : mood === 'running'
        ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
        : mood === 'done'
          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
          : 'border-slate-300 bg-slate-50 text-slate-700'

  return (
    <div className="flex flex-col items-center">
      <div
        className={`mb-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${bubbleStyle}`}
      >
        {bubbleText}
      </div>

      <div key={`${mood}-${shakeKey}`} className={`${animClass} relative select-none`}>
        <svg
          width="148"
          height="136"
          viewBox="0 0 148 136"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Study buddy is ${mood}`}
        >
          {/* Steam puffs when angry */}
          {mood === 'angry' && (
            <g>
              <g className="buddy-steam" style={{ animationDelay: '0ms' }}>
                <circle cx="28" cy="40" r="6" fill="#fecdd3" />
                <circle cx="20" cy="34" r="4" fill="#ffe4e6" />
              </g>
              <g className="buddy-steam" style={{ animationDelay: '280ms' }}>
                <circle cx="120" cy="40" r="6" fill="#fecdd3" />
                <circle cx="128" cy="34" r="4" fill="#ffe4e6" />
              </g>
              {/* Classic anger vein mark */}
              <path
                d="M110 26c-3 2-3 5 0 7M117 26c3 2 3 5 0 7M110 33c2-3 5-3 7 0M110 26c2 3 5 3 7 0"
                stroke="#e11d48"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Ground shadow */}
          <ellipse cx="74" cy="124" rx="38" ry="6" fill="#e2e8f0" />

          {/* Tiny headband / antenna accent */}
          <line
            x1="74"
            y1="28"
            x2="74"
            y2="16"
            stroke={bodyStroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="74" cy="13" r="5" fill={bodyStroke} />

          {/* Ears / side nubs */}
          <rect
            x="24"
            y="62"
            width="12"
            height="22"
            rx="6"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="3"
          />
          <rect
            x="112"
            y="62"
            width="12"
            height="22"
            rx="6"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="3"
          />

          {/* Main rounded squircle head/body */}
          <rect
            x="32"
            y="28"
            width="84"
            height="86"
            rx="28"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="3"
          />

          {/* Inner face visor */}
          <rect
            x="42"
            y="42"
            width="64"
            height="56"
            rx="18"
            fill="#ffffff"
            stroke={mood === 'angry' ? '#fda4af' : '#e2e8f0'}
            strokeWidth="1.5"
          />

          {/* Cheeks */}
          <ellipse
            cx="54"
            cy="78"
            rx="6.5"
            ry="3.5"
            fill={mood === 'angry' ? '#fb7185' : mood === 'done' ? '#6ee7b7' : '#e2e8f0'}
            opacity={mood === 'angry' ? 0.55 : 0.45}
          />
          <ellipse
            cx="94"
            cy="78"
            rx="6.5"
            ry="3.5"
            fill={mood === 'angry' ? '#fb7185' : mood === 'done' ? '#6ee7b7' : '#e2e8f0'}
            opacity={mood === 'angry' ? 0.55 : 0.45}
          />

          {/* Eyes + Brows per mood */}
          {mood === 'idle' && (
            <g className="buddy-blink">
              <circle cx="60" cy="66" r="5" fill="#1e293b" />
              <circle cx="58.5" cy="64.5" r="1.5" fill="#ffffff" />
              <circle cx="88" cy="66" r="5" fill="#1e293b" />
              <circle cx="86.5" cy="64.5" r="1.5" fill="#ffffff" />
            </g>
          )}

          {mood === 'running' && (
            <g>
              {/* Focused glasses rim */}
              <rect
                x="50"
                y="57"
                width="20"
                height="16"
                rx="5"
                stroke="#6b4423"
                strokeWidth="2"
                fill="none"
              />
              <rect
                x="78"
                y="57"
                width="20"
                height="16"
                rx="5"
                stroke="#6b4423"
                strokeWidth="2"
                fill="none"
              />
              <line x1="70" y1="65" x2="78" y2="65" stroke="#6b4423" strokeWidth="2" />
              <circle cx="60" cy="65" r="3.8" fill="#2c1d13" />
              <circle cx="88" cy="65" r="3.8" fill="#2c1d13" />
              {/* Slight determined brows */}
              <line x1="53" y1="53" x2="66" y2="55" stroke="#3b2618" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="95" y1="53" x2="82" y2="55" stroke="#3b2618" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {mood === 'angry' && (
            <g>
              {/* Steep angry brows */}
              <line x1="51" y1="52" x2="68" y2="61" stroke="#be123c" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="97" y1="52" x2="80" y2="61" stroke="#be123c" strokeWidth="3.5" strokeLinecap="round" />
              {/* Intense glaring eyes */}
              <circle cx="60" cy="68" r="5.5" fill="#881337" />
              <circle cx="58.5" cy="66.5" r="1.4" fill="#ffffff" />
              <circle cx="88" cy="68" r="5.5" fill="#881337" />
              <circle cx="86.5" cy="66.5" r="1.4" fill="#ffffff" />
            </g>
          )}

          {mood === 'done' && (
            <g>
              <path
                d="M54 67c2-6 10-6 12 0"
                stroke="#065f46"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M82 67c2-6 10-6 12 0"
                stroke="#065f46"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* Mouth per mood */}
          {mood === 'idle' && (
            <path
              d="M66 81c4 3.5 12 3.5 16 0"
              stroke="#334155"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {mood === 'running' && (
            <line
              x1="67"
              y1="82"
              x2="81"
              y2="82"
              stroke="#312e81"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {mood === 'angry' && (
            <path
              d="M63 87c5-6 17-6 22 0"
              stroke="#be123c"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {mood === 'done' && (
            <path
              d="M62 79c4 9 20 9 24 0z"
              fill="#059669"
              stroke="#065f46"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </div>
    </div>
  )
}
