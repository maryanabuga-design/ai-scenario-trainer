import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { awardIds, awardsOf } from "@/lib/awards";
import { cleanProfile, isPhone } from "@/lib/profile";

it("uses the first settings for missing or damaged data", () => {
  const first = cleanProfile(null);
  expect(first).toMatchObject({ phone: "", photo: null, notifications: { deadlines: true, practice: false, email: false } });
  expect(cleanProfile({ phone: 5, photo: "https://example.com/a.jpg", notifications: { deadlines: "no" } })).toEqual(first);
  expect(cleanProfile({ phone: "123 45 67", notifications: { deadlines: false } })).toMatchObject({
    phone: "123 45 67",
    notifications: { deadlines: false, tests: true },
  });
});

it("accepts an empty phone or a full number", () => {
  expect(["", "+44 20 7946 0000", "(020) 7946-0000"].every(isPhone)).toBe(true);
  expect(["12", "call me", "+44 20 7946 000x"].some(isPhone)).toBe(false);
});

it("lists earlier certificates, newest first and valid for 12 months", () => {
  const awards = awardsOf("maryana");
  expect(awards).toHaveLength(7);
  expect(awards[0].title).toBe("Fire extinguishers");
  expect(new Date(awards[0].validUntil).getFullYear()).toBe(2027);
  const now = new Date(2026, 11, 17, 12).getTime();
  expect(awards.filter((award) => award.validUntil <= now)).toHaveLength(4);
  expect(awards.filter(({ image }) => image).map(({ title }) => title)).toEqual(["Fire extinguishers", "First aid at work"]);
  expect(awards.every(({ image }) => !image || (image.alt && existsSync(`public${image.src}`)))).toBe(true);
  expect(awardsOf("maryana-invited")).toEqual([]);
  expect(new Set(awardIds).size).toBe(awardIds.length);
});
