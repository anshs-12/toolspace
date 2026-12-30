import React, { useEffect } from 'react';
import { startClarity } from '@/lib/clarity';
import {
  ArrowUp,
  Coffee,
  Check,
  Columns2,
  Eraser,
  FileDown,
  FolderOpen,
  GitMerge,
  Keyboard,
  Link2,
  Palette,
  Search,
  Sparkles,
  TextCursorInput,
  TextSelect,
  WrapText,
} from 'lucide-react';
import { AUTHOR_URL, COFFEE_URL, pageById, REPO_URL, SITE_IDENTITY, type PageId } from '@/site';
import { CoffeePrompt } from '@/components/CoffeePrompt';
import { LogoMark } from '@/components/Icons';
import { SECTION_LANDINGS, type SectionPageId } from '@/sections/landings';
import { openToolSearch, useModKey } from '@/lib/toolSearch';

const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => <kbd className="kbd-inline">{children}</kbd>;

// ─────────────────────────────────────────────────────────────
// Features
// ─────────────────────────────────────────────────────────────

const FEATURES: { Icon: typeof Check; title: string; body: React.ReactNode }[] = [
  {
    Icon: TextCursorInput,
    title: 'Real-time editor',
    body: 'Red and green highlights right inside the two text boxes, updating as you type.',
  },
  {
    Icon: Columns2,
    title: 'Split or unified',
    body: 'Side by side, or one column of − and + lines like a code review. Switch any time.',
  },
  {
    Icon: TextSelect,
    title: 'Word & character level',
    body: 'Inside a changed line, see exactly which words moved, or go down to single characters.',
  },
  {
    Icon: Eraser,
    title: 'Ignore what doesn’t matter',
    body: 'Skip whitespace, letter case, or anything a regex matches: timestamps, IDs, hashes.',
  },
  {
    Icon: Palette,
    title: 'Syntax colors',
    body: 'Keywords, strings, numbers and comments, picked up from the file name or the text itself.',
  },
  {
    Icon: GitMerge,
    title: 'Merge line by line',
    body: (
      <>
        Push a line across with the arrows between columns. <Key>⌘</Key> <Key>Z</Key> takes it back.
      </>
    ),
  },
  {
    Icon: WrapText,
    title: 'Hide unchanged, wrap lines',
    body: 'Fold long untouched stretches down to three lines of context, and wrap long lines.',
  },
  {
    Icon: FileDown,
    title: '.patch and PDF',
    body: (
      <>
        A real unified diff that <code>git apply</code> accepts, or a PDF through your browser's own Save as PDF.
      </>
    ),
  },
  {
    Icon: Sparkles,
    title: 'Summary',
    body: 'A plain-language rundown of what changed. In Chrome, it can also ask the AI model built into your browser, on your device.',
  },
  {
    Icon: Link2,
    title: 'Share without a server',
    body: (
      <>
        Links carry both texts, compressed, after the <code>#</code>. Browsers never send that part of a URL anywhere.
      </>
    ),
  },
  {
    Icon: FolderOpen,
    title: 'Open or drop files',
    body: 'Drop a file onto either side. It’s read on your machine, never uploaded.',
  },
  {
    Icon: Keyboard,
    title: 'Keyboard first',
    body: (
      <>
        <Key>Alt</Key> <Key>↑</Key> / <Key>↓</Key> jumps between changes, in either view.
      </>
    ),
  },
];

const SectionTitle: React.FC<{ eyebrow: string; title: React.ReactNode; children?: React.ReactNode }> = ({
  eyebrow,
  title,
  children,
}) => (
  <div className="mb-10 max-w-[640px]">
    <p className="font-mono text-[12.5px] text-muted-foreground">{eyebrow}</p>
    <h2 className="mt-2 text-[clamp(30px,4.4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em]">{title}</h2>
    {children && <div className="mt-4 text-[16px] text-muted-foreground">{children}</div>}
  </div>
);

export const Features: React.FC = () => (
  <section id="features" className="border-t py-20 sm:py-28">
    <div className="page">
      <SectionTitle eyebrow="features" title="Everything. Unlimited.">
        No trial counters, no "5 left this month". Every feature works as often as you like, because the work
        happens on your computer, not ours.
      </SectionTitle>

      {/* Featured: the algorithm */}
      <div className="grid overflow-hidden rounded-2xl border lg:grid-cols-[1.1fr_1fr]">
        <div className="p-7 sm:p-10">
          <p className="font-mono text-[12.5px] text-muted-foreground">the engine</p>
          <h3 className="mt-2 text-[clamp(24px,3vw,32px)] leading-tight font-semibold tracking-[-0.03em]">
            Myers O(ND). The same algorithm as git.
          </h3>
          <div className="mt-5 space-y-3 text-[15px] text-muted-foreground">
            <p>
              When you run <code>git diff</code>, git uses Eugene Myers' 1986 algorithm to find the{' '}
              <span className="font-medium text-foreground">shortest</span> way to turn one file into another: the
              fewest lines removed and added.
            </p>
            <p>
              toolspace runs that same algorithm, in the same memory-light form git uses, right here in a background
              thread so typing never stutters. Then it runs it again inside every changed line to pinpoint the exact
              words or characters.
            </p>
            <p>
              It's built for big files too: half a million lines compare in about a second, and only the lines on
              screen are ever drawn. For very large files it first lines up the lines that appear exactly once on each
              side, the same shortcut as git's patience mode.
            </p>
          </div>
        </div>
        <div className="flex items-center border-t bg-muted p-5 sm:p-8 lg:border-t-0 lg:border-l">
          <pre className="w-full overflow-x-auto font-mono text-[12.5px] leading-[1.8] text-foreground" aria-label="Example git-style diff">
            <span className="text-muted-foreground">$ git diff cart.js{'\n'}</span>
            <span className="text-muted-foreground">@@ -3,3 +3,4 @@{'\n'}</span>
            <span className="block rounded-sm bg-del-bg px-1 text-del">- const TAX_RATE = 0.08;</span>
            <span className="block rounded-sm bg-add-bg px-1 text-add">+ const TAX_RATE = 0.0825;</span>
            <span className="block rounded-sm bg-add-bg px-1 text-add">+ const FREE_SHIPPING = 50;</span>
            <span className="block px-1">{'  '}</span>
            <span className="block px-1">{'  '}export function calculateTotal(items) {'{'}</span>
            <span className="mt-3 block text-muted-foreground">toolspace shows the same 2 additions, 1 removal.</span>
          </pre>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ Icon, title, body }) => (
          <article key={title} className="flex flex-col rounded-2xl border p-6 transition-colors hover:bg-muted/60">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-xl border bg-muted">
                <Icon className="size-[18px]" strokeWidth={1.75} />
              </span>
              <span className="font-mono text-[11px] text-add">unlimited</span>
            </div>
            <h3 className="mt-5 text-[15.5px] font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="mt-1.5 text-[14.5px] text-muted-foreground">{body}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

// ─────────────────────────────────────────────────────────────
// The paywall comparison
// ─────────────────────────────────────────────────────────────

const PAYWALL: { feature: string; limit: string; note?: boolean }[] = [
  { feature: 'Unified view', limit: '5 / month' },
  { feature: 'Real-time editor', limit: '5 / month' },
  { feature: 'Character-level diff', limit: '10 / month' },
  { feature: 'Hide whitespace', limit: '5 / month' },
  { feature: 'Custom ignore rules', limit: '5 / month' },
  { feature: 'Syntax highlighting', limit: '5 / month' },
  { feature: 'Merge changes', limit: '10 / month' },
  { feature: 'Line wrap', limit: '5 / month' },
  { feature: 'Hide unchanged lines', limit: '5 / month' },
  { feature: 'PDF export', limit: '5 / month' },
  { feature: 'AI diff summary', limit: '5 / month', note: true },
];

export const Paywall: React.FC = () => (
  <section id="free" className="border-t py-20 sm:py-28">
    <div className="page">
      <SectionTitle eyebrow="why it's free" title="They paywall it. We don't.">
        Other diff checkers meter their best features on the free plan. toolspace has no plans at all, because there's
        nothing for us to pay for: your browser does all the work, so every use costs us exactly nothing.
      </SectionTitle>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[520px] border-collapse text-left text-[14.5px]">
          <thead>
            <tr className="border-b font-mono text-[12px] text-muted-foreground">
              <th className="px-5 py-3.5 font-normal sm:px-7">feature</th>
              <th className="px-4 py-3.5 font-normal">others, free plan</th>
              <th className="bg-muted px-5 py-3.5 font-normal text-foreground sm:px-7">toolspace</th>
            </tr>
          </thead>
          <tbody>
            {PAYWALL.map(({ feature, limit, note }) => (
              <tr key={feature} className="border-b last:border-b-0">
                <td className="px-5 py-3 sm:px-7">{feature}</td>
                <td className="px-4 py-3 font-mono text-[13px] text-muted-foreground">{limit}</td>
                <td className="bg-muted px-5 py-3 sm:px-7">
                  <span className="inline-flex items-center gap-1.5 font-medium text-add">
                    <Check className="size-4" /> Unlimited{note && '*'}
                  </span>
                </td>
              </tr>
            ))}
            <tr className="border-t">
              <td className="px-5 py-4 font-medium sm:px-7">To unlock everything</td>
              <td className="px-4 py-4 font-mono text-[13px] text-muted-foreground">$15 / month</td>
              <td className="bg-muted px-5 py-4 text-[20px] font-semibold tracking-[-0.02em] sm:px-7">$0, forever</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-[80ch] text-[13px] text-muted-foreground">
        "Others" means the free plan of a popular online diff checker, as listed in October 2026. *toolspace's
        plain-language summary works everywhere; the extra AI explanation uses the model built into Chrome and runs on
        your device.
      </p>
    </div>
  </section>
);

// ─────────────────────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────────────────────

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const Footer: React.FC<{ current: PageId }> = ({ current }) => {
  const mod = useModKey();
  // Clarity records the landing page only. On a tool page it downloaded two third-party
  // scripts after load and did its work on the main thread while the visitor was trying to
  // use the tool; tool pages report through Umami, which is first-party and small.
  useEffect(() => {
    if (current === 'home') startClarity();
  }, [current]);
  const cols: { title: string; links: { label: string; href: string; id?: PageId; out?: boolean }[] }[] = [
    {
      title: 'Sections',
      links: (Object.keys(SECTION_LANDINGS) as SectionPageId[]).map((id) => ({ label: SECTION_LANDINGS[id].label, href: pageById(id).path, id })),
    },
    {
      title: 'toolspace',
      links: [
        { label: 'All tools', href: '/', id: 'home' },
        { label: 'About', href: pageById('about').path, id: 'about' },
        { label: 'What changed', href: pageById('changelog').path, id: 'changelog' },
        { label: 'Contact', href: pageById('contact').path, id: 'contact' },
        { label: 'Play tic tac toe', href: pageById('tic-tac-toe').path, id: 'tic-tac-toe' },
        { label: 'Pricing', href: pageById('pricing').path, id: 'pricing' },
        { label: 'Privacy policy', href: pageById('privacy').path, id: 'privacy' },
        { label: 'Terms of use', href: pageById('terms').path, id: 'terms' },
        { label: 'Refund policy', href: pageById('refund').path, id: 'refund' },
      ],
    },
    {
      title: 'Build with it',
      links: [
        { label: 'MCP server', href: pageById('mcp').path, id: 'mcp' },
        { label: 'GitHub', href: REPO_URL, out: true },
        { label: 'Report a bug or request a feature', href: `${REPO_URL}/issues`, out: true },
      ],
    },
  ];
  return (
    <footer className="mt-20 pb-8" data-clarity-unmask="True">
      <div className="pixel-rule" aria-hidden="true" />
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_2fr]">
        <div className="max-w-[340px]">
          <a href="/" className="inline-flex items-center gap-2 text-[18px] font-bold tracking-[-0.03em]">
            <LogoMark size={26} />
            toolspace
          </a>
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
            {SITE_IDENTITY}
          </p>
          <button
            type="button"
            onClick={openToolSearch}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border bg-background px-4 text-[13.5px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Search className="size-4" aria-hidden="true" />
            Find a tool
            <kbd className="ml-1 rounded-md border bg-[var(--bg-subtle)] px-1.5 font-mono text-[11px]">{mod} K</kbd>
          </button>
          <a href={COFFEE_URL} {...external} className="coffee-button mt-3 w-fit px-5">
            <Coffee className="size-4" aria-hidden="true" />
            Buy me a coffee
          </a>
        </div>
        <nav className="grid grid-cols-2 gap-8 text-[14px] sm:grid-cols-3" aria-label="Footer">
          {cols.map((c) => (
            <div key={c.title} className={c.title === 'Sections' ? 'col-span-2 sm:col-span-1' : undefined}>
              <p className="kicker">{c.title}</p>
              <ul className={c.title === 'Sections' ? 'mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-1' : 'mt-4 flex flex-col gap-2'}>
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.out ? external : {})}
                      aria-current={l.id && l.id === current ? 'page' : undefined}
                      className="tool-link text-foreground/75 hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 text-[12.5px] text-muted-foreground sm:flex-row sm:items-center">
        <span className="font-mono">
          MIT licensed · made by{' '}
          <a href={AUTHOR_URL} {...external} className="underline decoration-[var(--line-strong)] underline-offset-2 hover:text-foreground">
            Anshs-12
          </a>
        </span>
        <span className="flex items-center gap-4">
          <a href="https://twelve.tools" {...external} aria-label="Featured on Twelve Tools">
            <img src="/twelve-tools-badge.svg" alt="Featured on Twelve Tools" width={148} height={40} loading="lazy" />
          </a>
          <a href="#top" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap hover:text-foreground">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </span>
      </div>
      <CoffeePrompt />
    </footer>
  );
};
