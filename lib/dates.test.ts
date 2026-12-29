import { expect, it } from "vitest";
import { dayAndTime, timeAgo, timeLeft, formatDayYear } from "./dates";

const at = (text: string) => new Date(text).getTime();
const now = at("2026-12-17T10:30:00");

it("says how long ago something was", () => {
  expect(timeAgo(at("2026-12-17T10:29:30"), now)).toBe("Just now");
  expect(timeAgo(at("2026-12-17T12:00:00"), now)).toBe("Just now");
  expect(timeAgo(at("2026-12-17T10:10:00"), now)).toBe("20 min ago");
  expect(timeAgo(at("2026-12-17T09:30:00"), now)).toBe("1 hour ago");
  expect(timeAgo(at("2026-12-17T08:12:00"), now)).toBe("2 hours ago");
  expect(timeAgo(at("2026-12-16T23:00:00"), now)).toBe("Yesterday");
  expect(timeAgo(at("2026-11-06T10:00:00"), now)).toBe("6 Nov");
  expect(dayAndTime(at("2026-12-16T16:20:00"), now)).toBe("Yesterday, 16:20");
});

it("says how much time is left until the deadline", () => {
  expect(timeLeft(now)).toBe("2 weeks left");
  expect(timeLeft(at("2026-12-18T10:00:00"))).toBe("13 days left");
  expect(timeLeft(at("2026-12-30T10:00:00"))).toBe("1 day left");
  expect(timeLeft(at("2026-12-31T10:00:00"))).toBe("Less than a day left");
  expect(timeLeft(at("2027-01-01T10:00:00"))).toBe("Overdue");
});

it("writes every month with three letters", () => {
  expect(formatDayYear(new Date(2025, 8, 12).getTime())).toBe("12 Sep 2025");
});
