# Final pass: accessibility

Checked on 29 December 2026 against WCAG 2.2, levels A and AA, and the rules in `DESIGN.md`.

## How it was checked
`e2e/student-every-page.spec.ts` and `e2e/instructor-every-page.spec.ts` open every kind of page: the student app at 390px and 320px, the instructor app at 1440px and 1024px. They run with `npm run test:e2e`, so a later change cannot break this quietly. On every page they check that:

- axe finds no problem of level A or AA;
- there is one main heading, and a title that names the page or the app;
- nothing scrolls sideways;
- no text is under 12px;
- a control that gets the focus is not hidden behind a bar.

The other browser tests run axe on open dialogs, sheets, menus and side panels too. In addition, all pages were walked through once with the Tab key in Chromium: every stop has a visible focus ring.

## Found and fixed
| Problem | Now |
| --- | --- |
| With the Tab key, a row could stay hidden behind the bar at the bottom of the student app, for example in the answers of the final exam | The page scrolls the row clear of the bar |
| An instructor had to pass the whole sidebar with the Tab key on every page | "Skip to the page" is the first stop |
| An unknown address showed an unstyled page without a main area or a way back | "We can’t find this page", with buttons to both apps |
| Results and Content scrolled sideways by 34px at a width of 1024px | The course switcher goes to a second line |

## Known limits
- The instructor app is made for a desktop screen. In a window narrower than 1024px, or with a large zoom, it scrolls sideways.
- On some student screens the bar with the main button is outside the main area of the page. Screen readers reach it after the text. This is a recommendation of axe, not a WCAG rule.
- The titles of some instructor pages are general ("Course", "Student profile"). The main heading has the name.
- Nobody has tested the app with a screen reader or with people who use one. The checks here are automatic, plus the keyboard walk.
