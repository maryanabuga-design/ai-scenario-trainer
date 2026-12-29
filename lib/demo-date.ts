/** The day the demo takes place: the prepared data, "2 weeks left" and the deadline are written around it. */
const DEMO_DAY = [2026, 11, 17] as const;

/** Now in the demo: always 17 Dec 2026, at the current time of day. */
export function demoNow() {
  const real = new Date();
  return new Date(...DEMO_DAY, real.getHours(), real.getMinutes(), real.getSeconds(), real.getMilliseconds()).getTime();
}
