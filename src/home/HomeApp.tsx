import { useEffect, useState } from 'react';
import { ArrowRight, Lock, Scale, Search, UserX } from 'lucide-react';
import { pageById, REPO_URL } from '@/site';
import { BADGES } from './badges';
import { useTheme } from '@/lib/theme';
import { TooltipProvider } from '@/components/ui/tooltip';
import SiteHeader from '@/components/SiteHeader';
import { Footer } from '@/components/Landing';
import { McpCell } from '@/components/McpCell';
import { Sidebar, TOOL_ONLY_GROUPS, type ToolPageId } from '@/components/ToolShell';
import { BentoTool } from '@/components/ToolCards';
import { sectionPathFor } from '@/sections/landings';
import { openToolSearch, useModKey } from '@/lib/toolSearch';
import PixelField from './PixelField';
import { ToolRunsCounter } from './ToolRunsCounter';

/** The most-used tools, shown large near the top. */
export const POPULAR: ToolPageId[] = ['diff-checker', 'json-formatter', 'base64', 'qr-code', 'word-counter', 'password-generator'];

export const PROMISES = [
  { Icon: Lock, title: 'Nothing is uploaded', lead: 'Nothing gets', accent: 'uploaded.', body: 'Every tool runs in your browser. What you paste or open never leaves this tab.' },
  { Icon: UserX, title: 'No sign-up, no limits', lead: 'No sign-up.', accent: 'No limits.', body: 'No accounts, no daily caps, no "pro" plan. Use anything as often as you like.' },
  { Icon: Scale, title: 'Open source', lead: 'Open source,', accent: 'MIT.', body: 'Read the code, run it yourself, or help improve it.' },
];

type BentoCell = { id: ToolPageId; size: 'lg' | 'wide' | 'sm'; visual?: string };

/** The bento as the HTML ships it, so the prerendered page and its first paint stay the same. */
const BENTO: BentoCell[] = [
  { id: 'diff-checker', size: 'lg', visual: 'diff' },
  { id: 'json-formatter', size: 'wide', visual: 'braces' },
  { id: 'base64', size: 'sm' },
  { id: 'qr-code', size: 'sm' },
  { id: 'merge-pdf', size: 'wide', visual: 'pages' },
  { id: 'word-counter', size: 'sm' },
  { id: 'password-generator', size: 'sm' },
];

/** Tools that can fill each slot. A visit draws from these, so the grid changes every time. */
const BIG: { id: ToolPageId; visual: string }[] = [
  { id: 'diff-checker', visual: 'diff' },
  { id: 'json-formatter', visual: 'braces' },
  { id: 'merge-pdf', visual: 'pages' },
  { id: 'image-compressor', visual: 'pixels' },
];
const WIDE: { id: ToolPageId; visual: string }[] = [
  ...BIG,
  { id: 'compress-pdf', visual: 'shrink' },
  { id: 'split-pdf', visual: 'split' },
  { id: 'sql-formatter', visual: 'indent' },
  { id: 'color-converter', visual: 'swatch' },
  { id: 'audio-waveform', visual: 'waveform' },
  { id: 'html-beautifier', visual: 'markup' },
  { id: 'base64', visual: 'transform' },
  { id: 'word-counter', visual: 'lines' },
];
const SMALL: ToolPageId[] = [
  'base64',
  'qr-code',
  'word-counter',
  'password-generator',
  'jwt-decoder',
  'uuid-generator',
  'hash-generator',
  'regex-tester',
  'url-encoder',
  'case-converter',
  'contrast-checker',
  'image-resizer',
  'video-to-gif',
  'markdown-preview',
  'latex-editor',
];

function shuffled<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A fresh bento: one big card, two wide, four small, no tool twice. */
function drawBento(): BentoCell[] {
  const used = new Set<ToolPageId>();
  const big = shuffled(BIG)[0];
  used.add(big.id);
  const wide = shuffled(WIDE).filter((w) => !used.has(w.id)).slice(0, 2);
  wide.forEach((w) => used.add(w.id));
  const small = shuffled(SMALL).filter((id) => !used.has(id)).slice(0, 4);
  return [
    { id: big.id, size: 'lg', visual: big.visual },
    { id: wide[0].id, size: 'wide', visual: wide[0].visual },
    { id: small[0], size: 'sm' },
    { id: small[1], size: 'sm' },
    { id: wide[1].id, size: 'wide', visual: wide[1].visual },
    { id: small[2], size: 'sm' },
    { id: small[3], size: 'sm' },
  ];
}

/** A heading over each block: a small mono label, then the title. */
function BlockHeading({ id, kicker, title, children }: { id: string; kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="kicker">{kicker}</p>
        <h2 id={id} className="mt-2 text-[clamp(24px,2.6vw,32px)] font-bold tracking-[-0.035em]">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

/** The tic tac toe invitation, below the tools. */
function TicTacToeStrip() {
  return (
    <p className="mt-4 flex justify-center">
      <a
        href="/tic-tac-toe/"
        className="group inline-flex items-center gap-3 rounded-full border bg-card py-2 pr-4 pl-2 text-[14.5px] font-medium shadow-[var(--card-shadow)] transition-colors hover:border-[var(--sky)]"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[var(--sky-soft)] font-mono text-[13px] font-bold text-[var(--sky-ink)]" aria-hidden="true">
          ✕○
        </span>
        Take a break: play tic tac toe online
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
    </p>
  );
}

/** The three benefit cards, under the tool grid. */
function Promises() {
  return (
    <ul id="why" className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3" aria-label="Why toolspace">
      {PROMISES.map(({ Icon, title, lead, accent, body }) => (
        <li key={title} className="surface promise flex flex-col gap-3 p-5 sm:p-6">
          <Icon className="size-5 text-[var(--sky-ink)]" aria-hidden="true" />
          <span className="text-[clamp(21px,1.9vw,26px)] leading-[1.15] font-semibold tracking-[-0.035em]">
            {lead} <em className="promise-accent">{accent}</em>
          </span>
          <span className="text-[14.5px] leading-relaxed text-foreground/70">{body}</span>
        </li>
      ))}
    </ul>
  );
}

/** Every section and every tool as a plain directory: same links, a fraction of the weight. */
function Directory() {
  return (
    <div className="mt-5 columns-2 gap-x-8 md:columns-3 xl:columns-4">
      {TOOL_ONLY_GROUPS.map((g) => {
        const href = sectionPathFor(g.label);
        return (
        <div key={g.label} className="mb-4 break-inside-avoid">
          {/* The section's own page stays linked, so the directory keeps every link the cards had */}
          {href ? (
            <a href={href} className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase transition-colors hover:text-foreground">
              {g.label}
            </a>
          ) : (
            <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">{g.label}</p>
          )}
          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
            {g.ids.map((id) => (
              <li key={id}>
                <a href={pageById(id).path} className="text-[12.5px] leading-[1.6] text-foreground/70 transition-colors hover:text-foreground">
                  {pageById(id).name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        );
      })}
    </div>
  );
}

/** The home page: the sidebar, a pixel-field hero, the popular tools as a bento, then every section. */
export default function HomeApp() {
  const { resolved, setChoice: setTheme } = useTheme();
  const [showMoreBadges, setShowMoreBadges] = useState(false);
  const mod = useModKey();
  const [bento, setBento] = useState(BENTO);
  // Reshuffled after the first paint, so each visit shows a different mix
  useEffect(() => setBento(drawBento()), []);

  return (
    <TooltipProvider delayDuration={300}>
      <SiteHeader current="home" app resolvedTheme={resolved} onThemeChange={setTheme} />
      <div className="page-wide tool-shell">
        <Sidebar current="home" />
        <main id="top" className="min-w-0 pt-5 lg:pl-8" data-clarity-unmask="True">
          <section className="hero-card isolate" style={{ ['--hero-max' as string]: '62px' } as React.CSSProperties}>
            <PixelField theme={resolved} />
            <div className="relative flex flex-col items-center px-5 py-9 text-center sm:px-10 sm:py-11">
              <p className="inline-flex items-center gap-2.5 rounded-full border bg-background/80 px-4 py-2 text-[clamp(15px,1.3vw,18px)] font-semibold tracking-[-0.01em] text-foreground backdrop-blur-sm">
                <span className="inline-block size-2.5 bg-[var(--sky)]" aria-hidden="true" />
                No sign-up <span className="text-[var(--sky)]" aria-hidden="true">·</span> No ads
              </p>
              <h1
                className="mt-5 max-w-[17ch] text-balance text-[clamp(34px,5.2vw,var(--hero-max,70px))] leading-[1] font-semibold tracking-[-0.05em]"
              >
                Everyday dev tools, without the upload.
                <span className="mt-[0.22em] flex flex-wrap justify-center gap-x-[0.24em] gap-y-[0.1em] text-[0.6em] tracking-[-0.04em]">
                  <span className="inline-block rounded-[0.18em] bg-[var(--sky-soft)] px-[0.24em] pb-[0.06em] text-[var(--sky-ink)] shadow-[inset_0_0_0_1px_var(--sky-line)]">Free.</span>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-[0.18em] bg-background px-[0.24em] pb-[0.06em] shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:bg-[#ffdd00] hover:text-[#1c1c1a] hover:shadow-[inset_0_0_0_1px_#e6c700]"
                  >
                    Open source.
                  </a>
                </span>
              </h1>
              <p
                className="mt-4 max-w-[54ch] text-[clamp(15px,1.3vw,17.5px)] leading-relaxed text-muted-foreground"
              >
                Format JSON and code, diff files, and edit PDFs, images, audio and video, right on your own machine, with nothing to install.
              </p>
              <div className="mt-6 flex w-full max-w-[520px] flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={openToolSearch}
                  className="flex flex-1 items-center gap-3 rounded-full border bg-background/90 px-5 py-3 text-left text-[15px] text-muted-foreground shadow-[var(--card-shadow)] backdrop-blur-sm transition-colors hover:border-[var(--sky)]"
                >
                  <Search className="size-4" aria-hidden="true" />
                  <span className="flex-1">Find a tool…</span>
                  <kbd className="rounded-md border bg-[var(--bg-subtle)] px-1.5 font-mono text-[11px]">{mod} K</kbd>
                </button>
                <a
                  href="#tools"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-[15px] font-semibold text-background transition-opacity hover:opacity-85"
                >
                  Browse the tools <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>



          <section className="mt-16" aria-labelledby="popular-heading">
            <BlockHeading id="popular-heading" kicker="Start here" title="Popular tools" />
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bento.map((b) => (
                <BentoTool key={b.id} id={b.id} size="sm" />
              ))}
            </div>
          </section>

          <Promises />
          <div className="mt-6 flex flex-col items-center gap-3">
            <ToolRunsCounter />
            <TicTacToeStrip />
          </div>

          <section id="tools" className="mt-16 scroll-mt-20" aria-labelledby="tools-heading">
            <BlockHeading id="tools-heading" kicker="Browse" title="Every section">
              <button
                type="button"
                onClick={openToolSearch}
                className="inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <Search className="size-3.5" aria-hidden="true" />
                Search every tool
                <kbd className="rounded border bg-[var(--bg-subtle)] px-1 font-mono text-[10.5px]">{mod} K</kbd>
              </button>
            </BlockHeading>
            <Directory />
            <McpCell />
            <p className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
              <a href={pageById('changelog').path} className="rounded-full border px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground">
                What changed lately
              </a>
            </p>
          </section>

          {BADGES.length > 0 && (
            <section className="mt-20 flex flex-col items-center gap-3" aria-label="Featured on sites">
              <p className="kicker">Featured on</p>
              <ul className="mt-2 flex flex-wrap items-center justify-center gap-3" aria-label="Featured on">
                {BADGES.filter((b) => !b.more || showMoreBadges).map((b) => (
                  <li key={b.name}>
                    <a
                      href={b.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Featured on ${b.name}`}
                      className="flex h-[52px] w-[228px] items-center gap-3 rounded-xl border border-[#e2e2dd] bg-white px-3 text-left text-[#141413] shadow-sm transition-colors hover:border-[#b9b9b1]"
                    >
                      {/* Badges stay white in both themes, like the listing sites' own badges */}
                      <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg">
                        <img src={b.logo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-full object-contain" />
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span className="block font-mono text-[9.5px] tracking-[0.08em] text-[#5c5c56] uppercase">Featured on</span>
                        <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">{b.name}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {BADGES.some((b) => b.more) && !showMoreBadges && (
                <button
                  type="button"
                  onClick={() => setShowMoreBadges(true)}
                  className="rounded-lg border px-3 py-1.5 font-mono text-[11.5px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  More
                </button>
              )}
            </section>
          )}
        <Footer current="home" />
        </main>
      </div>
    </TooltipProvider>
  );
}
