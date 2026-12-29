import { useMemo } from "react";
import accounts from "@/content/accounts.json";
import { demoNow } from "@/lib/demo-date";
import { preparedGroupMessages } from "@/lib/group-messages";
import { isRecord, storedValue } from "@/lib/stored-value";

/** From the instructor. The student gets it in the notifications, not in Messages. `toMany`: written to several students at once. */
export type Reminder = { title: string; text: string; at: number; toMany?: boolean };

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
/** The demo student got the earlier messages to the whole group too. */
const toWholeGroup: Reminder[] = preparedGroupMessages.map(({ title, text, at }) => ({ title, text, at, toMany: true }));

/** Oldest first. */
export function useReminders(studentId: string) {
  const saved = storeOf(studentId).useValue();
  return useMemo(() => (saved === "loading" ? none : studentId === accounts.student.id ? [...toWholeGroup, ...saved] : saved), [saved, studentId]);
}

function send(studentId: string, reminder: Reminder) {
  const store = storeOf(studentId);
  store.write([...store.read(), reminder]);
}

export const sendReminder = (studentId: string, { title, text }: { title: string; text: string }) => send(studentId, { title, text, at: demoNow() });

/** The same text for several students, for example the whole group. */
export function messageStudents(studentIds: string[], title: string, text: string) {
  const at = demoNow();
  for (const id of studentIds) send(id, { title, text, at, toMany: true });
}

export const clearReminders = (studentId: string) => storeOf(studentId).clear();
