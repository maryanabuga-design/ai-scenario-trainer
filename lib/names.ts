import { isRecord, storedValue } from "@/lib/stored-value";

export type PersonName = { firstName: string; lastName: string };

const stores = new Map<string, ReturnType<typeof storedValue<PersonName>>>();

/** The name a person checked or changed. Until then it is `first`, the one from the invite. */
export function nameStore(id: string, first: PersonName) {
  let store = stores.get(id);
  if (!store) {
    store = storedValue<PersonName>(`name.${id}`, (saved) =>
      isRecord(saved) && typeof saved.firstName === "string" && typeof saved.lastName === "string"
        ? { firstName: saved.firstName, lastName: saved.lastName }
        : { firstName: first.firstName, lastName: first.lastName },
    );
    stores.set(id, store);
  }
  return store;
}
