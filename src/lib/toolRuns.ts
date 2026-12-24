import { UMAMI_WEBSITE_ID } from '../csp';

/**
 * The home page's live counter: how many times the tools have been run, read from
 * Umami, which already counts each run as a `tool-run` event (src/lib/analytics.ts).
 * Nothing new is collected; the Worker only asks Umami for the total and passes the
 * number on. The API key stays on the server (a Worker secret, UMAMI_API_KEY).
 */
export const TOOL_RUNS_PATH = '/tool-runs.json';

const UMAMI_API = 'https://api.umami.is/v1';
const EVENT = 'tool-run';
/** Counting starts before the site's first tracked run, so the total covers all of them. */
const START_MS = Date.UTC(2025, 0, 1);
/** Umami is asked at most once a minute per Worker instance. */
const FRESH_MS = 60_000;

export interface ToolRunsEnv {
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

/**
 * GET /tool-runs.json → { runs }. When there is no number to give it is a 503 that says why, so a
 * blank counter can be diagnosed from outside: "no-key" when the UMAMI_API_KEY secret is not set on
 * the Worker, "umami" when Umami failed or answered something unreadable. The page hides the counter
 * either way, and the key itself is never part of an answer.
 */
export async function handleToolRuns(request: Request, env: ToolRunsEnv, now = Date.now()): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method' }, 405, 0);
  if (memo && now - memo.at < FRESH_MS) return json({ runs: memo.runs }, 200, 60);
  const key = env.UMAMI_API_KEY;
  if (!key) return json({ error: 'no-key' }, 503, 0);
  try {
    const url = `${UMAMI_API}/websites/${UMAMI_WEBSITE_ID}/metrics?type=event&startAt=${START_MS}&endAt=${now}`;
    const r = await fetch(url, { headers: { Accept: 'application/json', 'x-umami-api-key': key }, signal: AbortSignal.timeout(5000) });
    const runs = r.ok ? parseToolRuns(await r.json()) : null;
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
