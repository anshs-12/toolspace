import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatStars } from './repoStars';
import { parseRuns, readToolRuns, REFRESH_MS, resetToolRunsClient } from './toolRunsClient';

const answer = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('parseRuns', () => {
  it('takes whole numbers only, and keeps the sample mark', () => {
    expect(parseRuns({ runs: 12_400 })).toEqual({ n: 12_400, sample: false });
    expect(parseRuns({ runs: 5, sample: true })).toEqual({ n: 5, sample: true });
    expect(parseRuns({ runs: 0 })).toEqual({ n: 0, sample: false });
    for (const v of [null, undefined, {}, { error: 'no-key' }, { runs: '7' }, { runs: 1.5 }, { runs: -1 }]) expect(parseRuns(v)).toBeNull();
  });

  it('the header shortens it like the stars, and shows nothing for 0', () => {
    expect(formatStars(12_400)).toBe('12.4k');
    expect(formatStars(0)).toBeNull();
  });
});

describe('readToolRuns', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    resetToolRunsClient();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('asks once for two readers, sends no credentials, and not again within a minute', async () => {
    const fetch = answer({ runs: 42 });
    vi.stubGlobal('fetch', fetch);
    expect(await Promise.all([readToolRuns(), readToolRuns()])).toEqual([{ n: 42, sample: false }, { n: 42, sample: false }]);
    await readToolRuns();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]).toEqual(['/tool-runs.json', { credentials: 'omit' }]);
    vi.setSystemTime(1_000_000 + REFRESH_MS);
    await readToolRuns();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('is null when it has never had a number, and keeps the last good one after that', async () => {
    vi.stubGlobal('fetch', answer({ error: 'no-key' }, 503));
    expect(await readToolRuns()).toBeNull();
    vi.stubGlobal('fetch', answer({ runs: 9 }));
    expect(await readToolRuns()).toEqual({ n: 9, sample: false });
    vi.setSystemTime(1_000_000 + 2 * REFRESH_MS);
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('offline'))));
    expect(await readToolRuns()).toEqual({ n: 9, sample: false });
  });
});
