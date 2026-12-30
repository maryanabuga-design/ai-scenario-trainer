import accounts from "@/content/accounts.json";
import { recordOf, withRecord } from "@/lib/assessment";
import type { ExtraAttempt, StudentProgress } from "@/lib/progress";
import { updateProgress } from "@/lib/progress-store";
import { isRecord, storedValue } from "@/lib/stored-value";

/** The extra attempts of the prepared students, by student and test. The demo student has them in the progress. */
export type ExtraAttempts = Record<string, Record<string, ExtraAttempt>>;

const isExtra = (value: unknown): value is ExtraAttempt => isRecord(value) && Array.isArray(value.tasks) && typeof value.givenAt === "number";

function cleanExtras(saved: unknown): ExtraAttempts {
  if (!isRecord(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved).map(([studentId, tests]) => [
      studentId,
      Object.fromEntries(Object.entries(isRecord(tests) ? tests : {}).filter((entry): entry is [string, ExtraAttempt] => isExtra(entry[1]))),
    ]),
  );
}

const store = storedValue<ExtraAttempts>("extra-attempts", cleanExtras);

const none: ExtraAttempts = {};

export function useExtraAttempts() {
  const saved = store.useValue();
  return saved === "loading" ? none : saved;
}

const withExtra = (progress: StudentProgress, testId: string, extra: ExtraAttempt | undefined) =>
  withRecord(progress, testId, { attempts: recordOf(progress, testId).attempts, ...(extra && { extra }) });

export const applyExtras = (progress: StudentProgress, extras: Record<string, ExtraAttempt> = {}) =>
  Object.entries(extras).reduce((current, [testId, extra]) => withExtra(current, testId, extra), progress);

function change(studentId: string, testId: string, extra: ExtraAttempt | undefined) {
  if (studentId === accounts.student.id) {
    updateProgress(studentId, (progress) => withExtra(progress, testId, extra));
    return;
  }
  const all = store.read();
  const others = Object.fromEntries(Object.entries(all[studentId] ?? {}).filter(([id]) => id !== testId));
  store.write({ ...all, [studentId]: extra ? { ...others, [testId]: extra } : others });
}

export const giveExtraAttempt = (studentId: string, testId: string, extra: ExtraAttempt) => change(studentId, testId, extra);
export const cancelExtraAttempt = (studentId: string, testId: string) => change(studentId, testId, undefined);
