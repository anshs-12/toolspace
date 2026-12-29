/** Show the coffee prompt only after this long on the page. */
export const COFFEE_DELAY_MS = 15_000;
/** After "Later" (or close), wait this many further visits before asking again. */
export const COFFEE_SNOOZE_VISITS = 5;

/**
 * Whether the prompt may show on this visit, given the stored state:
 * - 'never' / 'gave': never again
 * - 'snooze:<visit>': hidden until after that visit number
 * - a bare timestamp (the old time-based snooze): hidden until it passes
 * - anything else / nothing: allowed
 */
export function coffeeAllowed(state: string | null, visit: number, now: number): boolean {
  if (state === 'never' || state === 'gave') return false;
  if (state?.startsWith('snooze:')) {
    const untilVisit = Number(state.slice('snooze:'.length));
    return Number.isFinite(untilVisit) ? visit > untilVisit : true;
  }
  if (state && /^\d+$/.test(state)) return now >= Number(state);
  return true;
}

/** Stored state when the visitor taps "Later" on the given visit. */
export function coffeeSnoozeState(visit: number): string {
  return `snooze:${visit + COFFEE_SNOOZE_VISITS}`;
}
