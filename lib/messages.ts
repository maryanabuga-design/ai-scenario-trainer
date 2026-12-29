import prepared from "@/content/messages.json";
import { alreadyHappened, demoNow } from "@/lib/demo-date";
import { isRecord, storedValue, useStoredValues } from "@/lib/stored-value";

export type Message = { from: "student" | "instructor"; text: string; at: number };

type Prepared = { from: string; text: string; at: string; new?: boolean };

const preparedList = (accountId: string) => (prepared as Record<string, Prepared[]>)[accountId] ?? [];

/** The messages before the demo starts. */
const preparedFor = (accountId: string): Message[] =>
  preparedList(accountId).map(({ from, text, at }) => ({
    from: from === "instructor" ? "instructor" : "student",
    text,
    at: alreadyHappened(at),
  }));

/**
 * `sent`: what was written in this browser. `readAt`: when the student last had the conversation open.
 * `seen`: how many messages of the student the instructor has seen.
 */
type Saved = { sent: Message[]; readAt: number; seen?: number };

export function cleanConversation(saved: unknown): Saved {
  if (!isRecord(saved)) return { sent: [], readAt: 0 };
  const isMessage = (value: unknown): value is Message =>
    isRecord(value) &&
    (value.from === "student" || value.from === "instructor") &&
    typeof value.text === "string" &&
    typeof value.at === "number";
  return {
    sent: Array.isArray(saved.sent) ? saved.sent.filter(isMessage) : [],
    readAt: typeof saved.readAt === "number" ? saved.readAt : 0,
    ...(typeof saved.seen === "number" && { seen: saved.seen }),
  };
}

const stores = new Map<string, ReturnType<typeof storedValue<Saved>>>();

function storeOf(accountId: string) {
  let store = stores.get(accountId);
  if (!store) {
    store = storedValue<Saved>(`messages.${accountId}`, cleanConversation);
    stores.set(accountId, store);
  }
  return store;
}

/** The conversation between a student and the instructor, oldest first. */
export function useConversation(accountId: string): { messages: Message[]; unread: number } {
  const saved = storeOf(accountId).useValue();
  const { sent, readAt } = saved === "loading" ? cleanConversation(null) : saved;
  const messages = [...preparedFor(accountId), ...sent];
  return {
    messages,
    unread: saved === "loading" ? 0 : messages.filter(({ from, at }) => from === "instructor" && at > readAt).length,
  };
}

const fromStudent = (messages: { from: string }[]) => messages.filter(({ from }) => from === "student").length;

export type Conversation = { studentId: string; messages: Message[]; unread: number };

/** One conversation as the instructor sees it: `unread` counts the messages of the student. */
export function conversationOf(studentId: string, { sent, seen }: Saved): Conversation {
  const messages = [...preparedFor(studentId), ...sent];
  const seenAtFirst = fromStudent(preparedList(studentId).filter((message) => !message.new));
  return { studentId, messages, unread: Math.max(0, fromStudent(messages) - (seen ?? seenAtFirst)) };
}

/** The conversations with these students, in the same order. Empty ones too. */
export function useConversations(studentIds: string[]): Conversation[] {
  const saved = useStoredValues(studentIds.map((id) => `messages.${id}`), cleanConversation);
  return saved === "loading" ? [] : studentIds.map((id, index) => conversationOf(id, saved[index]));
}

/** The demo is always on the same day: a message written on another real day still comes after the earlier ones, and is new. */
function send(accountId: string, from: Message["from"], text: string) {
  const store = storeOf(accountId);
  const { sent, readAt, seen } = store.read();
  const last = Math.max(0, ...[...preparedFor(accountId), ...sent].map(({ at }) => at));
  store.write({ sent: [...sent, { from, text, at: Math.max(demoNow(), readAt + 1, last + 1) }], readAt, seen });
}

export const sendToInstructor = (studentId: string, text: string) => send(studentId, "student", text);
export const sendToStudent = (studentId: string, text: string) => send(studentId, "instructor", text);

export function markConversationRead(accountId: string) {
  const store = storeOf(accountId);
  const { sent, seen } = store.read();
  const latest = Math.max(demoNow(), ...[...preparedFor(accountId), ...sent].map(({ at }) => at));
  store.write({ sent, readAt: latest, seen });
}

/** The instructor has the conversation open. */
export function markSeenByInstructor(studentId: string) {
  const store = storeOf(studentId);
  const saved = store.read();
  if (conversationOf(studentId, saved).unread === 0) return;
  store.write({ ...saved, seen: fromStudent([...preparedList(studentId), ...saved.sent]) });
}
