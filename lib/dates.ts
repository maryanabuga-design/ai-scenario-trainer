import { DEADLINE } from "@/lib/training-rules";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "31 Dec" */
export const formatDay = (time: number) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const formatTime = (time: number) =>
  new Date(time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const deadline = new Date(DEADLINE).getTime();
export const deadlineDay = formatDay(deadline);

/** "Today", "Yesterday", "Tomorrow" or "6 Nov". */
export function dayName(time: number, now: number) {
  const midnight = (value: number) => new Date(value).setHours(0, 0, 0, 0);
  // rounded, because a day is 23 or 25 hours long when the clocks change
  const days = Math.round((midnight(now) - midnight(time)) / DAY);
  if (days === 0) return "Today";
  if (days === -1) return "Tomorrow";
  return days === 1 ? "Yesterday" : formatDay(time);
}

/** "Yesterday, 16:20" */
export const dayAndTime = (time: number, now: number) => `${dayName(time, now)}, ${formatTime(time)}`;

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

/** Time left until the deadline: "2 weeks left". */
export function timeLeft(now: number) {
  const days = Math.floor((deadline - now) / DAY);
  if (now > deadline) return "Overdue";
  if (days >= 14) return `${count(Math.floor(days / 7), "week")} left`;
  return days < 1 ? "Less than a day left" : `${count(days, "day")} left`;
}
