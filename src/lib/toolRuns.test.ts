import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleToolRuns, parseToolRuns, resetToolRunsMemo } from './toolRuns';

describe('parseToolRuns', () => {
  it('reads the tool-run row', () => {
    expect(parseToolRuns([{ x: 'other', y: 4 }, { x: 'tool-run', y: 1234 }])).toBe(1234);
    expect(parseToolRuns({ data: [{ x: 'tool-run', y: 7 }] })).toBe(7);
  });

  it('is 0 with no runs yet, null for anything it cannot read', () => {
    expect(parseToolRuns([])).toBe(0);
    expect(parseToolRuns([{ x: 'tool-run', y: -1 }])).toBeNull();
    expect(parseToolRuns({ error: 'nope' })).toBeNull();
    expect(parseToolRuns(null)).toBeNull();
  });
});

/**
 * Umami is asked in two steps: the share link hands out a short-lived token, then the
 * metrics call spends it. The stub answers both by URL, so a test can say what each step
 * does, and a failing share link is a case of its own.
 */
function umami(rows: unknown, opts: { shareStatus?: number; metricsStatus?: number } = {}) {
  return async (input: unknown): Promise<Response> => {
    const url = typeof input === 'string' ? input : String((input as { url?: string })?.url ?? input);
    if (url.includes('/share/')) {
      return opts.shareStatus ? new Response('no', { status: opts.shareStatus }) : new Response(JSON.stringify({ token: 'tok' }));
    }
    if (opts.metricsStatus) return new Response('down', { status: opts.metricsStatus });
    return new Response(JSON.stringify(rows));
  };
}

describe('handleToolRuns', () => {
  afterEach(() => {
    resetToolRunsMemo();
    vi.unstubAllGlobals();
  });
  const get = new Request('https://toolspace.tech/tool-runs.json');

  it('says no-key without the secret, and never calls Umami', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const r = await handleToolRuns(get, {});
    expect(r.status).toBe(503);
    expect(r.headers.get('Cache-Control')).toBe('no-store');
    expect(await r.json()).toEqual({ error: 'no-key' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('says umami when the share link refuses, the metrics call fails, or the answer is unreadable, and never echoes the key', async () => {
    const cases: ((input: unknown) => Promise<Response>)[] = [
      umami(null, { shareStatus: 401 }),
      umami(null, { metricsStatus: 500 }),
      umami('<html>not json'),
      umami({ error: 'not an array' }),
      async () => {
        throw new Error('timeout for secret-key');
      },
    ];
    for (const answer of cases) {
      vi.stubGlobal('fetch', vi.fn(answer));
      const r = await handleToolRuns(get, { UMAMI_API_KEY: 'secret-key' });
      expect(r.status).toBe(503);
      expect(r.headers.get('Cache-Control')).toBe('no-store');
      const body = await r.text();
      expect(JSON.parse(body)).toEqual({ error: 'umami' });
      expect(body).not.toContain('secret-key');
      resetToolRunsMemo();
    }
  });

  it('answers a real 0 when Umami has no tool-run row yet', async () => {
    vi.stubGlobal('fetch', vi.fn(umami([{ x: 'other', y: 3 }])));
    const r = await handleToolRuns(get, { UMAMI_API_KEY: 'k' });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ runs: 0 });
  });

  it('passes the total on, keeps the key server side, and asks Umami at most once a minute', async () => {
    const fetch = vi.fn(umami([{ x: 'tool-run', y: 42 }]));
    vi.stubGlobal('fetch', fetch);
    const r = await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 1_000_000);
    expect(await r.json()).toEqual({ runs: 42 });
    const [shareUrl, shareInit] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    const [metricsUrl, metricsInit] = fetch.mock.calls[1] as unknown as [string, RequestInit];
    // The share token is asked for first, and only the metrics call carries it
    expect(shareUrl).toContain('/share/');
    expect(metricsUrl).toContain('/metrics');
    expect((metricsInit.headers as Record<string, string>)['x-umami-share-token']).toBe('tok');
    expect(JSON.stringify(shareInit)).not.toContain('x-umami-share-token');
    // Inside the minute the remembered total answers without asking again
    const second = await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 1_030_000);
    expect(await second.json()).toEqual({ runs: 42 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('keeps the last total when Umami fails, and refuses writes', async () => {
    vi.stubGlobal('fetch', vi.fn(umami([{ x: 'tool-run', y: 9 }])));
    await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 0);
    vi.stubGlobal('fetch', vi.fn(umami(null, { shareStatus: 500 })));
    expect(await (await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 120_000)).json()).toEqual({ runs: 9 });
    expect((await handleToolRuns(new Request(get, { method: 'POST' }), { UMAMI_API_KEY: 'k' })).status).toBe(405);
  });
});
