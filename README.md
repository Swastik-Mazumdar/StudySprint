# StudySprint — Smart Study Planner (IAIB 2026)

StudySprint is a responsive, local-first study planner built for IAIB 2026. It helps students log study sessions, monitor weekly hour goals, identify their weakest subject by confidence score, and stay consistent with live inactivity and target alerts — all directly in the browser with zero login, zero backend, and zero external databases.

## Problem It Solves

Students often track study time loosely across notebooks or notes apps, making it hard to notice when a subject has been neglected for several days or whether they are actually on track for a weekly target. StudySprint turns every quick session log into instant feedback:

- Which subject needs revision right now (date-based inactivity alerts at 3+ days)
- Which subject feels weakest overall (lowest average confidence score)
- How close you are to your rolling 7-day weekly study target

## Submission Links (Placeholders)

- **Live App URL:** `https://your-deployment-url.example.com`
- **Demo Video URL:** `https://your-demo-video-url.example.com`
- **Desktop Screenshot:** `screenshots/desktop.png` *(placeholder — add after capture)*
- **Mobile Screenshot (375px):** `screenshots/mobile.png` *(placeholder — add after capture)*

## Features

### Mandatory Features (F1–F6)

- **F1 — Add an Entry (Strict Validation)**
  - Fields: Date (`YYYY-MM-DD`), Subject dropdown (`Maths`, `Science`, `English`, `Social Studies`, `Computer Science`, plus `Other / Custom`), optional Topic, Minutes Studied, and interactive Confidence selector (`1–5`).
  - Inline validation rejects blank or impossible calendar dates (such as `2026-02-30`), blank or whitespace-only subjects, non-integer/zero/negative/decimal minutes, and invalid confidence ratings.
  - Saves immediately to `localStorage`, resets the form (keeping today's local date as default), shows a confirmation toast, and updates every KPI, chart, progress bar, and alert instantaneously.

- **F2 — Saved History**
  - Displays all saved sessions sorted newest first (`date` descending, then `createdAt` descending).
  - Persists across page refreshes and browser restarts via `localStorage`.
  - Responsive session cards showing Date, Subject badge, Topic, formatted duration, Confidence rating, Edit button, and Delete button, with friendly empty states.

- **F3 — Edit & Delete**
  - Edit opens a clean, accessible modal pre-filled with that session's exact values using the same strict validation as F1.
  - Delete removes the entry immediately with an **Undo** toast notification.
  - Every add, edit, or delete immediately recalculates the last 7 days total, goal progress bar, chart, weakest subject, streak, and smart alerts.

- **F4 — Filter & Search**
  - Case-insensitive search matching subject or topic.
  - Subject filter dropdown (`All Subjects` plus unique subjects present in saved sessions).
  - Date range filters (`From` and `To`).
  - Live session count (`Showing X of Y sessions`) and a `Clear filters` button whenever any filter is active.

- **F5 — Goal & Dashboard**
  - Editable **Weekly Study Hours Goal** input in the header (default: `10` hours, persisted in `studysprint_goal`).
  - Three KPI summary cards:
    1. Total hours studied in the last 7 days (`today` + the 6 days immediately before `today`).
    2. Weakest subject based on lowest average confidence across recorded sessions (for example, `Science (2.0 / 5)`).
    3. Weekly goal progress bar showing exact ratio and percentage (`5.0 / 10 hrs · 50%`), bar fill capped at 100%, turning emerald when the goal is met.
  - Responsive Recharts bar chart showing study time per subject with a **Last 7 Days / All Time** toggle, custom hover tooltip, and mobile-friendly axis labels.

- **F6 — Smart Alerts (Date-Based + Goal-Based)**
  - **Inactivity Alerts:** For each distinct subject, calculates calendar days since its most recent session relative to local today. Subjects inactive for `3+` days trigger an amber alert (`"You haven’t studied {Subject} for {N} days. Time to revise it!"`). When all subjects are recent, shows an emerald status card.
  - **Weekly Goal Alert:** Compares last 7 days total hours against the weekly target and reports either hours remaining or confirmation that the goal was reached.

### Bonus Features

- **Collapsible Focus Timer (Pomodoro):** Toggleable timer with `25 min`, `45 min`, and custom duration presets, `Start/Pause/Reset` controls, monospaced `MM:SS` countdown, and a **Log this session** button that pre-fills elapsed minutes (minimum 1) into the Add Entry form and focuses it.
- **Study Streak Badge:** Tracks consecutive study days ending today (or yesterday if nothing is logged today yet) and displays the streak in the header.
- **Data Controls:** Subtle footer controls to **Reset Sample Data** or **Clear All Data**, each protected with a confirmation prompt.

## Local Date & Timezone Handling

All date formatting, parsing, and comparisons use local calendar year, month, and day inside `src/utils/dateUtils.js`. The app avoids `new Date().toISOString().slice(0, 10)` so UTC offsets (such as IST) never shift a session to the wrong day. Calendar dates are strictly validated by checking that the constructed `Date(year, month - 1, day)` round-trips identically (rejecting impossible dates like `2026-02-30`).

## Project Structure

```text
StudySprint/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── EditSessionModal.jsx
    │   ├── FocusTimer.jsx
    │   ├── Header.jsx
    │   ├── KpiCards.jsx
    │   ├── SessionForm.jsx
    │   ├── SessionHistory.jsx
    │   ├── SmartAlerts.jsx
    │   ├── SubjectChart.jsx
    │   └── Toast.jsx
    ├── data/
    │   └── sampleData.js
    └── utils/
        ├── analytics.js
        ├── dateUtils.js
        └── storage.js
```

## Tools, Libraries & AI Tools Used

- **React 19** — UI components and state management
- **Vite** — development server and production bundler
- **Tailwind CSS v4** — responsive styling and design tokens
- **Recharts** — responsive subject bar chart and tooltips
- **lucide-react** — consistent line icons
- **Google Antigravity & Gemini** — AI-assisted engineering, UI polish, and verification

## Local Setup

```bash
cd StudySprint
npm install
npm run dev      # Start local development server
npm run build    # Create production build in dist/
npm run preview  # Preview the production build locally
```

## Data & Privacy Note

StudySprint stores all data strictly in your browser using `localStorage` under two keys:

- `studysprint_sessions` — array of study session records
- `studysprint_goal` — weekly study hours target

On first load (only when `studysprint_sessions` does not exist), the app seeds 6 fictional sample sessions so the dashboard, Science inactivity alert, weakest subject card, and charts are immediately populated. No personal information is collected, transmitted, or stored on any server.
