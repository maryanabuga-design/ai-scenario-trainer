# Scope and information architecture

Source: the Design canvas "Scenario Trainer" (2026-12 redesign). If this file and the canvas disagree, the canvas wins. Ask the owner before changing scope.

## Scope

In:
- **Student app (mobile):** launch, sign-in with an invite link or an email code, Home with the current course (a course card with Change; the chosen course applies to the whole app) and tasks, Materials (course → topic → lessons with quizzes), Scenarios, Exams (topic tests, final exam, extra attempt), Progress, Profile with messages, notifications and awards, the certificate.
- **Instructor app (desktop):** sign-in, the first students and invites, Overview with a course switcher, messages to students, Students and a student's profile (including giving an extra attempt), Training (courses, final exam, rules, reminders), Results (topic tests, questions, final exam), Content (browse, check, edit, add and import), Updates & Messages, Account.
- Prepared content for 4 courses and 14 topics, kept in `content/`.
- Progress per simulated account in this browser.

Out: live AI and Ask AI; students uploading their own materials or generating training; a public sign-up; real accounts, email and push; payments; dark theme; gamification; a student desktop layout.

## Rules that shape every screen
- Topic test: 20 questions, 20 min, pass mark 80%, 3 attempts 24 h apart; opens when the topic's lessons are read.
- Final exam: 60 questions from all 4 courses, 60 min, pass mark 80%, 3 attempts 24 h apart; opens when all 14 topic tests are passed.
- Certificate: one for the whole training, valid 12 months.
- One deadline for all courses (31 Dec in the demo); courses in any order, at the same time.
- Quizzes and scenarios are practice only.
- "Continue" on Home opens the exact step or question; an unfinished scenario or quiz opened from elsewhere asks "Continue or start over".
- Moving to a new group keeps certificates only; old groups cannot be opened.
- Demo date: about 17 Dec. Demo sign-in code: 482913.

## Screens by group
The list follows the rows of the canvas. Each line is one screen or state; the files are in `design/screens/` (see `design/screens.json`).

### 1 · Launch and loading

- Splash (app launch)
- Loading (black, full app)
- Loading inside the app (skeleton)
- Splash → Home transition

### 2 · Sign-in: invite link, sign in with a code, errors, moved to a new team

- Email invite link
- Check your name (first time) → Home
- Opened the app · Sign in
- Enter the code
- Error · email not found
- Error · wrong code
- Old invite link · sign in instead
- Moved to a new team (existing account) → Home

### 3 · Home: first visit · current course (Change switches the course for the whole app) · tasks · messages · notifications

- Home — first visit: nothing started, Fire safety is the current course
- Home — first visit: Electrical safety is the current course
- Home — current course Fire safety, Change opens the course list
- Choose a course — changes the course in the whole app
- Home — switched to Electrical safety: the course card and the whole app show the new course
- Your tasks — opened from “2 more tasks” on Home
- Messages — conversation with the instructor, reply
- Reply sent
- Notifications — system reminders only
- Notifications — deadline moved

### 3b · After switching to Electrical safety: Materials → every topic state — lessons (each ends with a quiz) → scenario → topic test

- Materials — Electrical safety (current course): description and topics
- Topic — not started
- Topic — lesson in progress
- Topic — lesson read, quiz not taken
- Topic — lessons done, time to practise
- Topic — scenario went badly, worth another try
- Topic — scenario done, ready for the test
- Topic test — details (Electrical hazards)
- Topic test — start your first try?
- Topic — test not passed, next try tomorrow
- Topic — no tries left, ask your instructor
- Topic — passed, with Practise again (replay scenario, retake quizzes)
- Scenario — briefing, play again (A frayed cable, Electrical)
- Scenario step — A frayed cable (Electrical)
- Scenario result — practice only (Electrical)
- Lesson — Keeping a safe distance from panels (Electrical)
- Quiz — question (Electrical)
- Quiz result — lesson complete (Electrical)
- Scenarios — Electrical safety (current course)
- Exams — Electrical safety (current course)
- Progress — Electrical safety (current course)

### 4 · Learning: topic → lesson → quiz → result

- Materials — Fire safety (current course): description and topics
- Topic — Evacuation passed, Practise again
- Lesson — Moving through smoke (Evacuation, read again)
- Quiz — retake from a passed topic (Evacuation)
- Topic — Calling for help passed
- Topic — First aid: lessons done, scenario next, test open
- Topic — Flood, lesson in progress (Retake quiz on done lessons)
- Quiz — retake (Flood, best score kept)
- Lesson — Moving to higher ground (Flood, in progress)
- Lesson — Before the water rises (Flood, done: Retake the quiz)
- Quiz — no answer chosen yet
- Quiz — question
- Quiz — wrong answer feedback
- Quiz — true or false
- True or false — feedback
- Quiz — choose all that apply
- Choose all — feedback
- Quiz — put in order
- Put in order — feedback
- Result — quiz summary
- Result — review answers (mid-topic, next lesson)
- Result — last lesson of a topic, scenario next
- Quiz — left before the end: continue or start over

### 5 · Scenarios: briefing → steps → result → review

- Opened from the info button
- Scenarios — list
- Scenario — briefing
- Scenario — briefing, played before (Evacuating a crowded hall)
- Step 1 — the alarm sounds
- A · Decision 2 — scene per step
- A · Consequence (bottom sheet)
- A · Step 3 — the scene changes
- Step 4 — closed door
- Step 5 — someone walks slowly
- Step 6 — at the assembly point
- Result — scenario summary (same template)
- Result — not quite there yet
- Scenario — review answers
- Scenario — left before the end: continue or start over

### 6 · Exams tab: the path to the certificate

- Opened from the info button
- Exams — course path, first visit
- Exams — course path, 2 tests passed
- Training details

### 7 · Topic test: details → start confirm → questions → finish → result

- Topic test — details (First aid)
- Topic test — start confirm
- Topic test — question
- Topic test — finish dialog
- Topic test — result

### 8 · Final exam: details → start confirm → questions → finish

- Final exam — details (after all tests passed)
- Final exam — start confirm
- Final exam — question, not answered yet
- Final exam — question, answered
- Final exam — leave dialog
- Final exam — finish dialog

### 9 · Final exam result: passed → certificate · not passed · no attempts left

- Final exam — passed
- Course certificate
- Final exam — not passed yet
- Final exam — no attempts left

### 10 · Extra attempt from the instructor: revision tasks → attempt opens → start confirm

- Home — extra attempt given
- Notifications — extra attempt
- Final exam — extra attempt
- Final exam — extra attempt open
- Final exam — extra attempt, start confirm
- Exams — path with extra attempt
- Exams — extra attempt for a topic test
- Topic test — revision tasks

### 11 · Progress

- Progress — no data yet
- Progress — Fire safety (current course)

### 12 · Profile, settings · messages with the instructor · notifications

- Profile — several certificates as awards
- Awards — all certificates (from Profile)
- Edit details
- Notification settings (from Profile)

### Instructor (desktop)

### I1 · Sign-in: invite link → details → welcome, sign in with a code, errors

- Instructor — 1 · Email invite link
- Instructor — 2 · Check your details
- Instructor — 3 · Welcome (first visit)
- Instructor — Opened the app · Sign in
- Instructor — Enter the code
- Instructor — Error · email not found
- Instructor — Error · wrong code
- Instructor — Old invite link · sign in instead

### I2 · First students: empty overview → add students (emails) → invites sent → waiting for students to join

- Instructor — Overview, no students yet
- Instructor — Add students (empty field)
- Instructor — Add students (24 emails)
- Instructor — Invites sent
- Instructor — Overview, students invited
- Instructor — Invited student: change email, resend, remove

### I3 · Overview: student details, reminder, live update, invite more students

- Instructor — Overview
- Instructor — Overview, switched to Electrical safety: message
- Instructor — Overview, Electrical safety
- Instructor — Overview, all students tab
- Instructor — Overview, student details
- Instructor — Overview, message to student
- Instructor — Overview, message sent
- Instructor — Overview, reminder preview
- Instructor — Overview, reminder as message
- Instructor — Reminder sent (confirmation)
- Instructor — New update while working (top right)
- Instructor — Invite students (from Overview)
- Instructor — Invite students, emails to fix
- Instructor — Invites sent (confirmation)

### I4 · Message students: whole group or chosen students

- Instructor — Message your group
- Instructor — Send a message, choose recipients
- Instructor — Message, choose students
- Instructor — Message to chosen students
- Instructor — Message sent to 3 students

### I5 · Students: list, select, filters, resend invites

- Instructor — Students
- Instructor — Students, 3 selected
- Instructor — Students, needs attention (from Overview)
- Instructor — Students, not joined (resend)
- Instructor — Invites sent again (confirmation)
- Instructor — Students, no results

### I6 · Student details → full profile → extra attempt needs permission → allowed, give one more attempt with tasks

- Instructor — Student details
- Instructor — Give one more attempt
- Instructor — Give one more attempt, add a task
- Instructor — Give one more attempt, tasks added
- Instructor — One more attempt given (confirmation)
- Instructor — Student profile (Sofia)
- Instructor — Student profile, extra attempt needs permission
- Instructor — Student profile, extra attempt allowed
- Instructor — Student profile, tooltips on hover
- Instructor — Student profile → Evacuation test answers
- Instructor — Student profile, choose a course

### I7 · Training: all courses, final exam, rules → course → topic → lesson, edit training

- Instructor — Training, all courses
- Instructor — Training, Fire safety course
- Instructor — Training → Electrical safety course
- Instructor — Training → Working at height course
- Instructor — Training → Hazardous substances course
- Instructor — Topic (Evacuation)
- Instructor — Lesson (Responding to an alarm)
- Instructor — Edit lesson (from Training)
- Instructor — Edit training · Deadline
- Instructor — Edit training · Topics
- Instructor — Edit training · Rules
- Instructor — Edit training · Something else (message to the Scenario Trainer team)

### I8 · Results: topic tests, question details, final exam

- Instructor — Results
- Instructor — Results, early state: no one has taken the Flood test yet
- Instructor — Results, question details
- Instructor — Results, final exam
- Instructor — Final exam, ready not started (panel)
- Instructor — Final exam, close to passing (panel)

### I9 · Content: browse, check questions, edit lessons and scenarios

- Instructor — Content, nothing selected
- Instructor — Content
- Instructor — Content, Evacuation test (all questions)
- Instructor — Content, edit question
- Instructor — Edit lesson
- Instructor — Edit scenario

### I10 · Add content: what → where → how, upload a file, write questions, publish

- Instructor — Add content · 1 What
- Instructor — Add content · 2 Where
- Instructor — Add content · 3 How
- Instructor — Upload a file
- Instructor — Write questions
- Instructor — Check uploaded file
- Instructor — Fix a question from the file
- Instructor — Questions published (confirmation)

### I11 · Updates & Messages: unread, changes requested, all caught up, chat with a student

- Instructor — Updates
- Instructor — Updates, unread
- Instructor — Updates, question check
- Instructor — Updates, all caught up
- Instructor — Messages, new reply
- Instructor — Messages, reply sent
- Instructor — Messages, new conversation

### I12 · Account: menu, choose a group, profile and settings

- Instructor — Account menu
- Instructor — Choose a group
- Instructor — Profile and settings
