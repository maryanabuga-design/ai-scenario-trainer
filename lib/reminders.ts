import { demoNow } from "@/lib/demo-date";
import { isRecord, storedValue } from "@/lib/stored-value";

/** A reminder from the instructor. The student gets it in the notifications, not in Messages. */
export type Reminder = { title: string; text: string; at: number };

const isReminder = (value: unknown): value is Reminder =>
  isRecord(value) && typeof value.title === "string" && typeof value.text === "string" && typeof value.at === "number";

const stores = new Map<string, ReturnType<typeof storedValue<Reminder[]>>>();

function storeOf(studentId: string) {
  let store = stores.get(studentId);
  if (!store) {
    store = storedValue<Reminder[]>(`reminders.${studentId}`, (saved) => (Array.isArray(saved) ? saved.filter(isReminder) : []));
    stores.set(studentId, store);
  }
  return store;
}

const none: Reminder[] = [];

/** Oldest first. */
export function useReminders(studentId: string) {
  const saved = storeOf(studentId).useValue();
  return saved === "loading" ? none : saved;
}

export function sendReminder(studentId: string, { title, text }: Omit<Reminder, "at">) {
  const store = storeOf(studentId);
  store.write([...store.read(), { title, text, at: demoNow() }]);
}

export const clearReminders = (studentId: string) => storeOf(studentId).clear();
