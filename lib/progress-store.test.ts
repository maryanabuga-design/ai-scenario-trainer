import { beforeEach, expect, it, vi } from "vitest";
import { emptyProgress } from "./progress";

const saved = new Map<string, string>();

beforeEach(() => {
  saved.clear();
  vi.resetModules();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
});

/** A fresh copy of the module, as after a page reload. */
const reload = async () => {
  vi.resetModules();
  return import("./progress-store");
};

it("keeps the progress of each account apart, also after a reload", async () => {
  const store = await reload();
  store.updateProgress("maryana", (progress) => ({ ...progress, courseId: "electrical" }));
  const later = await reload();
  expect(later.readProgress("maryana").courseId).toBe("electrical");
  expect(later.readProgress("sofia")).toEqual(emptyProgress);
  expect(later.hasProgress("maryana")).toBe(true);
  expect(later.hasProgress("sofia")).toBe(false);
});

it("works for this visit when the browser blocks storage", async () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.stubGlobal("window", { localStorage: { getItem: blocked, setItem: blocked, removeItem: blocked } });
  const store = await reload();
  store.updateProgress("maryana", (progress) => ({ ...progress, courseId: "height" }));
  expect(store.readProgress("maryana").courseId).toBe("height");
});

it("reads damaged data and other versions as nothing done yet", async () => {
  for (const raw of ["{", "[]", '{"version":0,"progress":{}}', '{"version":1}']) {
    saved.set("scenario-trainer.progress.maryana", raw);
    expect((await reload()).readProgress("maryana")).toEqual(emptyProgress);
  }
});

it("drops what no longer exists in the content", async () => {
  const { cleanProgress } = await reload();
  const progress = {
    courseId: "gone",
    lessons: { gone: { readAt: 1 }, "recovery-position": { readAt: 1 } },
    scenarios: { gone: {} },
    tests: { evacuation: { attempts: [] }, flood: {} },
    exam: {},
  };
  expect(cleanProgress({ version: 1, progress })).toEqual({
    ...emptyProgress,
    lessons: { "recovery-position": { readAt: 1 } },
    tests: { evacuation: { attempts: [] } },
  });
});
