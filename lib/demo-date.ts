/** The day the demo takes place: the prepared data, "2 weeks left" and the deadline are written around it. */
const DEMO_DAY = [2026, 11, 17] as const;

/** The time of something prepared for the demo day. Early in the morning it has just happened: nothing comes from the future. */
export const alreadyHappened = (date: string, now = demoNow()) => Math.min(new Date(date).getTime(), now - 10 * 60_000);

/** Now in the demo: always 17 Dec 2026, at the current time of day. */
export function demoNow() {
  const real = new Date();
  return new Date(...DEMO_DAY, real.getHours(), real.getMinutes(), real.getSeconds(), real.getMilliseconds()).getTime();
}
