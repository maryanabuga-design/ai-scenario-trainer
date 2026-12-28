import { useMemo, useSyncExternalStore } from "react";
import { findCourse, findLesson, findScenario, findTopic } from "@/lib/content";
import { emptyProgress, type StudentProgress } from "@/lib/progress";

/** Change the number when the saved shape changes: older data is then ignored. */
const VERSION = 1;
const keyOf = (accountId: string) => `scenario-trainer.progress.${accountId}`;

const listeners = new Set<() => void>();
/** What was saved during this visit, so the app also works when the browser blocks storage. */
const memory = new Map<string, string | null>();

function readRaw(accountId: string) {
  const key = keyOf(accountId);
  if (!memory.has(key)) {
    try {
      memory.set(key, window.localStorage.getItem(key));
    } catch {
      memory.set(key, null);
    }
  }
  return memory.get(key) ?? null;
}

function writeRaw(accountId: string, raw: string | null) {
  const key = keyOf(accountId);
  memory.set(key, raw);
  try {
    if (raw === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, raw);
  } catch {
    // Storage is full or blocked: the copy in memory works for this visit.
  }
  listeners.forEach((listener) => listener());
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Keeps the entries whose lesson, scenario or topic still exists. */
function known<T>(value: unknown, exists: (id: string) => unknown): Record<string, T> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, entry]) => exists(id) && isRecord(entry))) as Record<string, T>;
}

/** The saved progress. Damaged data or data of another version reads as "nothing done yet". */
export function parseProgress(raw: string | null): StudentProgress {
  if (!raw) return emptyProgress;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved) || saved.version !== VERSION || !isRecord(saved.progress)) return emptyProgress;
    const { courseId, lessons, scenarios, tests, exam } = saved.progress;
    const hasAttempts = (entry: unknown) => isRecord(entry) && Array.isArray(entry.attempts);
    return {
      courseId: (typeof courseId === "string" && findCourse(courseId)?.id) || emptyProgress.courseId,
      lessons: known(lessons, findLesson),
      scenarios: known(scenarios, findScenario),
      tests: known(tests, (id) => findTopic(id) && isRecord(tests) && hasAttempts(tests[id])),
      exam: hasAttempts(exam) ? (exam as StudentProgress["exam"]) : emptyProgress.exam,
    };
  } catch {
    return emptyProgress;
  }
}

export function readProgress(accountId: string) {
  return parseProgress(readRaw(accountId));
}

export function updateProgress(accountId: string, change: (progress: StudentProgress) => StudentProgress) {
  writeRaw(accountId, JSON.stringify({ version: VERSION, progress: change(readProgress(accountId)) }));
}

/** Starts the account from the beginning. */
export function clearProgress(accountId: string) {
  writeRaw(accountId, null);
}

function subscribe(listener: () => void) {
  // another tab saved something
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null) memory.clear();
    else memory.delete(key);
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The progress of an account. "loading" until the browser has been read. */
export function useProgress(accountId: string): StudentProgress | "loading" {
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => readRaw(accountId),
    () => undefined,
  );
  return useMemo(() => (raw === undefined ? "loading" : parseProgress(raw)), [raw]);
}
