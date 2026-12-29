import { storedValue } from "@/lib/stored-value";

/** The updates an instructor has closed or opened: they do not pop up again. */
const store = storedValue<string[]>("closed-updates", (saved) =>
  Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [],
);

export const useClosedUpdates = () => store.useValue();
export const closeUpdate = (id: string) => store.write([...store.read().filter((other) => other !== id), id]);
