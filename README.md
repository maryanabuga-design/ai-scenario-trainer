# Scenario Trainer — workplace safety training

A clickable prototype of a workplace safety training app. A student takes one training made of four courses (Fire safety, Electrical safety, Working at height, Hazardous substances) on a phone: lessons with short quizzes, practice scenarios, a topic test per topic, one final exam and one certificate valid for 12 months. An instructor follows a group on a desktop screen: progress, results, content, messages and updates.

All data is prepared and kept in this browser. There is no server, no email, no live AI and no API keys. The demo sign-in code is `482913`.

The design rules are in `DESIGN.md`, the scope and screen list in `docs/mvp-matrix-and-ia.md`, the decisions in `docs/build-plan.md`, what is new in `docs/release-notes.md` and pictures of every screen group in `docs/screens/README.md`.

## Run it

Requires Node.js 20.19 or newer (developed on Node 24).

```bash
npm install
npm run dev
```

| Address | What it shows |
| --- | --- |
| http://localhost:3000 | the student app: a phone column, about 430px wide on wider screens |
| http://localhost:3000/invite | the first visit from an invite link, with no progress |
| http://localhost:3000/invite/expired | an invite link that no longer works |
| http://localhost:3000/moved | the student was moved to a new team |
| http://localhost:3000/instructor | the instructor app, designed for a 1440px wide screen |
| http://localhost:3000/instructor/invite | the first visit of an instructor, with an empty group |
| http://localhost:3000/instructor/invite/expired | an instructor invite link that no longer works |
| http://localhost:3000/screens | the base components, for design review |
| http://localhost:3000/build.json | the commit the app was built from |

To sign in as the student, use `maryana@example.com` and the code `482913` (both are shown on the screen). This student already has some progress. The instructor signs in at `/instructor` with `iryna.koval@example.com` and the same code.

To try it on a phone, connect the phone to the same Wi-Fi and open the "Network" address that `npm run dev` prints.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

`npm run test:e2e` builds the app, starts it on port 3100 and checks the main flows and the accessibility of every kind of page in a browser (`docs/final-pass.md`). The first time, run `npx playwright install`.

## Environment variables

None. No secrets are needed, and the app deploys to Vercel without configuration.

## Scope

Scope comes from `docs/mvp-matrix-and-ia.md`; see `CLAUDE.md` for the product model and constraints. Out of scope: live AI and Ask AI, students uploading their own materials, a public sign-up, real accounts, email and push, payments, dark theme, gamification.

## What is in it

- Launch and sign-in of the student app: splash, invite, name check, code, errors, moved to a new team, log out.
- Home with the next task, changing the course, Your tasks, messages to the instructor, notifications.
- Materials: the course with search and filters, topics in every state, lessons, quizzes with an explanation after each answer, results and review.
- Scenarios: the list, briefing, steps with feedback, result, review, continue or start over.
- Exams: the path to the certificate, topic tests and the final exam with a timer, results, review, the certificate and one more attempt from the instructor.
- Progress: the final exam readiness, the score per topic and what to practise next.
- Profile: details with a photo, awards with earlier certificates, notification settings, help, log out.
- Instructor sign-in, invite and the first students: add them by email, send an invite again, change an email, remove.
- Instructor Overview: the group in numbers for all courses or one, who needs help, the student panel with reminders and messages, inviting more students.
- Message students: one message to the whole group, a part of it or chosen students.
- Students: search, filters, sorting, messages and invites for several students at once; the full profile of a student with the answers of every test; one more attempt with revision tasks and a deadline.
- Training: courses, topics and lessons with the results of the group, the final exam, rules and automatic reminders; the instructor can move the deadline, change rules and topics and edit lessons, and the student app follows.
- Results: every topic test and the final exam with scores, the answers to each question, who got it wrong, who is close to passing and who is ready for the exam.
- Content: every lesson, scenario, test and exam question with its results; edit them, preview them as a student, write new ones or check a file with questions; the student app follows.
- Messages and Updates: conversations with students, messages to the whole group, and what needs attention in the group and the content.
- Account of the instructor: the account menu, the groups, and "Profile and settings" with the details, a photo, email settings and who to contact.
- Design tokens and the base components.
- The student bottom navigation and the instructor sidebar.
- The content model with 4 courses, 14 topics, 50 lessons and 16 scenarios (`content/`, `lib/content.ts`).
- The rules for tests, attempts, the final exam and the certificate, and progress saved per account (`lib/progress.ts`, `lib/progress-store.ts`).

## Known limits

- The instructor app is made for a desktop screen: in a window narrower than 1024px it scrolls sideways.
- The check of a question file is a prepared example: the app never reads the file you choose. It stays on your computer, and every file gets the same result.
- Only one group of the instructor has students and results; the other two can be seen in the group menu, but not opened. The invite shows the instructor app with an empty group.
- The email settings of the instructor are saved, but no email is sent.
- Students invited by a new instructor stay "Invited": nobody can join in the demo.
- Notification settings are saved, but nothing is sent. "Contact your instructor" opens the email app with an example address.
- Privacy policy, Terms of use and the Help centre are left out until their texts exist.
- Earlier certificates in Awards are examples.
- Both sign-ins are simulated: one email each, and one code that is shown on the screen. No email is sent.
- After "Open my training" on the moved screen the student sees the same training: the new team has none of its own.
- Because the demo date never changes, the 24 hours between two attempts do not pass by themselves. "Skip the 24-hour wait for tests" in Profile, in the "Demo" section, opens the next attempt of every test that is waiting.
- "Reset demo progress" in Profile puts the progress back to the start of the demo. The name, the photo, the settings and the messages stay. It only changes data in this browser.
- The answers of the prepared students are made up from their scores. Only the demo student has real ones.
- The certificate number, the code on it and the address to check it are examples, and the link opens the certificate only in this browser. "Download PDF" opens the print window of the browser, where the certificate can be saved as PDF.
- The topics and scenarios of Working at height and Hazardous substances have an icon instead of a picture: the design has no illustrations for them.
- Nobody answers by themselves: open the student and the instructor app in the same browser to see messages and reminders on both sides. Only the demo student, Maryana Buga, can be opened as a student.
- The automatic reminders in Training are a setting only: nothing is sent. A new topic has no lessons, so students do not see it. "Something else" in "Edit training" sends nothing.
- The demo date is always 17 December 2026.
