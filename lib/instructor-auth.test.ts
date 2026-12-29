import { beforeEach, expect, it, vi } from "vitest";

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

const read = (key: string) => JSON.parse(saved.get(`scenario-trainer.${key}`) ?? "null");

it("signs in the instructor with the code", async () => {
  const { checkInstructorCode, sendInstructorCode, logOutInstructor } = await import("./instructor-auth");
  expect(sendInstructorCode("maryana@example.com")).toBe("notFound");
  expect(read("instructor-auth")).toBeNull();
  expect(sendInstructorCode("Iryna.Koval@example.com")).toBe("sent");
  expect(checkInstructorCode("482917")).toBe("wrong");
  expect(read("instructor-auth").pending.triesLeft).toBe(2);
  expect(checkInstructorCode("482913")).toBe("signedIn");
  expect(read("instructor-auth")).toEqual({ instructorId: "iryna-koval", pending: null });
  logOutInstructor();
  expect(read("instructor-auth")).toBeNull();
});

it("the invite always starts with an empty group, and does not touch the student", async () => {
  const { acceptInstructorInvite, isNewInstructor } = await import("./instructor-auth");
  const { inviteStudents } = await import("./group");
  acceptInstructorInvite({ firstName: "Ira", lastName: "Koval" });
  const { instructorId } = read("instructor-auth");
  expect(isNewInstructor(instructorId)).toBe(true);
  inviteStudents(instructorId, ["a@example.com"]);
  expect(read(`group.${instructorId}`).invites).toHaveLength(1);
  acceptInstructorInvite({ firstName: "Ira", lastName: "Koval" });
  expect(read(`group.${instructorId}`)).toEqual({ welcomed: false, invites: [] });
  expect(read(`name.${instructorId}`).firstName).toBe("Ira");
  expect(read("auth")).toBeNull();
});
