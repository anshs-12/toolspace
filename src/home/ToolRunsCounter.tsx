import { useEffect, useRef, useState } from 'react';
import { useToolRuns } from '@/lib/toolRunsClient';

/** Counts from the number on screen to the new one, quickly; straight to it when motion is reduced. */
function useCountUp(target: number | null): number | null {
  const [shown, setShown] = useState<number | null>(target);
  const from = useRef<number | null>(null);
  useEffect(() => {
    if (target === null) return;
    const start = from.current ?? Math.floor(target * 0.92);
    from.current = target;
    if (start === target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(target);
      return;
    }
    const t0 = performance.now();
    const ms = 1100;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setShown(Math.round(start + (target - start) * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/**
 * The home page's live counter: every tool run so far, from Umami's own count, refreshed
 * every minute while the tab is visible. Renders nothing until there is a real number, and
 * nothing at all if the count can't be read, so it never shows a made-up figure.
 */
export function ToolRunsCounter() {
  const got = useToolRuns();
  const runs = got?.n ?? null;
  const sample = got?.sample ?? false;
  const shown = useCountUp(runs);

  if (shown === null) return <div className="run-counter-slot" />;
  return (
    <div className="run-counter run-counter-slot" role="status" aria-live="off" aria-label={`${(runs ?? shown).toLocaleString()} tool runs so far`}>
      <span className="run-counter-live" aria-hidden="true">
        <span className="run-counter-dot" />
        {sample ? 'sample' : 'live'}
      </span>
      <span className="run-counter-num" aria-hidden="true">{shown.toLocaleString()}</span>
      <span className="run-counter-label" aria-hidden="true">tool runs so far</span>
    </div>
  );
}
