/** The rules of the training (CLAUDE.md: Product model). */

export const PASS_MARK = 80;
export const ATTEMPTS = 3;
export const HOURS_BETWEEN_ATTEMPTS = 24;
/** How far the deadline of an extra attempt can be after the deadline of the training. */
export const MAX_EXTENSION_DAYS = 14;
export const CERTIFICATE_MONTHS = 12;

export const TOPIC_TEST = { questions: 20, minutes: 20 };
export const FINAL_EXAM = { questions: 60, minutes: 60 };

/** Under this share of right steps the app suggests to play a scenario again. */
export const SCENARIO_RETRY_BELOW = 60;

/** One deadline for all courses. */
export const DEADLINE = "2026-12-31T18:00:00";
