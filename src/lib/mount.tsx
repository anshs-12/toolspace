import React from 'react';
import ReactDOM from 'react-dom/client';

/**
 * Starts the app on a prerendered page. The page's text is already in the HTML, so
 * the browser gets to show it first and React takes over straight after. A tab that
 * opens in the background never paints, so there it starts at once.
 */
export function mount(root: HTMLElement, app: React.ReactElement): void {
  const start = () => ReactDOM.createRoot(root).render(<React.StrictMode>{app}</React.StrictMode>);
  if (document.hidden) return start();
  requestAnimationFrame(() => window.setTimeout(start));
}
