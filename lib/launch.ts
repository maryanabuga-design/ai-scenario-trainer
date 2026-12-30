let launched = false;

/** The splash is shown once per page load, and never after signing in. */
export const hasLaunched = () => launched;

export function markLaunched() {
  launched = true;
}
