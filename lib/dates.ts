import { trainingDeadline } from "@/lib/training-rules";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "31 Dec". Some browsers write "Sept", the other months have three letters. */
export const formatDay = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" }).replace("Sept", "Sep");

/** "31 Dec 2026" */
export const formatDayYear = (time: number) => `${formatDay(time)} ${new Date(time).getFullYear()}`;

const formatTime = (time: number) =>
  new Date(time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "31 Dec, 18:00" */
export const formatDayTime = (time: number) => `${formatDay(time)}, ${formatTime(time)}`;

export const deadlineDay = () => formatDay(trainingDeadline());
export const deadlineTime = () => formatDayTime(trainingDeadline());

/** "Today", "Yesterday", "Tomorrow" or "6 Nov". */
export function dayName(time: number, now: number) {
  const days = daysBetween(time, now);
  if (days === 0) return "Today";
  if (days === -1) return "Tomorrow";
  return days === 1 ? "Yesterday" : formatDay(time);
}

/** In a list of messages: "09:12" today, "Mon" in the last three days, "12 Dec" before. */
export function messageDay(time: number, now: number) {
  const days = daysBetween(time, now);
  if (days <= 0) return formatTime(time);
  return days <= 3 ? new Date(time).toLocaleDateString("en-GB", { weekday: "short" }) : formatDay(time);
}

/** Under a message, below the name of its day: "09:12" today, "Yesterday, 16:20" before. */
export const messageTime = (time: number, now: number) => (daysBetween(time, now) <= 0 ? formatTime(time) : dayAndTime(time, now));

/** "Yesterday, 16:20" */
export const dayAndTime = (time: number, now: number) => `${dayName(time, now)}, ${formatTime(time)}`;

/** The same inside a sentence: "tomorrow, 16:20" */
export const dayAndTimeInText = (time: number, now: number) => dayAndTime(time, now).replace(/^(To|Y)/, (start) => start.toLowerCase());

const count = (value: number, unit: string) => `${value} ${unit}${value === 1 ? "" : "s"}`;

/** "Just now", "20 min ago", "2 hours ago", "Yesterday" or "6 Nov". */
export function timeAgo(time: number, now: number) {
  const day = dayName(time, now);
  if (day === "Yesterday" || now - time >= DAY) return day;
  const passed = now - time;
  if (passed < MINUTE) return "Just now";
  if (passed < HOUR) return `${Math.floor(passed / MINUTE)} min ago`;
  return `${count(Math.floor(passed / HOUR), "hour")} ago`;
}

const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);

/** Whole days between two times: 1 from today to tomorrow. Rounded, because a day is 23 or 25 hours long when the clocks change. */
export const daysBetween = (from: number, to: number) => Math.round((midnight(to) - midnight(from)) / DAY);

/** "14 days", or "Today" on the last day and "Overdue" later. */
export function daysToDeadline(now: number) {
  const days = daysBetween(now, trainingDeadline());
  return days > 0 ? count(days, "day") : days === 0 ? "Today" : "Overdue";
}

/** "in 14 days", or nothing on the last day and later. */
export function daysLeft(now: number) {
  return daysBetween(now, trainingDeadline()) > 0 ? `in ${daysToDeadline(now)}` : null;
}

/** "today", "yesterday" or "5 days ago", inside a sentence. */
export function daysAgo(time: number, now: number) {
  const days = daysBetween(time, now);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** "8 h 10 min", rounded to 10 minutes. */
export function formatDuration(minutes: number) {
  const rounded = Math.round(minutes / 10) * 10;
  const rest = rounded % 60;
  return `${Math.floor(rounded / 60)} h${rest ? ` ${rest} min` : ""}`;
}

/** Time left until the deadline: "2 weeks left". */
export function timeLeft(now: number) {
  const days = Math.floor((trainingDeadline() - now) / DAY);
  if (now > trainingDeadline()) return "Overdue";
  if (days >= 14) return `${count(Math.floor(days / 7), "week")} left`;
  return days < 1 ? "Less than a day left" : `${count(days, "day")} left`;
}
