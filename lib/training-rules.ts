/** The rules of the training (CLAUDE.md: Product model). The instructor can change some of them in Training. */

/** For practice, the readiness and the final exam. Only a topic test can have another one. */
export const PASS_MARK = 80;
export const HOURS_BETWEEN_ATTEMPTS = 24;
/** How far the deadline of an extra attempt can be after the deadline of the training. */
export const MAX_EXTENSION_DAYS = 14;
export const CERTIFICATE_MONTHS = 12;

export const firstRules = {
  topicAttempts: 3,
  topicQuestions: 20,
  topicMinutes: 20,
  topicPassMark: PASS_MARK,
  examAttempts: 3,
  examMinutes: 60,
};

export type Rules = typeof firstRules;
export type RuleId = keyof Rules;

/** One deadline for all courses. */
export const FIRST_DEADLINE = "2026-12-31T18:00:00";

let rules: Rules = firstRules;
let deadline = new Date(FIRST_DEADLINE).getTime();

/** Only for `lib/training-changes.ts`: what the instructor saved in this browser. */
export function applyRules(changed: Partial<Rules>, newDeadline?: number) {
  rules = { ...firstRules, ...changed };
  deadline = newDeadline ?? new Date(FIRST_DEADLINE).getTime();
}

export const trainingDeadline = () => deadline;

// getters: read them when they are needed and never keep them in a constant of a module
export const TOPIC_TEST = {
  get questions() {
    return rules.topicQuestions;
  },
  get minutes() {
    return rules.topicMinutes;
  },
  get attempts() {
    return rules.topicAttempts;
  },
  get passMark() {
    return rules.topicPassMark;
  },
};

export const FINAL_EXAM = {
  questions: 60,
  passMark: PASS_MARK,
  get minutes() {
    return rules.examMinutes;
  },
  get attempts() {
    return rules.examAttempts;
  },
};

/** Under this share of right steps the app suggests to play a scenario again. */
export const SCENARIO_RETRY_BELOW = 60;
