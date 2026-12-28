# Scenario Trainer — workplace safety training

A clickable prototype of a workplace safety training app. A student takes one training made of four courses (Fire safety, Electrical safety, Working at height, Hazardous substances) on a phone: lessons with short quizzes, practice scenarios, a topic test per topic, one final exam and one certificate valid for 12 months. An instructor follows a group on a desktop screen: progress, results, content, messages and updates.

All data is prepared and kept in this browser. There is no server, no email, no live AI and no API keys. The demo sign-in code is `482913`.

> **Redesign in progress (December 2026).** The app is being rebuilt from the new design in stages (`docs/build-plan.md`). The design rules are in `DESIGN.md`, the scope and screen list in `docs/mvp-matrix-and-ia.md`.

## Run it

Requires Node.js 20.19 or newer (developed on Node 24).

```bash
npm install
npm run dev
```

| Address | What it shows |
| --- | --- |
| http://localhost:3000 | the student app: a phone column, about 430px wide on wider screens |
| http://localhost:3000/instructor | the instructor app, designed for a 1440px wide screen |
| http://localhost:3000/screens | the base components, for design review |
| http://localhost:3000/build.json | the commit the app was built from |

To try it on a phone, connect the phone to the same Wi-Fi and open the "Network" address that `npm run dev` prints.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

`npm run test:e2e` builds the app, starts it on port 3100 and checks navigation and accessibility in a browser. The first time, run `npx playwright install`.

## Environment variables

None. No secrets are needed, and the app deploys to Vercel without configuration.

## Scope

Scope comes from `docs/mvp-matrix-and-ia.md`; see `CLAUDE.md` for the product model and constraints. Out of scope: live AI and Ask AI, students uploading their own materials, a public sign-up, real accounts, email and push, payments, dark theme, gamification.

## Status

Ready (Stage 2, foundation):
- Design tokens and the base components.
- The student bottom navigation and the instructor sidebar.
- The content model with 4 courses, 14 topics, 50 lessons and 16 scenarios (`content/`, `lib/content.ts`).
- The rules for tests, attempts, the final exam and the certificate, and progress saved per account (`lib/progress.ts`, `lib/progress-store.ts`).

Known limits:
- The pages behind the navigation are placeholders. The student screens come in Stage 3, the instructor screens in Stage 4.
- There is no sign-in yet: the student and the instructor app open at their addresses.
- Most of the learning content is still to be written: see `docs/content-gaps.md`.
