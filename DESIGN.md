# DESIGN.md — Scenario Trainer

The design source is the Design canvas "Scenario Trainer" (2026-12 redesign). This file turns it into tokens and rules for the code. If a needed token or component is missing, add it here first, then use it. Components use CSS variables only; no hard-coded colours.

## 1. Principles
- **Black and white first.** The interface is black, white and greys. Colour is added only where it means something.
- **Colour has one job per family.** Status colours say how something is going. Content-type colours tell a lesson from a scenario. Course accents tell the four courses apart. A colour never changes family, and a meaning is never carried by colour alone: there is always an icon or a word too.
- **One primary action per screen**, a black button.
- **Plain English**, short sentences, sentence case. Numbers as counts ("12 of 26"); at most one large percentage per card.
- **Accessible by default:** WCAG AA contrast, visible focus ring for keyboard focus, touch targets at least 44px, no text under 12px, decorative icons hidden from screen readers.

## 2. Layout
- **Student:** a 390px phone column. Padding 16px. On wider screens the column is centred, about 430px wide.
- **Instructor:** desktop, designed at 1440px: a left sidebar, a page header and a content area with cards. Screens are at least 1024px tall; content may make them taller.
- Spacing steps: 4, 8, 12, 16, 20, 24, 32 px.

## 3. Colour tokens

### Neutrals
| Token | Value | Use |
|---|---|---|
| `--page` | #F7F7F8 | page background |
| `--surface` | #FFFFFF | cards, sheets, bars |
| `--surface-muted` | #F4F4F6 | icon tiles, neutral chips, inactive fills |
| `--fill-secondary` | #E9E9EC | secondary button fill |
| `--track` | #EFEFF2 | progress bar track |
| `--segment-off` | #E3E3E8 | inactive segment of a step strip |
| `--border` | #ECECEF | card and bar borders |
| `--border-strong` | #E2E2E7 | chip borders, secondary button border |
| `--border-input` | #D4D4DA | text field and code box border |
| `--border-control` | #8A8A93 | outline of an empty control, for example an unanswered question number |
| `--text` | #111111 | headings, body, primary button fill |
| `--text-hover` | #3A3A40 | text links and the primary button on hover |
| `--text-body` | #22222A | long reading text |
| `--text-secondary` | #4A4A52 | supporting text, chip text on grey |
| `--text-muted` | #5C5C64 | captions |
| `--text-subtle` | #6B6B73 | meta lines, labels, chevrons |
| `--text-on-dark` | #FFFFFF | text on black: primary button, toast |
| `--text-on-dark-muted` | #C9C9D1 | second line of a toast |
| `--track-on-dark` | rgba(255,255,255,0.24) | progress bar track on black |
| `--border-on-dark` | rgba(255,255,255,0.2) | border of a button on black |
| `--fill-on-dark` | rgba(255,255,255,0.06) | fill of a button on black |
| `--chip-on-dark` | rgba(255,255,255,0.12) | fill of a chip on black |
| `--scrim` | rgba(17,17,17,0.16) | behind sheets |
| `--scrim-dialog` | rgba(17,17,17,0.32) | behind dialogs |
| `--scrim-desktop` | rgba(17,17,17,0.44) | behind dialogs of the instructor |
| `--switch-text` / `--switch-ring` | #34507A / #C9D6E8 | text and ring of the chosen course in the instructor course switcher |
| `--focus-ring` | #111111 | 2px ring, 2px away from the focused control; text and code fields: 1.5px, on the border |

### Status (four levels, plus "On track")
Used for status chips, status cards and status icons. Chips: background + text + 1px border. Token names: `--status-<level>-bg`, `-text`, `-border`, `-card` and `-card-border`, where the level is `blocking`, `warning`, `neutral`, `done`, `on-track` or `permission`.

| Level | Background | Text / icon | Border | Card tint | Card border | Meaning |
|---|---|---|---|---|---|---|
| Blocking (red) | #F6E8E6 | #7A3A32 | #EBD3CF | #FBF5F4 | #F0DEDA | needs action now: no attempts left, needs fixing |
| Warning (warm) | #F3EDE9 | #6E5244 | #E5D8CF | #FAF6F3 | #EFE4DD | falling behind, low score, not active |
| Neutral (grey) | #F4F4F6 | #4A4A52 | #E2E2E7 | #F7F7F8 | #ECECEF | not started, not joined, info |
| Done (green) | #EAF0ED | #475B54 | #D3E0D9 | #F4F8F6 | #DCE7E1 | passed, certified, ready |
| On track (blue) | #E6EEF7 | #3F5A7A | #CEDCEC | #F4F7FB | #DFE8F2 | on pace |
| Permission (yellow) | #EFE5CF | #7A6436 | #E8D9B5 | #F7F2E7 | #E8D9B5 | waits for the instructor's decision |

### Answers (student practice)
| Token | Value | Use |
|---|---|---|
| `--answer-right` / `--answer-right-bg` | #2F6B4F / #EEF6F1 | the correct option after Check |
| `--answer-wrong` / `--answer-wrong-bg` | #A23B2C / #FBEDEA | the chosen wrong option after Check |
| `--answer-wrong-text` | #8A2F22 | the "Your answer" label on the wrong option |

### Content types
Token names: `--type-lesson-bg`, `--type-lesson-icon`, `--type-scenario-bg`, `--type-scenario-icon`.

| Type | Background | Icon |
|---|---|---|
| Lesson | #E6EEF7 | #3F5A7A |
| Scenario | #EEF0E6 | #56603F |
| Test, quiz | grey (`--surface-muted`, `--text`) | |

### Course accents
Used for the course chip, its progress bars and its score charts, and only for that course. Token names: `--course-<course>-bar`, `-bg` and `-text`, where the course is `fire`, `electrical`, `height` or `hazardous`.

| Course | Bar / chart | Chip background | Chip text |
|---|---|---|---|
| Fire safety | #B8613D | #F7E9E2 | #8A4428 |
| Electrical safety | #7A5AA8 | #EFE9F7 | #5B3F86 |
| Working at height | #3F7486 | #E6F0F2 | #2E5866 |
| Hazardous substances | #6B7843 | #EEF0E4 | #4F5A2E |

Everything that covers all courses (the final exam, the training as a whole) is black and grey, never a course colour.

### Pastel bars (stacked distributions)
For bars that split students by status (for example a topic test). The legend uses the same swatches.

| Token | Value | Use |
|---|---|---|
| `--bar-passed` | #A8C6B4 | Passed |
| `--bar-open` | #E6C7AF | Open, not passed yet |
| `--bar-locked` | #E3E3E8 | Not open yet |
| `--bar-stripe` / `--bar-stripe-bg` | #B9776C / #F6E8E6 | No attempts left: diagonal stripes |

### Toast
| Token | Value | Use |
|---|---|---|
| `--toast-check` | #7FB396 | the check icon on the black toast |

### Avatars
Token names: `--avatar-1` to `--avatar-7`, in the order below.

Students: a 40px (28px in dense lists) circle with initials in `--text-secondary` on a very soft per-person tint (#F3F2F6, #F1F4F2, #F5F3EF, #F0F3F6, #F6F1F3, #EFF4F4, #F5F2EF). The instructor's own avatar and a group avatar are black with white initials.

## 4. Typography
One family: **Inter** (400, 500, 600). No other families, no one-off sizes. Each style is a Tailwind class of the same name (`text-title-1`, `text-body`); the default Tailwind sizes and colours are switched off.

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| `display` | 32 / 1.15 | 600 | large numbers |
| `score` | 40 / 1.1 | 600 | the score on a result screen |
| `title-1` | 28 / 1.2 | 600 | screen titles, student and instructor |
| `title-2` | 22 / 1.35 | 600 | questions |
| `title-3` | 20 / 1.3 | 600 | sheet and dialog titles |
| `heading` | 18 / 1.3 | 600 | card headings |
| `body-lg` | 16 / 1.55 | 400 | reading text, scenario situations |
| `body` | 15 / 1.45 | 400 or 500 | list rows, options, buttons |
| `body-sm` | 14 / 1.45 | 400 | descriptions |
| `caption` | 13 / 1.4 | 400 or 500 | meta, labels, counters |
| `micro` | 12 / 16px | 500 | chips, small labels; the smallest size |

## 5. Shape and elevation
- Radii: chips 6, small tiles 8, sidebar and navigation items 10, buttons and inputs 12, option cards 14, cards 16 (student) or 20 (instructor), sheets 24 (top corners), dialogs 24, avatars 50%.
- Cards: `--surface`, 1px `--border`, no shadow. Only layers above the page have a soft shadow: sheets `0 -8px 30px rgba(17,17,17,0.08)`, dialogs `0 16px 40px rgba(17,17,17,0.12)`, instructor dialogs `0 24px 64px rgba(17,17,17,0.18)`, menus `0 12px 32px rgba(17,17,17,0.12)`, side panels `-12px 0 32px rgba(17,17,17,0.08)`, toasts `0 8px 24px rgba(17,17,17,0.10)`.
- Icons: Lucide outline, stroke 1.5, 18–20px; icon tiles 32/36/40/44px with radius 10–12.

### Padding (instructor)
A tile or a photo at the start of a box has the same space on the left as above it.

| Box | Padding |
|---|---|
| Card on the page | 24 on every side, also under the last row of a list or a table |
| Number card | 20 |
| Message card: a tile, a sentence and an action over the full width | 20 |
| Box inside a card, a dialog or a side panel, tinted or with a border | 16 |
| Option card with a tile or a photo | 12, and 16 on the right before the radio |
| Row that can be chosen in a list (Content library) | 16 on the sides, at least 64px high |

### Tile at the top (student and instructor)
In every card or row with a tile next to a text, the tile stands at the top and is never centred on the content. This is for icon tiles, course and scenario pictures, number tiles and the marker of an answer option: topic, lesson and scenario rows, course cards, tasks, messages, notifications, awards, links, options to choose, card headings and info cards.
- The row is `items-start`. When the title wraps, or a line or a label is added, the tile keeps its place and the card grows downwards only.
- With a one-line title the tile and the text are level: the space above them is fixed, and the lower of the two is centred on the other.
- A chevron, a time ("2 min"), a radio, a check or a dot at the end stands on the first line of the title. A button at the end stays level with the tile.
- Use `TileRow` (`RowTop`, `RowEnd` and `RowChevron` go with it).

## 6. Components
- **Primary button:** 48px high, radius 12, `--text` fill, white 15/500 label. One per screen.
- **Secondary button:** 48px, radius 12, `--fill-secondary`, black label.
- **Outline button:** 48px, radius 12, white, 1px `--border-strong`, black label; the second choice in a sheet ("Start over").
- **Instructor buttons** are 44px high; the look is the same.
- **Text link:** black, underlined on hover; used for "View all", "Open Students".
- **Back button:** a 44px square, radius 12, white with `--border`, arrow icon.
- **Status chip:** 12/16 500, padding 2px 8px, radius 6, with a 12px icon (alert, check, clock) and the status colours above. In a row with a title the chip is aligned to the right edge.
- **Topic path:** three 28px circles joined by 2px lines: done black with a check, now a black ring with a dot, next a grey ring; 12/500 labels below.
- **Learning screens:** a 44px back button, the title 15/600 in the middle or a 13px line on the right, and a white bar with the main button at the bottom. Results have a 180px badge, a `title-1` heading and a card with the score.
- **Order card:** the option card with a drag handle (a 48px wide touch area over the full height) and a number that stands level with the first line of the text. The handle drags at once, with a finger too; a finger on the rest of the card scrolls the page. The dragged card has a black border and the toast shadow, and the others slide to make room. Tapping a card and then its new place does the same.
- **Test buttons:** "Previous" and "Next" under a question of a test or the exam. "Next" opens the next question without an answer and starts again from the first after the last one. When every question has an answer, every question shows "Submit test" or "Submit exam" instead. On the only question left without an answer the button is disabled and a line above it says why.
- **Info card:** an icon tile and a text, often on a tinted background. It follows "Tile at the top".
- **Path card (Exams):** black, radius 20, padding 18: a 13px line, the training 22/600, a white date chip (radius 8, 13/600), a 6px white bar on `--track-on-dark` and a white 44px button.
- **Path of tests (Exams):** 28px circles joined by a 2px line: passed black with a check, now a black ring with a dot, locked `--segment-off` with a lock. The card next to it is white; the one to do now has a 1.5px black border and a button; a locked one is `--track` with `--text-muted` text.
- **Dark header:** the top of a test, the exam and the training details: black, a back button with `--border-on-dark`, a white date chip, the title in `title-1`.
- **Fact tile:** white card, radius 16: a 36px icon tile, a value 18/600 and a 13px label; two in a row.
- **Test timer:** black, 40px high, radius 12, a clock and 15/600 tabular digits. Screen readers hear when 5 minutes and 1 minute are left.
- **Question numbers:** 44px squares, radius 10, in one row that scrolls: answered black, current white with a 2px black border, no answer a dashed `--border-control` outline.
- **Certificate:** a white card with a second thin border inside, only black and grey, 12px small text. When it is printed or saved as PDF, only the certificate is on the page.
- **Course chip:** 26px high, radius 8, the course chip colours, 13/600.
- **Course switcher (student):** on Materials, Scenarios, Exams and Progress the course chip is a button: 36px high, radius 10, the course chip colours, 14/600, with a chevron. It opens the "Choose a course" sheet.
- **Current course card (student Home):** radius 24 on the course chip background, padding 16; a 72px picture (radius 16), "Your course" in the course chip text colour, the course name 20/600, "N of M topics", a white "Change" button (36px, radius 12) top right, and a 6px progress bar on a white track with the % to its right. "Change" opens the "Choose a course" sheet.
- **Icon tile:** grey by default (`--surface-muted` with a black icon). Coloured only for status (event rows, summary cards) or content type (lessons, scenarios).
- **Progress bar:** 6px, radius 6, `--track`; fill black, or the course accent on course screens; the pass mark is a 2px black line. The main score of a screen has a 10px bar.
- **Switch:** 48 by 28px, black when it is on and `--border-input` when it is off, with a white 22px knob; the whole row can be tapped, and the choice is saved at once.
- **Link list (Profile):** a white card, radius 20, with rows divided by a thin line: a 36px icon tile, a 15/500 title, an optional 13px line and a chevron.
- **Topic picture:** 150px high and cropped to fill; radius 14 inside a card on Materials, radius 20 at the top of the topic.
- **Award:** a `--track` square, radius 24, with the badge, a 15/600 title and the date in 13px. An award with its own picture shows it over the whole square, without the badge. A certificate that is not earned yet has a grey badge and a lock.
- **Profile photo:** a circle in place of the initials: 44px on Home, 64px on Profile, 88px on "Edit details".
- **Readiness card (Progress):** white, radius 20: the practice score in `score`, the change this week, a 10px bar with the pass mark and one link to what to do next. It is about all courses, so it is black.
- **Practice link (Progress):** `--fill-secondary`, radius 14, a 40px white icon tile, a 15/600 title, a 13px line and a chevron.
- **Step strip:** equal segments 4px high with 4px gaps; done black, current black at 35%, upcoming `--segment-off`.
- **Text field:** 52px high, radius 12, white, 1px `--border-input`, 16px text, a 14/500 label above. An error has a 1.5px `--answer-wrong` border and a message with an alert icon below the field; the focus ring then goes around the red border. A hint is a 13px line below the field.
- **Code field:** six 56px boxes, radius 12, 22/600 digits; while the field has the focus, only the next box has the 1.5px ring (the last box when the code is full). The field has the focus when the screen opens. It is one input for the keyboard and screen readers.
- **Progress ring:** 56px, 6px line in the course colour on `--track`, 13/600 percent inside. For one task that is partly done; a test has an icon tile instead.
- **Unread dot:** 7px black with a white edge, on the corner of the Messages and Notifications buttons. The button label says how many are unread.
- **Message bubble:** radius 18 with a 6px corner on the sender's side, at most 300px wide. The instructor: white with a border, left. The student: black, right. The time is below in 12px.
- **Note:** `--track` background, radius 16, a white icon tile, a 15/600 title and a 13px line; a chevron when it opens another screen.
- **Topic row:** a lesson or a scenario in a topic: the whole card is one link on `--fill-secondary`, radius 16, padding 14, with a 44px white icon tile (black with a check when it is done), a 15/600 title, a 13px line with the state and, on the line of the title, the time and a chevron. A row never has a button inside.
- **Option card (student):** white, radius 14, 1px `--border`; the marker stands level with the first line of the text, and both stay in place when a label makes the card higher; selected 1.5px black border; after Check the right/wrong answer colours with an icon and a label ("Your answer", "Correct answer").
- **Bottom sheet:** white, radius 24 on top, a 36×4 handle (answer feedback has a 56px badge next to the title instead), over `--scrim`; used for answer feedback, hints and "Continue or start over". A sheet never opens another sheet.
- **Dialog:** for leaving or finishing a test or exam; it states what happens to the attempt.
- **Instructor dialog:** white, radius 24, padding 32, 480, 560 or 620px wide, over `--scrim-desktop`: a `title-2` title, text, and the buttons at the bottom right above a thin line.
- **Side panel (instructor):** white, 460px wide, on the right over the full height, padding 28, over `--scrim`: 44px square buttons at the top, the actions of a message or a reminder at the bottom above a thin line. It is a dialog; previous and next go through the list it was opened from.
- **Number card (instructor):** white, radius 20, padding 20: a 13/500 label, the number in `display` and a 13px line; readiness has a bar with the pass mark.
- **Filter tabs (instructor):** 36px high, radius 10, `--surface-muted` with a count; the chosen one is black.
- **Select (instructor):** a 48px field with a chevron. The list opens below it, or above it when there is more room there, as a white card, radius 14, over everything else: a dialog never cuts it off. Per option a 15px name, a 12px explanation and a number; the chosen one is bold with a check.
- **Table (instructor):** a white card, radius 20, with 12px bold column titles and a thin line between the rows. A click on a row opens it, and its name is the link for the keyboard. Below: "Showing 1–10 of 26" and grey Previous and Next. Column titles that sort have an arrow when they are in use.
- **Message above a table:** a card in the "On track" card colours (grey when there is nothing left to do) with a 48px icon tile, an 18px title, one sentence and an underlined action.
- **Question to the instructor:** a card in the permission card colours with a key icon, a small line in capitals ("Needs your permission"), an 18px question, and a black and a white button.
- **Option card (instructor):** a white card, radius 14, with a 40px icon tile, a 15px name, a 13px explanation and a round radio on the right, on the line of the name. The chosen one has a black border and a black tile. The fields of the chosen option are below in a grey box, radius 14.
- **Score chart (instructor):** six columns 12px apart, 80px high at most, with the number above and the band of scores below. Bands from the pass mark up have the `-text` colour of the course, the others its `-bar` colour at 40%. The final exam is black and `--segment-off`. A black 2px line with a label marks the pass mark.
- **Test tabs (instructor):** the topic tests of a course on Results and the kinds of updates, 44px high, 14/500 in `--text-subtle` over a thin line. The chosen tab is 14/600 in `--text` with a black 2px line under it.
- **Tip box (instructor):** in a side panel, an icon tile, a 14/600 title and a short text on a tinted card. Blue with a lightbulb says what to do; yellow marks a knowledge gap; brown asks to check the wording.
- **Answer row (instructor):** a 24px letter, the answer and its share, over a 6px bar. The right answer is green and says "Correct", the others are grey.
- **Section editor (instructor):** a list of cards, radius 14: the sections of a lesson or the steps of a scenario. Closed, a card is one 56px line: the drag handle, "Section 2", the heading and a chevron down. Open, it has a black border, the line shows the drag handle, "Section 2" and a chevron up, and the fields are below it. A click on the line opens or closes the card. "Delete section" is a text button at the bottom right of the open card: 14/500 with a 16px trash icon, `--text-muted`, and `--answer-wrong-text` on hover. A single section has no delete button.
- **Drag handle:** a 44 by 56px button with six dots (18px, `--text-subtle`) at the start of a row, with a grab cursor. The row that is dragged has a black border and the toast shadow, and the others make room at once. It also works from the keyboard: Space picks the row up, the up and down arrow keys move it, Space drops it and Escape puts it back. Screen readers hear every step ("Place 3 of 4").
- **Question before a delete (instructor):** the 480px instructor dialog: "Delete section 2?", one sentence that names what is lost, then "Cancel" and the black "Delete section". The focus starts on "Cancel", and Escape cancels. After the delete a toast says "Section deleted", and the focus goes to the next section.
- **Content library (instructor):** a white card, radius 20, padding 16, on the left (5 of 12 columns), or the full width when nothing is open: a search field, filter tabs 44px high, and the topics as a list that opens. A row is 64px with a 32px icon tile in the colour of its type; the open one is `--surface-muted` with a black tile. What our check found has a red tile.
- **Content details (instructor):** a white card on the right (7 of 12 columns), padding 24 to 28: a 13px line, a `title-2` title, a chip, the buttons, and three numbers in a `--page` box, radius 14. Editing opens in the same card.
- **Question editor (instructor):** each answer has a round or square mark in front (`--answer-right` when chosen) and a 44px field; the field of the right answer has a green border. A missing answer puts a red border around all answers, with the reason below.
- **Problem box (instructor):** radius 14, a 40px icon tile, a 15/600 title and a 13px text. Red for what our check found, brown for a wording to check.
- **Save note (instructor):** a shield tile and one sentence on when a change goes live, in the "On track" card colours, or in the white bar with the buttons at the bottom of a page.
- **Drop area (instructor):** at least 320px high, radius 14, a 2px dashed `--border-control` border on `--page`; black while a file is over it. The button inside does the same.
- **Steps to add content (instructor):** a dialog 620px wide with the step strip, "Step 1 of 3" and option cards; Back is on the left.
- **Breadcrumb (instructor):** 14px, from "Training" or "Content" with a back arrow to the current page, which is grey and not a link.
- **Select in a row (instructor):** the label is on the left, and the explanation of the chosen option inside the field.
- **Tooltip (instructor):** black, 12px, radius 8, above the text on hover. Only for extra help: the page has to make sense without it.
- **Checkbox:** 24px, radius 8, border 1.5px `--border-control`; ticked it is black with a white check. The whole row is the touch area.
- **Inbox (instructor):** a white card, radius 20, 680px high: on the left (340px) a search field and the conversations, on the right the open one. A conversation has a 40px letter circle (black for the group), a 15px name, the time and one line of the last message; the open one is `--surface-muted`, a new one has a black 8px dot.
- **Conversation (instructor):** messages up to 440px wide at the bottom, with the day above them; the student's are `--surface-muted`, the instructor's black. The field is at least 48px high, radius 24, on `--page`, and grows with the text; the send button is a black 48px circle.
- **Update row (instructor):** a 40px status icon tile, a 12/600 line, a 15px title (bold and with a black dot when it is new) and a 13px text. An update that needs action has its buttons below the text, the others one button on the right.
- **Count (instructor):** in the sidebar, how much is new: black, 20px high, round, 12/600.
- **People chips:** the people a message goes to, 36px, radius 10, `--surface-muted` with a `--border-strong` border and a remove button, inside a field.
- **Update card (instructor):** white, radius 16, padding 16, 480px wide, at the top right: a 40px status icon tile, a 12px line, a 15/600 title and up to two actions side by side, a secondary button and then a text link. It stays until it is closed, and each update shows once.
- **Activity list (instructor):** on the student's profile, at most 480px high with its own scroll. "Show all 48" adds the rest inside the same box, so the page keeps its length.
- **Visible scrollbar:** 8px, radius 4, `--border-control` on `--track`, always shown while a box has more than fits.
- **Actions menu:** opened by a 44px button with three dots; white, 220px wide, radius 14, with rows of 44px: an 18px icon and a 14/500 label. An action that removes something is last, below a line, in `--answer-wrong-text`. The row it belongs to is `--page` while the menu is open.
- **Start card (instructor Overview):** black, radius 24, padding 36, two columns: a 13px line, a title in `display`, text in `--text-on-dark-muted`, chips on `--chip-on-dark` (radius 8, 13/500) and a white 48px button; on the right a picture of each course, 112px high, radius 14.
- **Emails to invite:** a list with a thin border, radius 12, rows of 48px with a 28px letter circle and a button to remove the email. It scrolls after five rows; the end of a longer list fades to white.
- **Instructor sign-in:** a picture on the left (44% of the width) with the logo on it, and a 420px column on the right with the title in `display`.
- **Toast:** a short confirmation, black with white text and a check icon or a small picture, closes by itself after 6 seconds, or 10 when it has an action. It can have one action, 40px on `--chip-on-dark`. Student: above the bottom navigation, radius 14. Instructor: bottom left of the content area, radius 16, with a Dismiss button.
- **Skip link (instructor):** "Skip to the page", the first stop of the Tab key: a black 44px button at the top left, seen only while it has the focus. It jumps over the sidebar.
- **Group menu (instructor):** opened by the group button (44px, thin border, radius 10, an up and down chevron); white, 300px wide, radius 16, `shadow-menu`: a 12/600 title, rows of 56px with the name (15/500) and one 12px line, a note below a line. The open group is `--surface-muted` with 600 weight and a check.
- **Account menu (instructor):** opened by the name at the bottom of the sidebar, upwards; white, 280px wide, radius 16: the name and the email, then rows of 48px with an 18px icon and a 15/500 label; "Log out" is last, below a line. On "Profile and settings" the name in the sidebar has the active background.
- **Profile and settings (instructor):** a wide card with an 88px avatar, a black "Instructor" chip and rows of 44px (a lock icon where only the admin can change it), then two columns of cards. A group is a row on `--page`, radius 16, padding 16, with a 64px picture.
- **Bottom navigation (student):** Home, Materials, Scenarios, Exams, Progress. Profile opens from the avatar on Home. Learning, test and exam screens hide it.
- **Course switcher (instructor):** a segmented control on Overview, Students, Results and Content: the four courses plus "Final exam · all courses" where it applies. The active item: white, text `--switch-text`, ring `0 0 0 1px` in `--switch-ring`. After a change a toast says what the page shows now.
- **Sidebar (instructor):** 248px wide, white: the product name, the group button, then Overview, Students, Training, Results, Content, Messages and Updates (the last two with an unread count); the account menu at the bottom. Items are 44px high, radius 10; the active item has `--surface-muted` and 600 weight.

## 7. States and patterns
- **Launch:** opening the app at Home shows the splash. A signed-in student sees the mark turn over and Home appear behind it; a signed-out student goes to Sign in. Other pages show the skeleton while they load. With reduced motion there is no animation.
- **Demo notes:** the word "demo" is only used in settings: the "Demo" section of the student Profile, the notification settings and the instructor profile. Other screens show what is needed without it, for example "Your code is 482913." The demo actions are rows in Profile, in the "Demo" section: "Skip the 24-hour wait for tests" and "Reset demo progress". A row that acts at once has no chevron and answers with a toast. They are not part of the design.
- **Continue:** "Continue" on Home opens the exact step or question where the student stopped, with no question asked. Opening an unfinished scenario or quiz from another place (a list, a topic page, a briefing) shows the "Continue or start over" sheet.
- **Tasks:** Home shows one "Up next" task; "N more tasks" opens Your tasks, grouped In progress / Ready for you.
- **Empty states:** a grey icon tile, one sentence, one action.
- **Errors:** say what happened and what to do, next to the field.
- **Page not found:** the frame of the sign-in screens with a grey icon tile, one sentence and a button to each of the two apps.
- **Bars that stay at the bottom:** a control that gets the focus scrolls clear of them, so the focus ring is always seen.
- **Changing the course:** the student picks a course in the "Choose a course" sheet (from "Change" on Home or the course switcher on any tab). The choice applies to the whole app: Home, Materials, Scenarios, Exams and Progress all show that course; progress in the other courses stays. After a change the app opens Home with a short toast "Switched to <course> for the whole app". There is no colour animation; the card and the switcher simply show the new course. The final exam, the deadline, the certificate and messages are shared by all courses.
- **Moved to a new group:** shown once at the first opening after the move (from a push, the app or the email link); one button "Open my training", certificates stay in Profile → Awards.

## 8. Tone
Friendly and direct, second person, no jargon, no exclamation marks in errors. Dates as "31 Dec" or "7 Jan 2027". Never mention AI in the product.
