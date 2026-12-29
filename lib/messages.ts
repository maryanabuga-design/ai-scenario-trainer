import prepared from "@/content/messages.json";
import { demoNow } from "@/lib/demo-date";
import { isRecord, storedValue } from "@/lib/stored-value";

export type Message = { from: "student" | "instructor"; text: string; at: number };

/** The messages before the demo starts. */
function preparedFor(accountId: string): Message[] {
  const list = (prepared as Record<string, { from: string; text: string; at: string }[]>)[accountId] ?? [];
  return list.map(({ from, text, at }) => ({
    from: from === "instructor" ? "instructor" : "student",
    text,
    at: new Date(at).getTime(),
  }));
}

/** `sent`: what was written in this browser. `readAt`: when the student last had the conversation open. */
type Saved = { sent: Message[]; readAt: number };

function cleanSaved(saved: unknown): Saved {
  if (!isRecord(saved)) return { sent: [], readAt: 0 };
  const isMessage = (value: unknown): value is Message =>
    isRecord(value) &&
    (value.from === "student" || value.from === "instructor") &&
    typeof value.text === "string" &&
    typeof value.at === "number";
  return {
    sent: Array.isArray(saved.sent) ? saved.sent.filter(isMessage) : [],
    readAt: typeof saved.readAt === "number" ? saved.readAt : 0,
  };
}

const stores = new Map<string, ReturnType<typeof storedValue<Saved>>>();

function storeOf(accountId: string) {
  let store = stores.get(accountId);
  if (!store) {
    store = storedValue<Saved>(`messages.${accountId}`, cleanSaved);
    stores.set(accountId, store);
  }
  return store;
}

/** The conversation between a student and the instructor, oldest first. */
export function useConversation(accountId: string): { messages: Message[]; unread: number } {
  const saved = storeOf(accountId).useValue();
  const { sent, readAt } = saved === "loading" ? cleanSaved(null) : saved;
  const messages = [...preparedFor(accountId), ...sent];
  return {
    messages,
    unread: saved === "loading" ? 0 : messages.filter(({ from, at }) => from === "instructor" && at > readAt).length,
  };
}

function send(accountId: string, from: Message["from"], text: string) {
  const store = storeOf(accountId);
  const { sent, readAt } = store.read();
  store.write({ sent: [...sent, { from, text, at: demoNow() }], readAt });
}

export const sendToInstructor = (studentId: string, text: string) => send(studentId, "student", text);
export const sendToStudent = (studentId: string, text: string) => send(studentId, "instructor", text);

export function markConversationRead(accountId: string) {
  const store = storeOf(accountId);
  const { sent } = store.read();
  const latest = Math.max(demoNow(), ...[...preparedFor(accountId), ...sent].map(({ at }) => at));
  store.write({ sent, readAt: latest });
}
