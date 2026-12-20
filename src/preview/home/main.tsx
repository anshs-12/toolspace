import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@/index.css';
import HomeApp, { type HomePreview } from '@/home/HomeApp';

/**
 * Preview routes for the three home-page fixes under review (/preview/home-1a and
 * friends). Each shows the live home with exactly one change applied, so the choice
 * can be judged on its own. Not part of the site: noindex, in no sitemap, linked
 * from nothing, and the live home is untouched.
 */
const VARIANTS: Record<string, HomePreview> = {
  '1a': { benefits: 'inline', compactHero: true },
  '1b': { benefits: 'below', compactHero: true },
  '2': { directory: true },
  '3a': { bento: 'illustrated' },
  '3b': { bento: 'compact' },
};

const root = document.getElementById('root')!;
const variant = VARIANTS[root.dataset.variant ?? '1a'] ?? VARIANTS['1a'];

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <HomeApp preview={variant} />
  </React.StrictMode>,
);
