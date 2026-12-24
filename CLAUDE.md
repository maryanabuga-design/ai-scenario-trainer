# CLAUDE.md — Scenario Trainer: workplace safety training

## What this is
A clickable prototype of a workplace safety training app with two sides:

- **Student** (mobile, designed for a 390 by 844 phone screen): one training made of four courses taken in parallel, with lessons, quizzes, scenarios, a topic test per topic, one final exam and one certificate.
- **Instructor** (desktop, designed for a 1440px wide screen): one group of students, its progress and results, the training content, messages and updates.

All data is prepared and local. There is no server, no email, no live AI and no API keys.

The design source is the Design canvas "Scenario Trainer" (the 2026-12 redesign), exported to `design/`: every screen as static HTML (`design/screens/`), a screenshot of each (`design/screenshots/`), the illustrations (`design/assets/`) and the screen list in canvas order (`design/screens.json`); see `design/README.md`. If this file and the design disagree, the design wins. Ask before changing scope.

## Hard constraints
- Strictly educational. Content stays in workplace safety: fire safety, electrical safety, working at height, hazardous substances, evacuation, first aid, calling for help. Never write content that teaches weapon use, causes harm or supports combat operations.
- No live AI calls and no API keys. Checks that look automatic (for example the import check of a question file) are prepared results.
- Local data only: prepared content files in `content/`, progress in the browser (`localStorage`) per simulated account.
- Never commit secrets or `.env*` files. No environment variables are needed.
- Demo sign-in code: `482913`. It is shown on screen; no email is sent.

## Product model
- **Training** = 4 courses, taken in any order, at the same time, with one deadline for all of them (31 Dec in the demo).
  1. Fire safety: Evacuation · Calling for help and handover · First aid · Flood (4 topics)
  2. Electrical safety: Electrical hazards at work · Working near panels and cables · If someone gets a shock (3 topics)
  3. Working at height: Ladders and step stools · Platforms and scaffolds · Fall protection (3 topics)
  4. Hazardous substances: Labels and safety sheets · Storage and handling · Protective equipment · Spills and first steps (4 topics)
- **Topic** = lessons (each lesson ends with a short quiz) + one or more scenarios + one topic test.
- **Topic test**: 20 questions, 20 min, 80% to pass, 3 attempts 24 h apart. It opens when the topic's lessons are read.
- **Final exam**: one for the whole training, 60 questions from all 4 courses, 60 min, 80% to pass, 3 attempts 24 h apart. It opens when all 14 topic tests are passed.
- **Certificate**: one for the whole training, valid 12 months.
- **Extra attempt**: when a student has used all attempts, the instructor can allow one more attempt with revision tasks.
- Quizzes and scenarios are practice: they never count towards a test, the exam or the certificate.
- A student belongs to one group at a time. Moving to a new group keeps certificates only (Profile → Awards); old groups cannot be opened.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS. Read `AGENTS.md` before writing Next.js code.
- Deploy: Vercel. No environment variables.

## Design
Follow `DESIGN.md` exactly: tokens, typography, components, colour meaning and tone. If a needed token or component is missing, add it to `DESIGN.md` first, then use it. Use CSS variables from the tokens; no hard-coded colours in components.

Short version: Inter, a black and white interface on a light grey page, white cards with a thin border, black primary buttons. Colour only carries meaning (status, content type, per-course accent); never decoration.

## Scope
Source of truth: `docs/mvp-matrix-and-ia.md` (screen groups from the canvas). Build order and status: `docs/build-plan.md`.

Out (do not build): live AI and Ask AI, uploading the student's own materials and generating training from them, a public sign-up, real accounts and email, payments, dark theme, gamification.

## Repo structure
```
app/            routes
components/     UI components (one folder per component)
lib/            scoring, progress and data helpers
content/        prepared course content (workplace safety)
docs/           scope, build plan and decisions
design/         exported design screens (reference only, not built or imported)
public/
```

## Git and quality rules
- Work on a branch; nothing goes to `main` without the owner's explicit "GO".
- Server pages and layouts import only pure content helpers; anything that reads progress from the browser lives in client components.
- Small commits with conventional messages (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
- Run `npm run lint`, `npm run typecheck` and `npm run build` before each commit.
- Keep `README.md` current: what it is, how to run, scope, known limits.
- No dead code, no stray `console.log`, no TODOs without a note in `docs/`.
- Repository files and commit messages describe the product only.

## Working style
- Propose a short plan before large changes. Build one screen group at a time (the groups in `design/screens.json`) and check each screen against its file in `design/screenshots/` and `DESIGN.md`.
- Ask when a product decision is unclear instead of guessing.
