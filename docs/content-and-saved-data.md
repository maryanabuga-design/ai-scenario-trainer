# Content changes and saved data

Progress is saved in the browser (`localStorage`), one value per account: `scenario-trainer.progress.<account id>`. `lib/progress-store.ts` reads and writes it, `lib/progress.ts` holds the rules.

- **Ids:** lessons, scenarios and topics are saved by id. Keep the id when a text changes. Progress for an id that no longer exists is dropped when it is read.
- **Shape:** when the saved shape changes, raise `VERSION` in `lib/progress-store.ts`. Data of another version reads as "nothing done yet".
- **Damaged data** also reads as "nothing done yet", so the app opens instead of failing.
- **Blocked storage:** the app works for the visit, and nothing is kept after it.
- **Data of the earlier version** of the app (keys that start with `ast.`) is not read and not removed.
