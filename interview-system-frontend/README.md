# SentryPanel — Frontend

React + Vite + Tailwind v4 UI for the AI-Powered Candidate Screening & Interview System.
Talks to the FastAPI backend in `interview-system-backend/` over plain REST — no backend
changes required.

## Setup

```bash
cd interview-system-frontend
npm install
cp .env.example .env     # edit VITE_API_BASE_URL if your backend isn't on localhost:8000
npm run dev               # http://localhost:5173
```

## Build for production

```bash
npm run build              # outputs to dist/
npm run preview            # serve the production build locally to sanity-check it
```

## Structure

```
src/
├── App.jsx                  # 3-stage flow controller (landing -> interview -> report)
├── index.css                 # Tailwind v4 import + design tokens (@theme block)
├── lib/
│   ├── api.js                # all fetch calls, one function per backend endpoint
│   └── roles.js               # display metadata for role cards (labels/icons/descriptions)
├── components/
│   ├── Shell.jsx               # page chrome: header (logo + live health pill)
│   ├── Logo.jsx
│   ├── HealthPill.jsx           # polls GET /api/health every 30s
│   ├── ErrorBanner.jsx          # global toast for API failures
│   ├── ScoreRing.jsx            # radial score visualization (report screen)
│   └── StageRail.jsx            # unused-by-default stepper primitive, kept for extension
└── screens/
    ├── LandingScreen.jsx        # resume upload (drag/drop) + role selection
    ├── InterviewScreen.jsx      # one question at a time, progress bar, answer textarea
    └── ReportScreen.jsx          # score ring, summary, per-question breakdown w/ sources
```

## Design system

- **Palette**: ink navy (`#0B1220`) + warm parchment (`#F7F4ED`) base, ember orange
  (`#E8854A`) primary accent, signal teal (`#2DD4BF`) for strong scores, violet
  (`#5B4F9E`) for secondary/meta UI, coral for weak scores/errors.
- **Type**: Fraunces (display/serif headlines), Inter (UI/body), JetBrains Mono
  (scores, code-like data, source citations).
- All tokens live in `src/index.css` under the `@theme` block (Tailwind v4 CSS-first
  config — there is no `tailwind.config.js`).

## Notes

- No `localStorage`/`sessionStorage` used — all flow state lives in React state in
  `App.jsx` and is intentionally lost on refresh (matches a single-sitting interview
  session model; resuming a session would need a small backend addition first).
- `ReportScreen` polls `GET /api/report/{id}` a few times if `average_score` isn't
  written yet (covers the brief gap between the final `/api/interview/answer` call
  returning and `mark_complete()` finishing its Mongo write).
