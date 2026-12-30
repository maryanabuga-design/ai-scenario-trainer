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

/** "Lena Ortiz, Mark Chen and 1 more", or all of them when there are only `shown`. */
export function someNames(names: string[], shown = 2) {
  const more = names.length - shown;
  if (more > 0) return `${names.slice(0, shown).join(", ")} and ${more} more`;
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
