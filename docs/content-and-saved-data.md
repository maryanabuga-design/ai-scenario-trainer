# Content changes and saved data

`lib/stored-value.ts` reads and writes everything the app keeps in the browser. Every key starts with `scenario-trainer.`:

| Key | What it keeps |
| --- | --- |
| `auth` | who is signed in, or the code that was sent and the tries left |
| `name.<account id>` | the name from "Check your name" or "Edit details" |
| `profile.<account id>` | the phone, the photo (a small copy, 256 by 256) and the notification settings |
| `progress.<account id>` | the chosen course, lessons, scenarios, tests and the exam |
| `messages.<account id>` | what the student wrote to the instructor, and when the conversation was last open; the earlier messages are in `content/messages.json` |
| `notifications-seen.<account id>` | when the notifications were last open |
| `instructor-auth` | the same as `auth`, for the instructor |
| `group.<instructor id>` | the students a new instructor invited, and if the welcome message was closed |

The first sign-in of the demo student writes the prepared progress; later sign-ins keep what is saved. Accepting the invite always starts from the beginning, for the instructor too. "Reset demo progress" in Profile writes the first progress again (`lib/demo-reset.ts`) and clears `notifications-seen`; the name, the profile and the messages stay. To clear everything, clear the site data in the browser. "Demo: skip the 24-hour wait" moves the saved attempts of that test back in time.

## Progress

Progress is saved in the browser (`localStorage`), one value per account: `scenario-trainer.progress.<account id>`. `lib/progress-store.ts` cleans it, `lib/progress.ts` holds the rules.

- **Ids:** lessons, scenarios and topics are saved by id. Keep the id when a text changes. Progress for an id that no longer exists is dropped when it is read.
- **Quizzes and scenarios:** `firstScore` is the first finished try, `answers` the try that is not finished, `last` the answers of the last finished try, for the result and the review.
- **Tests:** a running attempt has `answers` and no `finishedAt`; a finished one also has a `score`; one that was left has no `score` and no `answers`. An extra attempt keeps its tasks, `givenAt`, and when it opens and is due.
- **Shape:** when the saved shape changes, raise `VERSION` in `lib/progress-store.ts`. Data of another version reads as "nothing done yet".
- **Damaged data** also reads as "nothing done yet", so the app opens instead of failing.
- **Blocked storage:** the app works for the visit, and nothing is kept after it.
- **Data of the earlier version** of the app (keys that start with `ast.`) is not read and not removed.
