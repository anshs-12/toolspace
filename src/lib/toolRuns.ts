import { UMAMI_WEBSITE_ID } from '../csp';

/**
 * The home page's live counter: how many times the tools have been run, read from
 * Umami, which already counts each run as a `tool-run` event (src/lib/analytics.ts).
 * Nothing new is collected; the Worker only asks Umami for the total and passes the
 * number on. Umami's account API keys need its Pro plan, so the counter reads the
 * website's public share link instead: the share token stays on the server (a Worker
 * secret, UMAMI_API_KEY), the share endpoint hands out the short-lived token the
 * metrics call needs, and the link exposes these numbers and nothing else.
 */
export const TOOL_RUNS_PATH = '/tool-runs.json';

const UMAMI_SHARE_API = 'https://gateway-eu.umami.is/api';
const EVENT = 'tool-run';
/** Counting starts before the site's first tracked run, so the total covers all of them. */
const START_MS = Date.UTC(2025, 0, 1);
/** Umami is asked at most once a minute per Worker instance. */
const FRESH_MS = 60_000;

export interface ToolRunsEnv {
  /** The website's Umami share token, not an account API key. */
  UMAMI_API_KEY?: string;
}

/** The `tool-run` total from Umami's event metrics ([{ x: name, y: count }]), or null. */
export function parseToolRuns(body: unknown): number | null {
  const rows = Array.isArray(body) ? body : (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(rows)) return null;
  const row = rows.find((r) => (r as { x?: unknown } | null)?.x === EVENT) as { y?: unknown } | undefined;
  if (!row) return 0;
  return typeof row.y === 'number' && Number.isInteger(row.y) && row.y >= 0 ? row.y : null;
}

let memo: { runs: number; at: number } | null = null;

function json(body: unknown, status: number, maxAge: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': maxAge > 0 ? `public, max-age=${maxAge}` : 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

/** The short-lived token a share link hands out, or null when Umami will not give one. */
async function shareToken(share: string, signal: AbortSignal): Promise<string | null> {
  const r = await fetch(`${UMAMI_SHARE_API}/share/${share}`, { headers: { Accept: 'application/json' }, signal });
  if (!r.ok) return null;
  const body = (await r.json()) as { token?: unknown } | null;
  return typeof body?.token === 'string' ? body.token : null;
}

/**
 * GET /tool-runs.json → { runs }. When there is no number to give it is a 503 that says why, so a
 * blank counter can be diagnosed from outside: "no-key" when the UMAMI_API_KEY secret is not set on
 * the Worker, "umami" when Umami failed or answered something unreadable. The page hides the counter
 * either way, and the token itself is never part of an answer.
 */
export async function handleToolRuns(request: Request, env: ToolRunsEnv, now = Date.now()): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method' }, 405, 0);
  if (memo && now - memo.at < FRESH_MS) return json({ runs: memo.runs }, 200, 60);
  const share = env.UMAMI_API_KEY;
  if (!share) return json({ error: 'no-key' }, 503, 0);
  try {
    const signal = AbortSignal.timeout(5000);
    const token = await shareToken(share, signal);
    const url = `${UMAMI_SHARE_API}/websites/${UMAMI_WEBSITE_ID}/metrics?type=event&startAt=${START_MS}&endAt=${now}`;
    const r = token
      ? await fetch(url, {
          headers: { Accept: 'application/json', 'x-umami-share-token': token, 'x-umami-share-context': '1' },
          signal,
        })
      : null;
    const runs = r && r.ok ? parseToolRuns(await r.json()) : null;
    if (runs === null) return memo ? json({ runs: memo.runs }, 200, 30) : json({ error: 'umami' }, 503, 0);
    memo = { runs, at: now };
    return json({ runs }, 200, 60);
  } catch {
    return memo ? json({ runs: memo.runs }, 200, 30) : json({ error: 'umami' }, 503, 0);
  }
}

/** For tests: forget the remembered total. */
export function resetToolRunsMemo() {
  memo = null;
}
