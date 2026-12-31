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
4. [x] Content model and data: 4 courses, 14 topics, lessons with quizzes, scenarios, topic tests, the final exam; progress per account in the browser. The approved texts were added later and nothing is missing: see `docs/content-gaps.md`.
5. [x] Remove what the new scope leaves out: Ask AI, uploads and Create training, the old content import, the old evacuation-only content and their tests.

After this stage the pages are placeholders: the screens come in Stages 3 and 4. Do not merge it into `main` before the student app is ready, because `main` is published.

## Stage 3 — Student app
One pull request per group into `feat/stage-2-foundation`, in this order: 1, 2, 3, 4, 5, 6, 7.

Decisions:
- The demo always takes place on 17 Dec 2026 (`lib/demo-date.ts`), so "2 weeks left" stays true.
- The invite opens a student who has done nothing; signing in with the code opens the student with progress (`lib/demo-progress.ts`).
- Every number on the screens is calculated from that progress, so some differ from the design pictures.
- Privacy policy and Terms of use are left out until their texts exist.
- The next task, "Your tasks" and the notifications are calculated from the progress (`lib/tasks.ts`, `lib/notifications.ts`). Scenarios nobody started are practice and not listed as tasks.
- A lesson is read when its quiz is opened and done when the quiz is finished. The first try counts in the progress; a retake is practice.
- The next step of a topic (`lib/topic-step.ts`) suggests a scenario before the first try at the test. A scenario with less than 60% right steps is "worth another try".
- The list and the progress show the first run of a scenario, like the quizzes. The advice "worth another try" looks at the last run.
- Only "Evacuating a crowded hall" has a picture for every step; the other scenarios show their own picture. The design list for Electrical safety has the pictures in the wrong rows, so the app matches them to the scenarios.
- Every topic that is passed lists its scenarios under "Practise again".
- A test can be closed and opened again while its time runs: the answers are saved and the timer goes on. Only "Leave and end attempt" ends it without a score. When the time is over, the answers so far are sent, on every screen and also when the app was closed.
- A revision task counts only when it is done after the instructor gave the extra attempt. A lesson is read again when its quiz is opened.
- "Courses to revise" lists the courses under the pass mark. For this, every final exam question in `content/final-exam.json` has the topic it belongs to.
- The final exam and its extra attempt are tasks in every course, because they belong to all of them.
- The two older layouts for the extra attempt (a step bar on the path card, the row of courses on Home) follow the newer Exams and Home screens.
- The search in Materials looks through topic and lesson names in all courses.
- Progress uses first tries (`lib/readiness.ts`): the readiness is the average of the last 30 days in all courses. A topic shows its practice score, and the score of its test once it is passed. A topic at 80% or more that is not passed yet is "On track"; the design has no example of it.
- "What to practise next" lists the lowest first scores. A quiz or scenario leaves the list when its last try had no mistakes. A scenario that was not done takes the last place when the lessons of its topic are read.
- Profile has a "Demo" section with "Skip the 24-hour wait for tests" and "Reset demo progress". The help screens open from Profile with their own addresses, so "Got it" leads back to Profile.
- "Contact your instructor" opens the email app with an example address, as in the design. Messages in the app stay on Home.
- The notification settings are saved, but nothing is sent and the list in the app shows everything: there is no email or push in the demo.
- The certificates of earlier trainings (`content/awards.json`) are examples. They show the dates, but no score: the design has none. A student from the invite link has no earlier certificates.
- "Skip the 24-hour wait for tests" and "Reset demo progress" are not in the design: they are for the demo only.

1. [x] Launch, loading and sign-in (invite link, code, errors, moved to a new group). Screenshots: `docs/screens/stage-3-sign-in/`.
2. [x] Home, course switching, Your tasks, messages and notifications. Screenshots: `docs/screens/stage-3-home/`.
3. [x] Materials: course, topic in every state, lesson, quiz and quiz result. Screenshots: `docs/screens/stage-3-materials/`.
4. [x] Scenarios: list, briefing, steps with feedback, result, review, continue or start over. Screenshots: `docs/screens/stage-3-scenarios/`.
5. [x] Exams: path to the certificate, topic test, final exam, results, certificate, extra attempt. Screenshots: `docs/screens/stage-3-exams/`.
6. [x] Progress. Screenshots: `docs/screens/stage-3-progress/`.
7. [x] Profile, settings and awards. Screenshots: `docs/screens/stage-3-profile/`.

## Stage 4 — Instructor app
One pull request per group into `feat/stage-2-foundation`.

Decisions:
- The invite link opens a new instructor whose group is empty, and starts again every time it is accepted. Signing in with the code opens the instructor whose group is already learning; The student and the instructor sign in separately.
- Nobody can join a new group in the demo, so its students stay "Invited".
- The design has an older Overview behind the welcome message; the app shows the newer one. The invite by one shared link is left out of the welcome text, because the newer screens invite by email only.
- The design has the menu of an invited student, but no screens behind it: "Change email" and "Remove from group" use the instructor dialog, "Send invite again" the toast.
- An email with a typo stays in the field with a message. An email that is already in the group, or in another group (`content/other-group-emails.json`), is not added.
- "Add 24 example students" is not in the design: it is for the demo only.

- Every number on Overview is calculated from the progress of 26 students (`content/group-students.json`), so a few differ from the design pictures: the readiness, the weakest topic and how many students read a topic or played every scenario.
- A student needs attention with no attempts left, when falling behind (less than half of the topic tests passed and fewer than 3 lessons in 7 days), with a practice score under 60%, after 7 days without the app, or with no lesson opened (`lib/student-status.ts`). A certificate, or a finished course, clears it.
- The demo student in the group has the progress of the student app in this browser. A reminder shows up in the student's notifications and a message in the student's messages.
- "Invite students" uses the same dialog as "Add students", with a list instead of the email chips in the design.
- The message field starts empty and the ideas above it fill it in, so nobody sends a text they did not choose. In the design it is already filled in.
- The texts use the name of the student instead of "he" or "she", and "On a phone" instead of "On her phone".
- A message from "Message students" goes to the notifications of the student, as the design says, not to Messages. Students who have not joined get it by email only.
- The prepared text of "Message students" follows who gets it until the instructor changes it. The design has no text for "Haven’t joined", so the app has its own.
- With one course chosen on Overview, "Need attention" in "Message students" means the problems in that course.
- When the last chosen student is removed, the list "To" comes back empty, so nothing goes to the whole group by mistake.
- The rows of the training and course progress lead to Students, "Resend invites" to its "Not joined" list.
- The course chosen on Overview stays chosen on Students, and the other way round. With one course, Students has the filters of Overview: "Finished" and "Not started" instead of "Certified".
- An invite can be sent again once a day. When only some invites can be sent, the message on Students says how many.
- Students can be sorted by name, readiness, topic tests and last active. The design says "Sort" but shows no control: the column titles sort.
- The prepared students have only scores (`content/group-students.json`). Their answers are made up from the score, always the same ones, with most mistakes in the weakest course (`lib/attempt-answers.ts`). The suggested revision tasks come from these answers.
- An extra attempt is given per test, also for a topic test, and only once. The deadline can move by up to 14 days after the training deadline. The reason is seen only by the instructor, on the profile.
- "Cancel" takes the extra attempt away at once, and the message has "Undo". "Not now" hides the question until the profile is opened again.
- A single lesson is a revision task with its quiz: the task is done when the quiz is finished again. "Add a task" has the four courses as filters, because the final exam is about all of them; the design has the topics of one course.
- A profile has no "Send reminder" while the student waits for the instructor: a reminder says what the next step is, and there is none.
- The answers show the explanation of a question instead of "Covered in Lesson 2": the questions have no link to a lesson. When a test has several attempts, the page can switch between them.
- Some texts are neutral instead of "he" or "she", for example "If this person isn’t in the group yet, invite them."
- What the instructor changes in Training is real: the student app in the same browser shows the new deadline, rules, topics and lesson texts (`lib/training-changes.ts`). "Undo all changes in the training" puts everything back; it is not in the design.
- Results stay as they are after a change of the rules. An attempt that is running keeps the rules it started with. The number of attempts can only go up, to 5 at most, because students may have used theirs. A topic test has 10, 15 or 20 questions: there are 20 prepared ones. The final exam keeps its pass mark and its 60 questions.
- "Add or remove courses" is "Add or remove topics, change their order": there is no content for a fifth course, and the final exam needs all four. A course keeps at least one topic. When a topic is removed, its results are kept and the final exam stays the same.
- A new topic has no lessons yet. Only the instructor sees it, so it cannot block the final exam.
- "Something else" shows that the request was sent; nothing leaves the browser.
- The automatic reminders are saved as a setting, but nothing is sent. "Sent this week" is calculated from the group.
- A student is stuck in a topic after a failed attempt, or with a problem on Overview while the topic is not passed.
- Pace compares the passed topic tests with one topic a week since a student joined, on average.
- The lesson editor also has the introduction of a lesson, which the design leaves out. Moving a section works with "Move up" and "Move down" only.
- "See as a student" opens the lesson in a side panel, also with changes that are not saved.
- The wrong answers in the quizzes of the prepared students are made up from their scores, like the ones in the tests.
- In Results every student counts once, with the best attempt. The test is in the address, so other pages can open the right one.
- Some prepared students failed a topic test before they passed it, or have not passed it yet (`failedTests` in `content/group-students.json`). Nobody has used all attempts at a topic test: it would change the numbers on Overview.
- The questions of a test have no link to a lesson, so Results leaves out "Lesson: …", like the answers in the profile.
- "Most correct first" is the order of the design. The app can also show the hardest questions first.
- "Check wording" stands next to a question under the pass mark where at least three out of four mistakes are the same answer. When the mistakes are spread out, the details say it is a knowledge gap. The design has no rule for it.
- "Close to passing" opens the same panel for a topic test and the final exam: who is up to 10 points under the pass mark. In the design, a topic test leads to Students.
- What is open in Content is in the address, so Results and Training can open a lesson, a scenario or a question there.
- A low score in Content is under 65%, for a quiz, a scenario or one question of a test. The design gives no number. "Needs a fix", "Low scores" and "Drafts" count the course that is shown.
- Questions that are not published have their own place in the list ("Not published"), so they can be found without a filter. The three prepared ones are in `content/content-drafts.json`.
- A changed question reaches new attempts only; old attempts keep the version they were taken with. New questions of a topic test are asked first and the test keeps its length, so the last ones wait. In the final exam a new question takes the place of one of the same topic: it always has 60.
- A new lesson is live when its quiz has a question, because a lesson is done when its quiz is finished. It does not close a topic test that is open. There is room for 10 new lessons and 10 new scenarios.
- **The file check is prepared.** The app does not read the chosen file: it shows the result for an example file with 20 questions (`content/example-import.json`). The page does not say so; README does. The same question is not added twice. "Add another file" is "Choose another file", because there is one example.
- The cover of a lesson is one of the pictures of the app; there is no upload. The picture is the one students see after the first section.
- Sections and steps are moved with "Move up" and "Move down", without the drag handles of the design. The editor also has what students see and the design leaves out: the introduction of a lesson, the role and the goal of a scenario and the question of a step.
- Every choice of a scenario can have its own feedback. The prepared scenarios have one explanation per step: students read it after every choice until the instructor writes more.
- A question that is live can be changed but not deleted, and its type stays: old results need it.
- "Published by you · 14 Nov" is shown only for what the instructor really published or changed.
- Updates are calculated from the group and the content, so an update is gone when its work is done: the extra attempt is given or the questions are fixed. An update is read after one of its buttons or "Mark all as read"; the same update then does not pop up on Overview.
- "New fire safety rules from 1 Jan · Updated lessons are ready in Content" is left out: there are no such lessons. The news from Scenario Trainer is about the file check, which exists.
- The new reply comes from Chloe Martin, as in the design. The demo student has a conversation too: what they write in the student app shows up in Messages, and the answer in the student app.
- A message becomes read when its conversation is open, so the dot of the design is only on conversations that are not open.
- "New message" opens "Message students", as in the design. A conversation with one student starts from the search, also with a student who has no messages yet. Only students who joined are there.
- The conversation with the whole group shows what was sent to everyone. It is a notification for the students, as before. Messages to a part of the group are only in Updates, under "Sent to group".
- The demo has students and results for one group. The other two are in the group menu and on "Profile and settings", but choosing one opens a message that says so (`content/groups.json`). A new instructor has one group.
- The name and the photo of the instructor from "Profile and settings" are what the demo student sees in Messages, Profile and Notifications. The certificate and the invite screens of the student keep the prepared name.
- "Change photo" is "Add photo" while there is none. "Edit details" has no screen in the design: it is a dialog with the name and the phone, and removes a photo.
- The email settings are saved, but nothing is sent, and the page says so. "Email", "Contact support" and "Send feedback" open the email app with an example address.
- "Help centre", "Terms of use" and "Privacy policy" are left out until their texts exist.

1. [x] Sign-in and the first students (empty state, invites). Screenshots: `docs/screens/stage-4-first-students/`.
2. [x] Overview with the course switcher, student panel, reminders, live update. Screenshots: `docs/screens/stage-4-overview/`.
3. [x] Message students: the whole group, a part of it or chosen students. Screenshots: `docs/screens/stage-4-message-students/`.
4. [x] Students, student profile with test answers, extra attempt. Screenshots: `docs/screens/stage-4-students/`.
5. [x] Training: courses, topics, lessons, final exam, rules, edit. Screenshots: `docs/screens/stage-4-training/`.
6. [x] Results: topic tests, question details, final exam. Screenshots: `docs/screens/stage-4-results/`.
7. [x] Content: browse, check, edit lessons and scenarios, add and import. Screenshots: `docs/screens/stage-4-content/`.
8. [x] Updates & Messages: news of the group and the content, the question check, conversations with students. Screenshots: `docs/screens/stage-4-updates-messages/`.
9. [x] Account: menu, group, profile and settings. Screenshots: `docs/screens/stage-4-account/`.

## Stage 5 — Final pass
1. [x] Accessibility check of every page, with tests that keep it: `docs/final-pass.md`.
2. [x] README and release notes: `docs/release-notes.md`; how to publish: `docs/release-plan.md`.
3. [x] Screenshots of every group, taken again from the finished app: `docs/screens/README.md`.

Still to do, only after the owner's "GO": merge `feat/stage-2-foundation` into `main`.
