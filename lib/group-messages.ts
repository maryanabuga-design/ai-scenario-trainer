import accounts from "@/content/accounts.json";
import prepared from "@/content/group-messages.json";
import { demoNow } from "@/lib/demo-date";
import { isRecord, storedValue } from "@/lib/stored-value";

/** What the instructor wrote to several students at once. `names`: the chosen ones, without it the whole group. */
export type GroupMessage = { title: string; text: string; at: number; to: number; names?: string[] };

/** Sent before the demo starts. */
export const preparedGroupMessages: GroupMessage[] = prepared.map((message) => ({ ...message, at: new Date(message.at).getTime() }));

export function cleanGroupMessages(saved: unknown): GroupMessage[] {
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (value): value is GroupMessage =>
      isRecord(value) &&
      typeof value.title === "string" &&
      typeof value.text === "string" &&
      typeof value.at === "number" &&
      typeof value.to === "number" &&
      (value.names === undefined || (Array.isArray(value.names) && value.names.every((name) => typeof name === "string"))),
  );
}

const stores = new Map<string, ReturnType<typeof storedValue<GroupMessage[]>>>();

function storeOf(instructorId: string) {
  let store = stores.get(instructorId);
  if (!store) {
    store = storedValue<GroupMessage[]>(`group-messages.${instructorId}`, cleanGroupMessages);
    stores.set(instructorId, store);
  }
  return store;
}

/** Oldest first. */
export function useGroupMessages(instructorId: string): GroupMessage[] {
  const saved = storeOf(instructorId).useValue();
  if (saved === "loading") return [];
  return instructorId === accounts.instructor.id ? [...preparedGroupMessages, ...saved] : saved;
}

export function saveGroupMessage(instructorId: string, message: Omit<GroupMessage, "at">) {
  const store = storeOf(instructorId);
  store.write([...store.read(), { ...message, at: demoNow() }]);
}
