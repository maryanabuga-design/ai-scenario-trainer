# Release notes: the redesign (December 2026)

What changes compared with the version that is live now (`main`, commit `01e6999`). The app is rebuilt from the new design, for the student and for the instructor.

## In one paragraph
Scenario Trainer is now a workplace safety training with four courses that a student takes at the same time: Fire safety, Electrical safety, Working at height and Hazardous substances. There is one deadline, one final exam and one certificate. The student app is made for a phone, the instructor app for a desktop screen, and both work on the same data in the browser.

## Student app
- **Sign-in:** an invite link or an email with a code; clear screens for a wrong code, an unknown email, an old link and a move to a new team.
- **Home:** the next task, the current course, messages and notifications. The course can be changed on every tab.
- **Materials:** 14 topics with 50 short lessons. Every lesson ends with a quiz that explains each answer.
- **Scenarios:** 16 practice scenarios with feedback after every step.
- **Exams:** a test for each topic, one final exam with a timer, three attempts each, and a certificate that can be printed or saved as PDF.
- **Progress and Profile:** readiness for the exam, what to practise next, earlier certificates, notification settings.

## Instructor app
- **First students:** invite them by email and follow who has joined.
- **Overview and Students:** who needs help and why, a full profile with the answers of every test, reminders, messages, one more attempt with revision tasks.
- **Training and Content:** move the deadline, change rules and topics, edit lessons, scenarios and questions, write new ones. The student app follows.
- **Results:** scores, the hardest questions, who is close to passing.
- **Messages, Updates and Account:** conversations, news that needs a decision, details, photo and email settings.

## Removed
Ask AI, uploads by students, trainings made from those uploads, checklists, saved notes and joining with a code are gone. An old address that no longer exists shows "We can’t find this page" with the way back to both apps. See "Scope" in `README.md`.

## Good to know
- Progress saved by the version that is live now is not carried over: the training is a different one. Everybody starts with the demo data.
- All data stays in the browser. Nothing is sent by email or to a server.
- The demo date is always 17 December 2026.
- The other limits are in `README.md`, "Known limits". Differences from the design are in `docs/build-plan.md`, "Decisions".

## Checks
- 1,564 unit tests and 115 browser tests.
- An accessibility check of every kind of page (`docs/final-pass.md`).
- Screenshots of every screen group (`docs/screens/README.md`).
