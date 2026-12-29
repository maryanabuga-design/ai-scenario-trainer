import { describe, expect, it } from "vitest";
import { preparedDrafts } from "./content-drafts";
import { applyExtras } from "./extra-attempts";
import { groupStudents, preparedStudents } from "./group-students";
import { cleanGroupMessages } from "./group-messages";
import { cleanConversation, conversationOf } from "./messages";
import { messageDay, messageTime } from "./dates";
import { someNames } from "./names";
import { groupUpdates, type Update } from "./updates";

const now = new Date(2026, 11, 17, 15).getTime();
const group = groupStudents(preparedStudents(now), []);
const updates = (change: Partial<Parameters<typeof groupUpdates>[0]> = {}) => groupUpdates({ group, drafts: preparedDrafts, now, read: [], withNews: true, ...change });
const kinds = (list: Update[]) => list.map(({ kind }) => kind);

describe("updates of the group", () => {
  it("are the newest first, and only today's are new", () => {
    expect(kinds(updates())).toEqual(["attempts", "check", "invites", "certificates", "news"]);
    expect(kinds(updates().filter(({ unread }) => unread))).toEqual(["attempts", "check", "invites"]);
    expect(kinds(updates().filter(({ action }) => action))).toEqual(["attempts", "check"]);
  });

  it("say what happened", () => {
    const [attempts, check, invites, certificates] = updates();
    expect(attempts).toMatchObject({ title: "Dario Pell has no attempts left on the final exam", text: "Best 72% · 3 of 3 attempts used" });
    expect(check).toMatchObject({ title: "2 quiz questions need a fix", text: "Evacuation · Moving through smoke", detail: "Question 7 has no correct answer, and question 14 is about First aid, not Moving through smoke." });
    expect(invites).toMatchObject({ title: "3 invites not accepted yet", text: "Eva Lindqvist, Lena Fischer and Max Berg · the first one sent 5 days ago" });
    expect(certificates.title).toBe("3 students earned the certificate");
  });

  it("stay read, and are new again when something is added", () => {
    const read = updates().flatMap(({ keys }) => keys);
    expect(updates({ read }).some(({ unread }) => unread)).toBe(false);
    const more = updates({ read, drafts: [...preparedDrafts, { ...preparedDrafts[0], id: "draft-9" }] });
    expect(more.filter(({ unread }) => unread)).toMatchObject([{ title: "3 quiz questions need a fix", detail: expect.stringContaining("1 more needs a fix too.") }]);
  });

  it("are gone when they are done", () => {
    const given = group.map((student) => (student.id === "dario-pell" ? { ...student, progress: applyExtras(student.progress, { final: { tasks: [], givenAt: now } }) } : student));
    expect(kinds(updates({ group: given, drafts: [] }))).toEqual(["invites", "certificates", "news"]);
    expect(updates({ group: [], drafts: [], withNews: false })).toEqual([]);
  });

  it("never come from the future", () => {
    const early = new Date(2026, 11, 17, 0, 5).getTime();
    const list = groupUpdates({ group: groupStudents(preparedStudents(early), []), drafts: preparedDrafts, now: early, read: [], withNews: true });
    expect(list.every(({ at }) => at < early)).toBe(true);
    expect(list.find(({ kind }) => kind === "check")?.unread).toBe(true);
  });
});

describe("conversations", () => {
  const written = { from: "student" as const, text: "Hello", at: now };

  it("count what the student wrote and the instructor has not seen", () => {
    expect(conversationOf("chloe-martin", { sent: [], readAt: 0 }).unread).toBe(1);
    expect(conversationOf("chloe-martin", { sent: [], readAt: 0, seen: 1 }).unread).toBe(0);
    expect(conversationOf("chloe-martin", { sent: [written], readAt: 0, seen: 1 }).unread).toBe(1);
    expect(conversationOf("dario-pell", { sent: [], readAt: 0 }).unread).toBe(0);
    expect(conversationOf("maryana", { sent: [written, { ...written, from: "instructor" }], readAt: 0 }).unread).toBe(1);
    expect(conversationOf("sofia-marsh", cleanConversation({ sent: [{ from: "somebody" }], seen: "x" }))).toEqual({ studentId: "sofia-marsh", messages: [], unread: 0 });
  });

  it("have short times", () => {
    const at = (day: number) => new Date(2026, 11, day, 9, 5).getTime();
    expect([17, 16, 14, 12].map((day) => messageDay(at(day), now))).toEqual(["09:05", "Wed", "Mon", "12 Dec"]);
    expect([17, 16, 12].map((day) => messageTime(at(day), now))).toEqual(["09:05", "Yesterday, 09:05", "12 Dec, 09:05"]);
  });

  it("damaged messages to the group are left out", () => {
    const good = { title: "A", text: "B", at: 1, to: 2, names: ["C", "D"] };
    expect(cleanGroupMessages([good, { ...good, names: [1] }, { title: "A" }, null])).toEqual([good]);
    expect(cleanGroupMessages("x")).toEqual([]);
  });

  it("names are shortened", () => {
    expect([["A"], ["A", "B"], ["A", "B", "C"]].map((names) => someNames(names))).toEqual(["A", "A and B", "A, B and 1 more"]);
    expect(someNames(["A", "B", "C"], 3)).toBe("A, B and C");
  });
});
