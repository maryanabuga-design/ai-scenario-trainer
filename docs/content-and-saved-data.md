# Content changes and saved data

`lib/stored-value.ts` reads and writes everything the app keeps in the browser. Every key starts with `scenario-trainer.`:

| Key | What it keeps |
| --- | --- |
| `auth` | who is signed in, or the code that was sent and the tries left |
| `name.<account id>` | the name from "Check your name" or "Edit details" |
| `profile.<account id>` | the phone, the photo (a small copy, 256 by 256) and the notification settings; for the instructor, the email settings |
| `progress.<account id>` | the chosen course, lessons, scenarios, tests and the exam |
| `messages.<account id>` | what the student and the instructor wrote to each other, when the student last had it open (`readAt`) and how many messages of the student the instructor has seen (`seen`); the earlier messages are in `content/messages.json` |
| `notifications-seen.<account id>` | when the notifications were last open |
| `reminders.<account id>` | the reminders the instructor sent to the student, and the messages written to several students (`toMany`) |
| `extra-attempts` | the extra attempts the instructor gave to the prepared students, by student and test; the demo student has them in the progress |
| `training-changes` | what the instructor changed in the training: the deadline, rules, topics, lessons, scenarios, questions, drafts, the automatic reminders, and the news about it for the students |
| `group-messages.<instructor id>` | what the instructor sent to several students or the whole group; the earlier one is in `content/group-messages.json` |
| `closed-updates` | the updates the instructor read, opened or closed, so they are not new and do not pop up again |
| `instructor-auth` | the same as `auth`, for the instructor |
| `group.<instructor id>` | the students the instructor invited or invited again, and if the welcome message was closed |

The first sign-in of the demo student writes the prepared progress; later sign-ins keep what is saved. Accepting the invite always starts from the beginning, for the instructor too. "Reset demo progress" in Profile writes the first progress again (`lib/demo-reset.ts`) and clears `notifications-seen` and `reminders`; the name, the profile and the messages stay. To clear everything, clear the site data in the browser. "Skip the 24-hour wait for tests" in Profile moves the saved attempts of every waiting test back in time.

## The group of the instructor

`content/group-students.json` describes 25 prepared students in short: how far they are in every topic, the practice score to aim for, the topic tests they failed (`failedTests`: the right answers of each earlier try), and when they were last active. `lib/group-students.ts` turns this into the same kind of progress the student app saves. The 26th student is the demo student, with the progress saved in this browser. `lib/student-status.ts` decides who needs attention and `lib/group-overview.ts` counts the numbers of Overview, so the cards, the lists and the panel always agree. `lib/results.ts` does the same for Results: every student counts once, with the best finished attempt.

`lib/updates.ts` makes the list of Updates from the group, the drafts in Content and `content/updates.json`. Every update has a key for each student or question in it, and it is new until all of them are in `closed-updates`. The demo is always on 17 December, so new messages are counted and not compared by time (`lib/messages.ts`).

## Changes in the training

The files in `content/` never change. `lib/training-changes.ts` keeps what the instructor changed and puts it on top of them when the app starts and after every change, in every open tab: the rules and the deadline in `lib/training-rules.ts`, the topics and lessons in `lib/content.ts`. Read `TOPIC_TEST`, `FINAL_EXAM`, `courses`, `topics` and the deadline when a screen is drawn, and never keep a copy in a constant of a module. `allTopics`, `findTopic` and `findLesson` also know the topics that were taken out, because saved progress has them. A test attempt keeps the `rules` it started with, and a score keeps its `passMark` when it was not 80%.

`lib/content-editing.ts` saves what the instructor writes in Content, also in `training-changes`:

- `lessons` and `scenarios` have the new texts by id; `newLessons` and `newScenarios` list the ones that did not exist before, with their topic. Their ids are fixed (`new-lesson-1` to `new-lesson-10`), so their pages exist before the browser knows them.
- `questions` has every version of a changed question, the oldest first, and `added` the new questions with their place: a quiz, a topic test or the final exam.
- Every change of questions has a `step`, counted from 1. An attempt keeps the number it started with (`contentStep`), and `questionsOf` returns the questions as they were then. Times would not work: the demo is always on 17 December.
- `drafts` are questions that are not published. Nothing saved means the prepared ones in `content/content-drafts.json`. A draft with a `row` comes from a file and is checked (`problemOf`).
- The prepared students answered the prepared content, so their numbers stay the same when something is added.

## Progress

Progress is saved in the browser (`localStorage`), one value per account: `scenario-trainer.progress.<account id>`. `lib/progress-store.ts` cleans it, `lib/progress.ts` holds the rules.

- **Ids:** lessons, scenarios and topics are saved by id. Keep the id when a text changes. Progress for an id that no longer exists is dropped when it is read.
- **Quizzes and scenarios:** `firstScore` is the first finished try, `answers` the try that is not finished, `last` the answers and the score of the last finished try, for the result and the review. The score is saved, so a later change of a question does not change it.
- **Tests:** a running attempt has `answers` and no `finishedAt`; a finished one also has a `score`; one that was left has no `score` and no `answers`. An extra attempt keeps its tasks, `givenAt`, and when it opens and is due.
- **Shape:** when the saved shape changes, raise `VERSION` in `lib/progress-store.ts`. Data of another version reads as "nothing done yet".
- **Damaged data** also reads as "nothing done yet", so the app opens instead of failing.
- **Blocked storage:** the app works for the visit, and nothing is kept after it.
- **Data of the earlier version** of the app (keys that start with `ast.`) is not read and not removed.
