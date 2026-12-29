import { describe, expect, it } from 'vitest';
import { COFFEE_DELAY_MS, coffeeAllowed, coffeeSnoozeState } from './coffeePrompt';

describe('coffee prompt timing', () => {
  it('waits 15 seconds before asking', () => {
    expect(COFFEE_DELAY_MS).toBe(15_000);
  });

  it('allows a first-time visitor', () => {
    expect(coffeeAllowed(null, 1, 0)).toBe(true);
  });

  it('never asks again after a coffee or a no', () => {
    expect(coffeeAllowed('gave', 100, 0)).toBe(false);
    expect(coffeeAllowed('never', 100, 0)).toBe(false);
  });

  it('"Later" hides it for the next 5 visits, then asks again', () => {
    const state = coffeeSnoozeState(3);
    for (const visit of [4, 5, 6, 7, 8]) expect(coffeeAllowed(state, visit, 0)).toBe(false);
    expect(coffeeAllowed(state, 9, 0)).toBe(true);
  });

  it('still honours an old time-based snooze', () => {
    expect(coffeeAllowed('2000', 10, 1999)).toBe(false);
    expect(coffeeAllowed('2000', 10, 2000)).toBe(true);
  });
});
