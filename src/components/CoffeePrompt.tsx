import { useEffect, useRef, useState } from 'react';
import { Coffee, X } from 'lucide-react';
import { COFFEE_URL } from '@/site';
import { COFFEE_DELAY_MS, coffeeAllowed, coffeeSnoozeState } from '@/lib/coffeePrompt';

const KEY = 'toolspace-coffee';
const VISITS_KEY = 'toolspace-visits';
const SESSION_KEY = 'toolspace-visit-counted';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: it simply shows again next visit */
  }
}

/**
 * Count this browser session as one visit (page loads within it are not new
 * visits) and return the running total. Falls back to 1 when storage is blocked.
 */
function countVisit(): number {
  try {
    const visits = Number(localStorage.getItem(VISITS_KEY)) || 0;
    if (sessionStorage.getItem(SESSION_KEY)) return Math.max(visits, 1);
    sessionStorage.setItem(SESSION_KEY, '1');
    const next = visits + 1;
    localStorage.setItem(VISITS_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

/**
 * A small card in the corner asking for a coffee. It appears only after 15
 * seconds on the page, and "Later" puts it away for the next 5 visits.
 * The answer is remembered in this browser only.
 */
export function CoffeePrompt() {
  const [show, setShow] = useState(false);
  const visit = useRef(1);

  useEffect(() => {
    // Automated browsers (tests, crawlers) never get it
    if (typeof navigator !== 'undefined' && navigator.webdriver) return;
    visit.current = countVisit();
    if (!coffeeAllowed(read(KEY), visit.current, Date.now())) return;
    const timer = window.setTimeout(() => setShow(true), COFFEE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!show) return null;

  const close = (value: string) => {
    write(KEY, value);
    setShow(false);
  };
  const later = () => close(coffeeSnoozeState(visit.current));

  return (
    <div role="dialog" aria-labelledby="coffee-title" aria-describedby="coffee-body" className="coffee-prompt" data-clarity-unmask="True">
      <button type="button" onClick={later} aria-label="Close" className="coffee-prompt-x">
        <X className="size-4" aria-hidden="true" />
      </button>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#ffdd00] text-[#1c1c1a]">
          <Coffee className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 pr-5">
          <p id="coffee-title" className="text-[15px] font-semibold tracking-[-0.01em]">
            Finding toolspace useful?
          </p>
          <p id="coffee-body" className="mt-1 text-[13.5px] leading-snug text-muted-foreground">
            It's free, with no ads or accounts. A coffee helps keep it that way.
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer" onClick={() => close('gave')} className="coffee-button flex-1 px-3">
          <Coffee className="size-4" aria-hidden="true" />
          Buy me a coffee
        </a>
        <button type="button" onClick={later} className="coffee-prompt-btn">
          Later
        </button>
      </div>
    </div>
  );
}
