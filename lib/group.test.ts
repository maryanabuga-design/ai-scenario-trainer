import { expect, it } from "vitest";
import examples from "@/content/example-students.json";
import { cleanGroup, nameFromEmail, readEmails } from "@/lib/group";

it("reads a pasted list with commas, semicolons, spaces and new lines", () => {
  expect(readEmails("a@example.com, B@example.com;c@example.com\n\nd@example.com  a@example.com", [])).toEqual({
    emails: ["a@example.com", "b@example.com", "c@example.com", "d@example.com"],
    problems: [],
  });
  expect(readEmails("<ann@example.com>,", []).emails).toEqual(["ann@example.com"]);
});

it("says what is wrong with an email", () => {
  expect(readEmails("felix.braun@exmaple tom@example.com nadia.koval@example.com new@example.com", ["tom@example.com"])).toEqual({
    emails: ["new@example.com"],
    problems: [
      { email: "felix.braun@exmaple", reason: "invalid" },
      { email: "tom@example.com", reason: "inGroup" },
      { email: "nadia.koval@example.com", reason: "otherGroup" },
    ],
  });
});

it("has 24 example students that can all be invited", () => {
  expect(readEmails(examples.join(" "), []).emails).toHaveLength(24);
});

it("makes a name for the initials", () => {
  expect(nameFromEmail("ivan.petrenko@example.com")).toBe("ivan petrenko");
  expect(nameFromEmail("ivan@example.com")).toBe("ivan");
});

it("reads damaged data as an empty group", () => {
  expect(cleanGroup("x")).toEqual({ welcomed: false, invites: [] });
  expect(cleanGroup({ welcomed: true, invites: [{ email: 1 }, { email: "a@example.com", sentAt: 5 }] })).toEqual({
    welcomed: true,
    invites: [{ email: "a@example.com", sentAt: 5 }],
  });
});
