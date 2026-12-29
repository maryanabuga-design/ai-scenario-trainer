import { useMemo, useSyncExternalStore } from "react";

const PREFIX = "scenario-trainer.";

const listeners = new Set<() => void>();
/** What was read or saved during this visit, so the app also works when the browser blocks storage. */
const memory = new Map<string, string | null>();

function readRaw(key: string) {
  if (!memory.has(key)) {
    try {
      memory.set(key, window.localStorage.getItem(key));
    } catch {
      memory.set(key, null);
    }
  }
  return memory.get(key) ?? null;
}

function writeRaw(key: string, raw: string | null) {
  memory.set(key, raw);
  try {
    if (raw === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, raw);
  } catch {
    // Storage is full or blocked: the copy in memory works for this visit.
  }
  listeners.forEach((listener) => listener());
}

/** Every change of any saved value, in this tab or another one. */
export function subscribe(listener: () => void) {
  // another tab saved something
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null) memory.clear();
    else memory.delete(key);
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parseWith<T>(clean: (saved: unknown) => T, raw: string | null) {
  try {
    return clean(raw === null ? null : JSON.parse(raw));
  } catch {
    return clean(null);
  }
}

/** The same kind of value under several names, in their order. "loading" until the browser has been read. */
export function useStoredValues<T>(names: string[], clean: (saved: unknown) => T): T[] | "loading" {
  const raw = useSyncExternalStore<string | undefined>(subscribe, () => JSON.stringify(names.map((name) => readRaw(PREFIX + name))), () => undefined);
  return useMemo(() => (raw === undefined ? "loading" : (JSON.parse(raw) as (string | null)[]).map((item) => parseWith(clean, item))), [raw, clean]);
}

/**
 * A value kept in this browser. `clean` gets the saved value, or null when there is none or it is
 * damaged, and always returns something the app can use.
 */
export function storedValue<T>(name: string, clean: (saved: unknown) => T) {
  const key = PREFIX + name;
  const parse = (raw: string | null) => parseWith(clean, raw);
  return {
    exists: () => readRaw(key) !== null,
    read: () => parse(readRaw(key)),
    write: (value: T) => writeRaw(key, JSON.stringify(value)),
    clear: () => writeRaw(key, null),
    /** "loading" until the browser has been read. */
    useValue(): T | "loading" {
      const raw = useSyncExternalStore<string | null | undefined>(subscribe, () => readRaw(key), () => undefined);
      return useMemo(() => (raw === undefined ? "loading" : parse(raw)), [raw]);
    },
  };
}
