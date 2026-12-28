# Build plan — 2026-12 redesign

The app is rebuilt from the Design canvas "Scenario Trainer" for workplace safety training. The work starts from the `ui-v2` branch (commit 3ffb26b), which already has the responsive instructor layout. The earlier build history (steps 1 to 82 of the evacuation and first-aid version) stays in git.

Every stage is a pull request that the owner reviews; nothing is merged into `main` without the owner's "GO". Every commit runs `npm run lint`, `npm run typecheck` and `npm run build` and, for screen work, saves screenshots in `docs/screens/`.

## Stage 1 — Documents
- [x] `CLAUDE.md`: product model, constraints, scope.
- [x] `DESIGN.md`: tokens, typography, components and colour meaning from the canvas.
- [x] `docs/mvp-matrix-and-ia.md`: scope and the screen list by group.
- [x] This plan and the README.
- [x] `design/`: every canvas screen as static HTML, screenshots, illustrations and `screens.json`.

## Stage 2 — Foundation
1. [x] Tokens and Tailwind theme from `DESIGN.md`; Inter as the only font.
2. [x] Base components: buttons, back button, cards, status and course chips, icon tiles, progress bar, step strip, option card, bottom sheet, dialog, toast, avatar. They are shown on `/screens`.
3. [x] Student bottom navigation (Home, Materials, Scenarios, Exams, Progress) and the instructor sidebar, with placeholder pages.
4. [x] Content model and data: 4 courses, 14 topics, lessons with quizzes, scenarios, topic tests, the final exam; progress per account in the browser. The texts that are still to be written are listed in `docs/content-gaps.md`.
5. [x] Remove what the new scope leaves out: Ask AI, uploads and Create training, the old content import, the old evacuation-only content and their tests.

After this stage the pages are placeholders: the screens come in Stages 3 and 4. Do not merge it into `main` before the student app is ready, because `main` is published.

## Stage 3 — Student app
1. Launch, loading and sign-in (invite link, code, errors, moved to a new group).
2. Home, course switching, Your tasks, messages and notifications.
3. Materials: course, topic in every state, lesson, quiz and quiz result.
4. Scenarios: list, briefing, steps with feedback, result, review, continue or start over.
5. Exams: path to the certificate, topic test, final exam, results, certificate, extra attempt.
6. Progress.
7. Profile, settings and awards.

## Stage 4 — Instructor app
1. Sign-in and the first students (empty state, invites).
2. Overview with the course switcher, student panel, reminders, live update.
3. Message students.
4. Students, student profile, extra attempt.
5. Training: courses, final exam, rules, edit.
6. Results: topic tests, question details, final exam.
7. Content: browse, check, edit lessons and scenarios, add and import.
8. Updates & Messages.
9. Account: menu, group, profile and settings.

## Stage 5 — Final pass
Accessibility check, README, release notes, screenshots of every group.
