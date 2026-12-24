/**
 * Renders a 1200x630 link-preview card for every page into public/og/<id>.png.
 *
 * Run it by hand after adding a page or changing a title:
 *   npx vite-node scripts/og.ts                 every page
 *   npx vite-node scripts/og.ts merge-pdf mcp   only these
 * The PNGs are committed, so the build never needs a browser or an image
 * library: the site just serves the files. Dev-only; not part of `npm run build`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { PAGES } from '../src/site';
import { TOOL_GROUPS } from '../src/components/ToolShell';

const OUT = 'public/og';
const WIDTH = 1200;
const HEIGHT = 630;

/** The accent each group's card carries, matching GROUP_COLORS in the sidebar. */
const ACCENT: Record<string, string> = {
  Compare: '#e11d48',
  JSON: '#d97706',
  Encode: '#0284c7',
  Text: '#7c3aed',
  Generate: '#059669',
  Design: '#db2777',
  Image: '#c026d3',
  Video: '#9333ea',
  Audio: '#65a30d',
  PDF: '#dc2626',
  Web: '#0d9488',
  Business: '#ea580c',
  Code: '#4f46e5',
  Formatters: '#0891b2',
  Guides: '#475569',
  // Pages outside the tool groups
  game: '#f59e0b',
  about: '#475569',
  contact: '#475569',
  api: '#0ea5e9',
  'free developer tools': '#0b0b0c',
};

/** Pages that sit outside TOOL_GROUPS get their own kicker. */
const SPECIAL_KICKER: Record<string, string> = {
  home: 'free developer tools',
  'tic-tac-toe': 'game',
  about: 'about',
  contact: 'contact',
  mcp: 'api',
};

const GROUP_OF: Record<string, string> = {};
for (const group of TOOL_GROUPS) for (const id of group.ids) GROUP_OF[id] = group.label;

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Wraps a title so a card never has one long unreadable line. */
function wrap(text: string, perLine: number): string {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > perLine && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + ' ' + word).trim();
    }
  }
  if (line) lines.push(line);
  return lines.map((l) => escapeHtml(l)).join('<br />');
}

function cardHtml(title: string, kicker: string, description: string, accent: string, path: string): string {
  // Drop the site suffix and the trailing "free", which reads as an ad in a card
  const short = title.replace(/ \| toolspace$/, '').replace(/, free$/, '');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      @font-face { font-family: 'Geist'; src: local('Inter'), local('Helvetica Neue'), local('Arial'); }
      * { box-sizing: border-box; margin: 0; }
      body {
        width: ${WIDTH}px; height: ${HEIGHT}px; display: flex; flex-direction: column; justify-content: space-between;
        padding: 64px 72px; background: #ffffff; color: #0b0b0c;
        font-family: 'Geist', 'Inter', 'Helvetica Neue', Arial, sans-serif;
        border-top: 10px solid ${accent};
      }
      .kicker { display: flex; align-items: center; gap: 12px; font-size: 24px; letter-spacing: 0.14em; text-transform: uppercase; color: ${accent}; font-weight: 600; }
      .kicker .dot { width: 14px; height: 14px; border-radius: 999px; background: ${accent}; }
      h1 { font-size: 66px; line-height: 1.08; letter-spacing: -0.03em; font-weight: 650; max-width: 1000px; }
      p { font-size: 27px; line-height: 1.35; color: #52525b; max-width: 940px; }
      .foot { display: flex; align-items: center; justify-content: space-between; font-size: 23px; color: #71717a; }
      .brand { display: flex; align-items: center; gap: 14px; font-weight: 600; color: #0b0b0c; font-size: 27px; }
      .mark { width: 42px; height: 42px; border-radius: 11px; background: #0b0b0c; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 700; }
      .path { font-family: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace; color: #a1a1aa; }
    </style>
  </head>
  <body>
    <div class="kicker"><span class="dot"></span>${escapeHtml(kicker)}</div>
    <div>
      <h1>${wrap(short, 26)}</h1>
      <p style="margin-top: 26px">${wrap(description, 62)}</p>
    </div>
    <div class="foot">
      <div class="brand"><span class="mark">t</span>toolspace</div>
      <div class="path">${escapeHtml(path)}</div>
    </div>
  </body>
</html>`;
}

const only = process.argv.slice(2).filter((a) => !a.endsWith('og.ts'));
// The installed Chrome, as in playwright.config.ts, so no browser download is needed
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
mkdirSync(OUT, { recursive: true });

let count = 0;
for (const entry of PAGES) {
  if (only.length && !only.includes(entry.id)) continue;
  const title = entry.title;
  const kicker = SPECIAL_KICKER[entry.id] ?? GROUP_OF[entry.id] ?? (entry.id.startsWith('guide-') ? 'guide' : 'tool');
  const accent = ACCENT[kicker] ?? ACCENT.Guides!;
  await page.setContent(cardHtml(title, kicker, entry.description, accent!, entry.path), { waitUntil: 'load' });
  const png = await page.screenshot({ type: 'png' });
  writeFileSync(`${OUT}/${entry.id}.png`, png);
  count++;
}
await browser.close();
console.log(`wrote ${count} cards to ${OUT}`);
