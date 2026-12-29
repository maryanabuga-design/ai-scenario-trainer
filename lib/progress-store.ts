import { findCourse, findLesson, findScenario, findTopic } from "@/lib/content";
import { startOver } from "@/lib/practice";
import { emptyProgress, type StudentProgress } from "@/lib/progress";
import { isRecord, storedValue } from "@/lib/stored-value";

/** Change the number when the saved shape changes: older data is then ignored. */
const VERSION = 1;

type Saved = { version: number; progress: StudentProgress };

/** Keeps the entries whose lesson, scenario or topic still exists. */
function known<T>(value: unknown, exists: (id: string) => unknown): Record<string, T> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, entry]) => exists(id) && isRecord(entry))) as Record<string, T>;
}

/** Damaged data or data of another version is "nothing done yet". */
export function cleanProgress(saved: unknown): StudentProgress {
  if (!isRecord(saved) || saved.version !== VERSION || !isRecord(saved.progress)) return emptyProgress;
  const { courseId, joinedAt, lessons, scenarios, tests, exam } = saved.progress;
  const hasAttempts = (entry: unknown) => isRecord(entry) && Array.isArray(entry.attempts);
  return {
    courseId: (typeof courseId === "string" && findCourse(courseId)?.id) || emptyProgress.courseId,
    ...(typeof joinedAt === "number" && { joinedAt }),
    lessons: known(lessons, findLesson),
    scenarios: known(scenarios, findScenario),
    tests: known(tests, (id) => findTopic(id) && isRecord(tests) && hasAttempts(tests[id])),
    exam: hasAttempts(exam) ? (exam as StudentProgress["exam"]) : emptyProgress.exam,
  };
}

const stores = new Map<string, ReturnType<typeof storedValue<Saved>>>();

function storeOf(accountId: string) {
  let store = stores.get(accountId);
  if (!store) {
    store = storedValue<Saved>(`progress.${accountId}`, (saved) => ({ version: VERSION, progress: cleanProgress(saved) }));
    stores.set(accountId, store);
  }
  return store;
}

export const hasProgress = (accountId: string) => storeOf(accountId).exists();
export const readProgress = (accountId: string) => storeOf(accountId).read().progress;

export function writeProgress(accountId: string, progress: StudentProgress) {
  storeOf(accountId).write({ version: VERSION, progress });
}

export function updateProgress(accountId: string, change: (progress: StudentProgress) => StudentProgress) {
  const before = readProgress(accountId);
  const after = change(before);
  if (after !== before) writeProgress(accountId, after);
}

/** Clears the unfinished try of a quiz. */
export function restartQuiz(accountId: string, lessonId: string) {
  updateProgress(accountId, (progress) => {
    const lesson = progress.lessons[lessonId];
    return { ...progress, lessons: { ...progress.lessons, [lessonId]: { ...lesson, quiz: startOver(lesson?.quiz ?? {}) } } };
  });
}

/** Clears the unfinished run of a scenario. */
export function restartScenario(accountId: string, scenarioId: string) {
  updateProgress(accountId, (progress) => ({
    ...progress,
    scenarios: { ...progress.scenarios, [scenarioId]: startOver(progress.scenarios[scenarioId] ?? {}) },
  }));
}

/** The progress of an account. "loading" until the browser has been read. */
export function useProgress(accountId: string): StudentProgress | "loading" {
  const saved = storeOf(accountId).useValue();
  return saved === "loading" ? saved : saved.progress;
}
