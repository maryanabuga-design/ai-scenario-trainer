import { storedValue } from "@/lib/stored-value";

/** The updates an instructor has read, opened or closed: they are not new any more and do not pop up again. */
const store = storedValue<string[]>("closed-updates", (saved) =>
  Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [],
);

export const useClosedUpdates = () => store.useValue();
export const closeUpdate = (...ids: string[]) => store.write([...new Set([...store.read(), ...ids])]);
