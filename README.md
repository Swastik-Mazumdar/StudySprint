# StudySprint — Smart Study Planner (IAIB 2026)

**[Open Live App](https://swastik-mazumdar.github.io/StudySprint/)** · [GitHub Repository](https://github.com/Swastik-Mazumdar/StudySprint)

StudySprint is a responsive, local-first study planner designed like a spiral-bound leather notebook. Students can manage subjects, log study sessions with confidence ratings, track weekly study targets, visualize subject breakdowns, get live inactivity alerts, and run Pomodoro focus sprints — all directly in the browser with zero login, zero password, zero backend, and zero database costs.

## Problem It Solves

Students often track revision loosely across notebooks or notes apps, making it hard to notice when a subject has been neglected for several days or whether they are genuinely on pace for a weekly target. StudySprint turns each quick session log into instant, actionable feedback:

- Which subject has gone unrevised for 3+ days (date-based inactivity alerts)
- Which subject feels weakest overall (lowest average confidence score)
- How close you are to your rolling 7-day weekly goal and the daily pace needed to hit it
- What single next session gives the highest impact (deterministic Study Coach)

## Submission Links

- **Public GitHub Repository:** https://github.com/Swastik-Mazumdar/StudySprint
- **Live App URL (no login required, Incognito-ready):** https://swastik-mazumdar.github.io/StudySprint/
- **Explanation Video (2–3 min, Unlisted YouTube / Google Drive):** `https://your-video-link-here` *(accessible to anyone with the link)*

### Suggested Video Structure (2–3 minutes)

- **0:00** — Introduce yourself and the problem
- **0:20** — Explain who StudySprint helps
- **0:50** — Demonstrate all six core features (F1–F6) plus Pomodoro & Exam Countdown
- **2:00** — Explain how you built it and one problem you solved (e.g., local-timezone `YYYY-MM-DD` date math instead of UTC `toISOString()`, or preventing `backface-visibility` bleed during 3D page turns)
- **2:40** — Describe what you would add next

## Screenshots

### Leather Cover & Open Book Spread (Desktop)

| Closed Leather Cover | Subjects & Log |
| --- | --- |
| ![StudySprint leather cover](screenshots/cover.png) | ![Subjects and Log view](screenshots/log.png) |

| Dashboard (Alerts, KPIs, Chart & Coach) | Pomodoro Focus Timer |
| --- | --- |
| ![Dashboard view](screenshots/dashboard.png) | ![Pomodoro timer with animated buddy](screenshots/pomodoro.png) |

### Mobile Top-Bound Flip Notepad

<p align="center">
  <img src="screenshots/mobile.png" alt="StudySprint mobile notepad view" width="300" />
</p>

## Features

### Six Mandatory Features (F1–F6)

- **F1 — Add an Entry (Strict Inline Validation)**
  - Add custom subjects inside **Subjects & Log** (logging is gated until at least one subject exists).
  - Fields: Date (`YYYY-MM-DD`, local time), Subject dropdown (+ `Other / Custom`), optional Topic, Minutes Studied, and interactive Confidence rating (`1–5`).
  - Inline validation rejects blank or impossible calendar dates (e.g., `2026-02-30`), future dates, blank/whitespace subjects, non-integer/zero/negative/decimal minutes, and invalid confidence values.
  - Reserved error slots prevent form elements from jumping vertically when validation messages appear.

- **F2 — Saved History**
  - Displays all saved sessions sorted newest first (`date` descending, then `createdAt` descending).
  - Persists across page refreshes and browser restarts via `localStorage`.
  - Clean session cards showing Date, Subject badge, Topic, formatted duration, Confidence score, Edit, and Delete actions.

- **F3 — Edit & Delete**
  - Edit opens a styled in-app modal pre-filled with exact session values using the same strict validation as F1.
  - Delete removes immediately with an **Undo** toast notification.
  - Any add, edit, or delete immediately recalculates rolling 7-day hours, goal progress, chart, weakest subject, streak, Study Coach tip, and all smart alerts.

- **F4 — Filter & Search**
  - Case-insensitive search matching subject or topic with a reliable custom React `×` clear button.
  - Subject filter dropdown (`All Subjects` + unique logged subjects).
  - `From` / `To` date range filter with inline validation when `From > To`.
  - Live session count (`Showing X of Y sessions`) and a `Clear filters` button.

- **F5 — Goal & Dashboard**
  - Editable **Weekly Study Hours Goal** (default: `10` hours, strictly validated `> 0`, persisted in `studysprint_goal`).
  - Three KPI summary cards:
    1. Rolling last 7 days total hours (`today` + the 6 days immediately before `today`).
    2. Weakest subject by lowest average confidence score.
    3. Weekly goal progress bar with exact ratio and percentage (`capped at 100%`, turns botanical green when met).
  - Responsive **Recharts** bar chart showing study time per subject with **Last 7 Days / All Time** toggle, full subject names, exact formatted duration labels above each bar, and custom hover tooltips.

- **F6 — Smart Alerts (Date-Based + Goal-Based)**
  - **Inactivity Alerts:** Computes calendar days since each subject's most recent session relative to local today. Flags subjects inactive for `3+` days; shows a positive consistency card when every subject is recent.
  - **Weekly Goal Alert:** Shows hours remaining along with the actionable daily pace (`~Xm / day`) needed over the next 7 days, or celebrates reaching the goal.

### Bonus & Craft Features

- **Physical Spiral Book & Mobile Notepad UI:**
  - Desktop (`lg+`): symmetric `50/50` two-page open leather-bound spiral book with gold-edged cover, plain leather inside cover, blank interleaf parchment back pages, fixed `680px` page height, and smooth `1500ms` 3D `rotateY` page flips hinged on the spiral binding.
  - Mobile (`<1024px`): top-bound flip notepad with vertical `rotateX` upward/downward flips, touch swipe up/down navigation, sticky bottom tab bar, and zero horizontal overflow.
- **Pomodoro Focus Timer & Animated Study Buddy:**
  - `25 min`, `45 min`, and custom duration presets with optional subject picker.
  - Animated SVG character (`FocusBuddy`) with `idle`, `running`, `angry` (reacts when stopped/reset early!), and `done` states.
  - `Log this session` is disabled at `0m elapsed` and opens a modal asking for subject, optional topic, and `1–5` confidence rating so Pomodoro logs never skew Weakest Subject.
- **Study Streak Badge:** Tracks consecutive study days ending today (or yesterday if nothing is logged today yet).
- **Exam Countdown Card:** Editable subject + exam date + days remaining, saved in `localStorage`.
- **Deterministic Study Coach:** Suggests the single best next session using weakest subject, longest inactivity gap, and remaining goal hours.
- **Incognito-Ready First Load & Safe Modals:** Auto-seeds 5 sample subjects, 6 sample sessions, and a 10-hour goal on brand-new browser sessions (tracked via `studysprint_initialized`). Top-bar `Load Sample` and `Clear Data` buttons use styled in-app confirmation modals (zero native `confirm()` dialogs).

## Local Date & Timezone Handling

All date formatting, parsing, and day-difference math live in `src/utils/dateUtils.js` using local calendar year, month, and day. The app avoids `new Date().toISOString().slice(0, 10)` so UTC offsets (such as IST) never shift dates. Calendar dates are strictly validated to reject impossible dates (e.g., `2026-02-30`) and future session dates.

## Project Structure

```text
StudySprint/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── screenshots/
│   ├── cover.png
│   ├── dashboard.png
│   ├── log.png
│   ├── pomodoro.png
│   └── mobile.png
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── ConfirmModal.jsx
    │   ├── CoverPage.jsx
    │   ├── DashboardView.jsx
    │   ├── EditSessionModal.jsx
    │   ├── ExamCountdown.jsx
    │   ├── FocusBuddy.jsx
    │   ├── FocusTimer.jsx
    │   ├── Header.jsx
    │   ├── KpiCards.jsx
    │   ├── PomodoroLogModal.jsx
    │   ├── SessionForm.jsx
    │   ├── SessionHistory.jsx
    │   ├── SmartAlerts.jsx
    │   ├── SubjectChart.jsx
    │   ├── SubjectsLogView.jsx
    │   └── Toast.jsx
    ├── data/
    │   └── sampleData.js
    └── utils/
        ├── analytics.js
        ├── dateUtils.js
        └── storage.js
```

## Tools, Libraries, Fonts & AI Tools Used

- **React 19** (`react`, `react-dom`) — UI components and state management
- **Vite 8** (`vite`, `@vitejs/plugin-react`) — development server and production bundler
- **vite-plugin-singlefile** — inlines JS and CSS into one self-contained `dist/index.html`
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`) — responsive styling and custom theme tokens
- **Recharts** — responsive subject bar chart, duration labels, and hover tooltips
- **lucide-react** — crisp consistent line icons
- **oxlint** — fast JavaScript/JSX linting
- **Google Fonts** — `Cormorant Garamond`, `Lora`, and `JetBrains Mono`
- **Playwright CLI** — automated verification and screenshot capture
- **Git, GitHub, GitHub Actions & GitHub Pages** — version control, CI build, and free static hosting (`.github/workflows/deploy.yml` + `.nojekyll`)
- **Google Antigravity & Gemini** — AI-assisted engineering, animation refinement, UI polish, and testing

## Local Setup

```bash
git clone https://github.com/Swastik-Mazumdar/StudySprint.git
cd StudySprint
npm install
npm run dev      # Start local dev server
npm run build    # Create production build in dist/
npm run preview  # Preview production build locally
```

## Data & Privacy Note

StudySprint stores everything strictly inside your browser's `localStorage`:

- `studysprint_sessions` — saved study session entries
- `studysprint_subjects` — user-defined subjects
- `studysprint_goal` — weekly study hours target
- `studysprint_exam` — optional exam countdown target
- `studysprint_initialized` — first-load sample-data flag

All pre-seeded records are fictional sample data. No personal information is collected, transmitted, or stored on any external server.
