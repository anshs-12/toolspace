import { useEffect, useState } from 'react';
import { TOOL_RUNS_PATH } from './toolRuns';

/**
 * The browser's side of /tool-runs.json, shared by the header's figure and the home page's counter,
 * so a page with both asks once. The last good number is kept for the session: the next page shows
 * it at once instead of waiting, and it is asked for again at most once a minute.
 */
export interface ToolRuns {
  n: number;
  /** Only the local dev server answers a sample (vite.config.ts); it is always labelled as one. */
  sample: boolean;
}

export const REFRESH_MS = 60_000;
const CACHE_KEY = 'toolspace-tool-runs';

/** The total from the endpoint's body, or null when it is not a whole number of at least 0. */
export function parseRuns(body: unknown): ToolRuns | null {
  const b = body as { runs?: unknown; sample?: unknown } | null;
  const n = b?.runs;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? { n, sample: b?.sample === true } : null;
}

let last: { runs: ToolRuns; at: number } | null = null;
let asking: Promise<ToolRuns | null> | null = null;

function remembered(): { runs: ToolRuns; at: number } | null {
  if (last) return last;
  try {
    const v = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null') as { n?: unknown; sample?: unknown; at?: unknown } | null;
    const runs = parseRuns({ runs: v?.n, sample: v?.sample });
    if (runs && typeof v?.at === 'number' && v.at <= Date.now()) last = { runs, at: v.at };
  } catch {
    // storage blocked or unreadable: ask instead
  }
  return last;
}

/** The total, from memory when it is under a minute old. Null when there has never been a good answer. */
export function readToolRuns(): Promise<ToolRuns | null> {
  const known = remembered();
  if (known && Date.now() - known.at < REFRESH_MS) return Promise.resolve(known.runs);
  asking ??= (async () => {
    try {
      const r = await fetch(TOOL_RUNS_PATH, { credentials: 'omit' });
      const runs = r.ok ? parseRuns(await r.json()) : null;
      if (!runs) return last?.runs ?? null;
      last = { runs, at: Date.now() };
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ...runs, at: last.at }));
      } catch {
        // storage blocked: this page still has it
      }
      return runs;
    } catch {
      return last?.runs ?? null;
    } finally {
      asking = null;
    }
  })();
  return asking;
}

/** For tests: forget everything. */
export function resetToolRunsClient() {
  last = null;
  asking = null;
}

/** The total so far, refreshed every minute while the tab is visible; null until there is a real number. */
export function useToolRuns(): ToolRuns | null {
  const [runs, setRuns] = useState<ToolRuns | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.visibilityState !== 'visible') return;
      void readToolRuns().then((got) => {
        if (alive && got) setRuns((was) => (was && was.n === got.n && was.sample === got.sample ? was : got));
      });
    };
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    document.addEventListener('visibilitychange', load);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, []);
  return runs;
}
