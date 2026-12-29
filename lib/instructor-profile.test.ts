import { expect, it } from "vitest";
import groups from "@/content/groups.json";
import { instructorGroups, studentCount } from "./instructor-groups";
import { cleanInstructorProfile } from "./instructor-profile";

it("starts with the prepared phone and two emails on", () => {
  expect(cleanInstructorProfile(null, "+380 67 123 45 67")).toEqual({
    phone: "+380 67 123 45 67",
    photo: null,
    emails: { help: true, groups: true, weekly: false },
  });
});

it("keeps what was saved, also a removed phone, and drops what is broken", () => {
  const photo = "data:image/jpeg;base64,abc";
  expect(cleanInstructorProfile({ phone: "", photo, emails: { help: false, weekly: "yes" } }, "+380 67 123 45 67")).toEqual({
    phone: "",
    photo,
    emails: { help: false, groups: true, weekly: false },
  });
  expect(cleanInstructorProfile({ phone: 5, photo: "https://example.com/a.jpg", emails: [] })).toMatchObject({ phone: "", photo: null });
});

it("lists the groups of the instructor, with one that can be opened", () => {
  const list = instructorGroups("iryna-koval", 26);
  expect(list.map(({ name, when, addedOn, open }) => [name, when, addedOn, open])).toEqual([
    ["Fire safety team", "finish by 31 Dec", "3 Nov", true],
    ["Warehouse night shift", "finish by 15 Jan", "20 Nov", false],
    ["New starters · January", "starts 6 Jan", "24 Nov", false],
  ]);
});

it("gives a new instructor one group, added today", () => {
  expect(instructorGroups("iryna-koval-invited", 0)).toMatchObject([{ name: groups.current.name, students: 0, addedOn: "17 Dec" }]);
  expect([0, 1, 14].map(studentCount)).toEqual(["No students yet", "1 student", "14 students"]);
});
