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

  it('says umami when the call fails or the answer is unreadable, and never echoes the key', async () => {
    const answers: (() => Promise<Response>)[] = [
      async () => new Response('denied', { status: 401 }),
      async () => new Response('<html>not json'),
      async () => new Response(JSON.stringify({ error: 'not an array' })),
      async () => Promise.reject(new Error('timeout for secret-key')),
    ];
    for (const answer of answers) {
      vi.stubGlobal('fetch', vi.fn(answer));
      const r = await handleToolRuns(get, { UMAMI_API_KEY: 'secret-key' });
      expect(r.status).toBe(503);
      expect(r.headers.get('Cache-Control')).toBe('no-store');
      const body = await r.text();
      expect(JSON.parse(body)).toEqual({ error: 'umami' });
      expect(body).not.toContain('secret-key');
    }
  });

  it('answers a real 0 when Umami has no tool-run row yet', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([{ x: 'other', y: 3 }]))));
    const r = await handleToolRuns(get, { UMAMI_API_KEY: 'k' });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ runs: 0 });
  });

  it('passes the total on, keeps the key server side, and asks Umami at most once a minute', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify([{ x: 'tool-run', y: 42 }])));
    vi.stubGlobal('fetch', fetch);
    const r = await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 1_000_000);
    expect(await r.json()).toEqual({ runs: 42 });
    expect(JSON.stringify(await (await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 1_030_000)).json())).not.toContain('k"');
    expect(fetch).toHaveBeenCalledTimes(1);
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)['x-umami-api-key']).toBe('k');
  });

  it('keeps the last total when Umami fails, and refuses writes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([{ x: 'tool-run', y: 9 }]))));
    await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 0);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 500 })));
    expect(await (await handleToolRuns(get, { UMAMI_API_KEY: 'k' }, 120_000)).json()).toEqual({ runs: 9 });
    expect((await handleToolRuns(new Request(get, { method: 'POST' }), { UMAMI_API_KEY: 'k' })).status).toBe(405);
  });
});
