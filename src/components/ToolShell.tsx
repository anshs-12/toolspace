import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Asterisk,
  Binary,
  Blend,
  CaseSensitive,
  Code,
  FileText,
  SquareFunction,
  Globe,
  Heading,
  Image as ImageIcon,
  Sparkles,
  Type,
  Info,
  Mail,
  Palette,
  Pilcrow,
  QrCode,
  ScanText,
  GitCompare,
  FileMinus2,
  FileCode2,
  SquarePen,
  BookOpen,
  Clock,
  AlignLeft,
  AudioLines,
  Braces,
  Briefcase,
  ChevronDown,
  Clapperboard,
  Code2,
  Columns2,
  KeyRound,
  Languages,
  Link,
  Regex,
  FileCode,
  GitCompareArrows,
  LayoutGrid,
  FileMinus,
  ImageDown,
  Weight,
  ListOrdered,
  RotateCw,
  Gamepad2,
  Lightbulb,
  ListTree,
  Sheet,
  ShieldCheck,
  ReceiptText,
  IdCard,
  ContactRound,
  WandSparkles,
  Ampersand,
  AppWindow,
  Atom,
  Bot,
  BookText,
  ScanSearch,
  Calculator,
  CalendarClock,
  Coffee,
  Contrast,
  Database,
  FileCheck,
  FileJson,
  FileType,
  Fingerprint,
  Hash,
  History,
  Link2,
  ListChecks,
  ListFilter,
  LockKeyhole,
  Network,
  Paintbrush,
  Ratio,
  Scaling,
  Shrink,
  SwatchBook,
  Tags,
  Terminal,
  AtSign,
  MonitorSmartphone,
  Route,
  Ruler,
  FileDown,
  FileDigit,
  Frame,
  FileCog,
  FileType2,
  Minimize2,
  PenLine,
  PanelTop,
  Layers,
  Images,
  PackageOpen,
  TextCursorInput,
  FileStack,
  ImagePlus,
  AudioWaveform,
  Volume2,
  Gauge,
  FileAudio,
  TrendingUp,
  Stamp,
  Crop,
  EyeOff,
  FileSearch,
  GitMerge,
  Repeat,
  Scissors,
  Sticker,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PixelGlyph } from '@/components/PixelGlyph';
import { sectionPathFor } from '@/sections/landings';
import { pageById, REPO_URL, type PageId } from '@/site';
import { groupOf, TOOL_GROUPS, TOOL_ONLY_GROUPS, type ToolPageId } from '@/toolGroups';

export { groupOf, TOOL_GROUPS, TOOL_ONLY_GROUPS, type ToolPageId };

export const TOOL_ICONS: Record<ToolPageId, typeof Columns2> = {
  'tic-tac-toe': LayoutGrid,
  mcp: Terminal,
  'diff-checker': GitCompareArrows,
  'json-diff': Columns2,
  'json-formatter': WandSparkles,
  'json-validator': ShieldCheck,
  'i18n-json-checker': Languages,
  'json-to-csv': Sheet,
  'csv-to-json': Sheet,
  'json-to-yaml': FileCode,
  'json-viewer': ListTree,
  base64: Binary,
  'unix-timestamp': Clock,
  'jwt-decoder': KeyRound,
  'regex-tester': Regex,
  'url-encoder': Link,
  'guide-compare-json': BookOpen,
  'guide-json-to-csv': BookOpen,
  'guide-compare-files': BookOpen,
  'guide-json-errors': BookOpen,
  'guide-pdf-tools': BookOpen,
  'guide-safe-paste': BookOpen,
  'guide-redact-pdf': BookOpen,
  'guide-json-errors-list': BookOpen,
  'guide-upload-limits': BookOpen,
  'guide-diffchecker': BookOpen,
  'guide-it-tools': BookOpen,
  'guide-vs-diffchecker': BookOpen,
  'guide-ilovepdf': BookOpen,
  changelog: History,
  'case-converter': CaseSensitive,
  'title-case': Heading,
  'word-counter': ScanText,
  'password-generator': Asterisk,
  'lorem-ipsum': Pilcrow,
  'qr-code': QrCode,
  'color-converter': Palette,
  'css-gradient': Blend,
  'code-beautifier': Code,
  'markdown-preview': FileText,
  'latex-editor': SquareFunction,
  'uuid-generator': Fingerprint,
  'hash-generator': Hash,
  'cron-generator': CalendarClock,
  'slug-generator': Link2,
  'number-base-converter': Calculator,
  'html-entities': Ampersand,
  'color-palette': SwatchBook,
  'contrast-checker': Contrast,
  'aspect-ratio': Ratio,
  'image-compressor': ImageDown,
  'image-to-size': Weight,
  'image-resizer': Scaling,
  'favicon-generator': AppWindow,
  'svg-optimizer': Shrink,
  'json-to-typescript': Braces,
  'yaml-validator': FileCheck,
  'line-cleaner': ListFilter,
  'list-to-sql': ListChecks,
  'mock-json': FileJson,
  'meta-tag-generator': Tags,
  'robots-txt': Bot,
  'llms-txt': BookText,
  'sitemap-xml': ListTree,
  'serp-preview': ScanSearch,
  'json-ld': Braces,
  'utm-builder': Link2,
  'startup-metrics': Calculator,
  'exif-remover': Fingerprint,
  'ab-test': Calculator,
  'spf-dmarc': ShieldCheck,
  'csp-builder': LockKeyhole,
  'http-status': Globe,
  'subnet-calculator': Network,
  'chmod-calculator': LockKeyhole,
  'java-beautifier': Coffee,
  'javascript-beautifier': Code2,
  'css-beautifier': Paintbrush,
  'html-beautifier': FileType,
  'python-formatter': Terminal,
  'sql-formatter': Database,
  'xml-formatter': Atom,
  'px-to-rem': Ruler,
  'email-extractor': AtSign,
  'user-agent-parser': MonitorSmartphone,
  'jsonpath-tester': Route,
  'image-to-pdf': FileDown,
  'pdf-page-counter': FileSearch,
  'merge-pdf': GitMerge,
  'split-pdf': Scissors,
  'organize-pdf': ListOrdered,
  'rotate-pdf': RotateCw,
  'delete-pdf-pages': FileMinus,
  'pdf-to-image': ImageDown,
  'add-page-numbers': FileDigit,
  'watermark-pdf': Stamp,
  'redact-pdf': EyeOff,
  'crop-pdf': Crop,
  'resize-pdf': Frame,
  'pdf-metadata': FileCog,
  'pdf-to-text': FileType2,
  'compress-pdf': Minimize2,
  'grayscale-pdf': Contrast,
  'sign-pdf': PenLine,
  'header-footer-pdf': PanelTop,
  'flatten-pdf': Layers,
  'n-up-pdf': PackageOpen,
  'extract-images-pdf': Images,
  'fill-pdf-form': TextCursorInput,
  'extract-pages': FileStack,
  'image-watermark': ImagePlus,
  'annotate-pdf': Type,
  'ocr-pdf': ScanText,
  'compare-pdf': GitCompare,
  'remove-blank-pages': FileMinus2,
  'autocrop-pdf': Crop,
  'pdf-to-markdown': FileCode2,
  'add-form-field': SquarePen,
  'split-pdf-bookmarks': BookOpen,
  'resize-pdf-to-size': Scaling,
  'compress-pdf-to-100kb': Scaling,
  'compress-pdf-to-200kb': Scaling,
  'compress-image-to-20kb': Weight,
  'compress-image-to-50kb': Weight,
  'exam-photo-resizer': ImageIcon,
  'signature-resizer': PenLine,
  'toml-converter': FileCode,
  'bcrypt-generator': KeyRound,
  'gst-invoice-generator': ReceiptText,
  'video-to-audio': FileAudio,
  'mask-aadhaar': EyeOff,
  'passport-photo': ContactRound,
  'id-card-front-back': IdCard,
  'guide-sejda': BookOpen,
  'guide-pdf24': BookOpen,
  pricing: Coffee,
  refund: FileText,
  'rotate-pages': RotateCw,
  'trim-audio': AudioLines,
  'audio-waveform': AudioWaveform,
  'fade-audio': TrendingUp,
  'video-to-sticker': Sticker,
  'video-to-frames': Images,
  'trim-video': Scissors,
  'compress-video': Minimize2,
  'video-to-gif': Repeat,
  'normalise-audio': Volume2,
  'audio-speed': Gauge,
  'audio-to-wav': FileAudio,
  'about': Info,
  privacy: ShieldCheck,
  terms: FileText,
  contact: Mail,
};

/**
 * A color per category, for icons (sidebar, cards, palette). Full class names
 * so Tailwind keeps them; dark mode gets lighter text on a translucent tile.
 */
export const GROUP_COLORS: Record<string, { text: string; tile: string }> = {
  Compare: { text: 'text-rose-600 dark:text-rose-300/70', tile: 'bg-rose-50 dark:bg-rose-400/[0.07]' },
  JSON: { text: 'text-amber-600 dark:text-amber-300/70', tile: 'bg-amber-50 dark:bg-amber-400/[0.07]' },
  Encode: { text: 'text-sky-600 dark:text-sky-300/70', tile: 'bg-sky-50 dark:bg-sky-400/[0.07]' },
  Text: { text: 'text-violet-600 dark:text-violet-300/70', tile: 'bg-violet-50 dark:bg-violet-400/[0.07]' },
  Generate: { text: 'text-emerald-600 dark:text-emerald-300/70', tile: 'bg-emerald-50 dark:bg-emerald-400/[0.07]' },
  Design: { text: 'text-pink-600 dark:text-pink-300/70', tile: 'bg-pink-50 dark:bg-pink-400/[0.07]' },
  Code: { text: 'text-indigo-600 dark:text-indigo-300/70', tile: 'bg-indigo-50 dark:bg-indigo-400/[0.07]' },
  Image: { text: 'text-fuchsia-600 dark:text-fuchsia-300/70', tile: 'bg-fuchsia-50 dark:bg-fuchsia-400/[0.07]' },
  Audio: { text: 'text-lime-600 dark:text-lime-300/70', tile: 'bg-lime-50 dark:bg-lime-400/[0.07]' },
  Video: { text: 'text-purple-600 dark:text-purple-300/70', tile: 'bg-purple-50 dark:bg-purple-400/[0.07]' },
  PDF: { text: 'text-red-600 dark:text-red-300/70', tile: 'bg-red-50 dark:bg-red-400/[0.07]' },
  Web: { text: 'text-teal-600 dark:text-teal-300/70', tile: 'bg-teal-50 dark:bg-teal-400/[0.07]' },
  Business: { text: 'text-orange-600 dark:text-orange-300/70', tile: 'bg-orange-50 dark:bg-orange-400/[0.07]' },
  Formatters: { text: 'text-cyan-600 dark:text-cyan-300/70', tile: 'bg-cyan-50 dark:bg-cyan-400/[0.07]' },
  Guides: { text: 'text-slate-600 dark:text-slate-300', tile: 'bg-slate-50 dark:bg-slate-400/[0.07]' },
};

/** A small icon per sidebar section. Motion lives in the CSS, not here. */
export const GROUP_ICONS: Record<string, typeof Columns2> = {
  Compare: GitCompareArrows,
  JSON: Braces,
  Encode: Binary,
  Text: Type,
  Generate: Sparkles,
  Design: Palette,
  Image: ImageIcon,
  Video: Clapperboard,
  Audio: AudioLines,
  PDF: FileText,
  Web: Globe,
  Business: Briefcase,
  Code: Code2,
  Formatters: AlignLeft,
  Guides: BookOpen,
};

const SideLink: React.FC<{
  href: string;
  active?: boolean;
  external?: boolean;
  Icon: typeof Columns2;
  iconClass?: string;
  children: React.ReactNode;
}> = ({ href, active, external, Icon, iconClass, children }) => (
  <a
    href={href}
    aria-current={active ? 'page' : undefined}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className={cn(
      'side-link flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-[14.5px] transition-colors',
      // The current page is a sky pill (styles in index.css); the rest are ink that darkens on hover
      active ? 'font-semibold' : 'text-foreground/75 hover:bg-background hover:text-foreground',
    )}
  >
    <Icon className={cn('size-4 shrink-0', iconClass)} aria-hidden="true" />
    <span className="side-label min-w-0">{children}</span>
  </a>
);

const SCROLL_KEY = 'toolspace-sidebar-scroll';
// Layout effects don't run when prerendering; plain effects stand in there
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Every page is a separate load, so the sidebar would start at the top each
 * time. Keep its scroll position across pages, and make sure the current
 * tool is in view.
 */
function useSidebarScroll(ref: React.RefObject<HTMLElement | null>, revealActive: boolean, ready: boolean) {
  useIsoLayoutEffect(() => {
    const el = ref.current;
    // Wait for the saved section to be open: restored any earlier, the list is all
    // closed and too short, so the position is cut down and then saved that way
    if (!el || !ready) return;
    try {
      const saved = Number(sessionStorage.getItem(SCROLL_KEY));
      // The home page always starts at the top
      if (saved && revealActive) el.scrollTop = saved;
    } catch {
      // Storage unavailable: start at the top
    }
    // Only a tool in the open section can be shown; a closed one has no height
    const active = revealActive ? el.querySelector<HTMLElement>('.sidebar-group-panel[data-open="true"] [aria-current="page"]') : null;
    if (active) {
      const top = active.getBoundingClientRect().top - el.getBoundingClientRect().top;
      if (top < 0 || top + active.offsetHeight > el.clientHeight) el.scrollTop += top - el.clientHeight / 3;
    }
    const save = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, String(Math.round(el.scrollTop)));
      } catch {
        // Ignore
      }
    };
    el.addEventListener('scroll', save, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      el.removeEventListener('scroll', save);
      window.removeEventListener('pagehide', save);
    };
  }, [ref, revealActive, ready]);
}

const OPEN_GROUPS_KEY = 'toolspace-sidebar-open';

/**
 * Which section is expanded. None of them start open, so the sidebar is a list of
 * section names until the visitor opens one: nothing is opened for them by the
 * page they landed on; the one the visitor opened
 * stays open as they move between pages, because the choice is kept for the
 * session. Only one section opens at a time: a section holds up to 34 tools, and
 * two open at once buries the second one far below the fold. The first render is
 * always all closed, so the prerendered HTML and the browser agree, and the saved
 * choice is applied once the page is live.
 */
export function useOpenGroups() {
  const [open, setOpen] = useState<string | null>(null);
  // Whether the saved choice has been applied, so the sidebar can restore its scroll after it
  const [restored, setRestored] = useState(false);

  // Before paint, so the page never shows the section closed and then opening
  useIsoLayoutEffect(() => {
    try {
      const saved = sessionStorage.getItem(OPEN_GROUPS_KEY);
      if (saved && TOOL_GROUPS.some((g) => g.label === saved)) setOpen(saved);
    } catch {
      // Storage unavailable: the default stands
    }
    setRestored(true);
  }, []);

  const toggle = useCallback((label: string) => {
    setOpen((previous) => {
      const next = previous === label ? null : label;
      try {
        sessionStorage.setItem(OPEN_GROUPS_KEY, next ?? '');
      } catch {
        // Storage unavailable: the choice lasts for this page only
      }
      return next;
    });
  }, []);

  return [open, toggle, restored] as const;
}

/** Left navigation listing every tool (desktop; on small screens the header menu has them). */
export function Sidebar({
  current,
  topOnly,
}: {
  current: PageId;
  /** Show only the first few tools of each section, for a page that lists them all anyway. */
  topOnly?: number;
}) {
  const navRef = useRef<HTMLDivElement>(null);
  const [open, toggle, restored] = useOpenGroups();
  // Motion only once the visitor opens or closes a section, never for the one restored on load
  const [animate, setAnimate] = useState(false);
  // The list is the scroller now, so it is what gets restored and saved
  useSidebarScroll(navRef, current !== 'home', restored);

  /**
   * Open a section at the top of the list. The panel sits below the section's own
   * header, so if the header is low on screen the tools open off the bottom edge
   * and the click looks like it did nothing. Scrolling first means the header is
   * near the top and the tools fill the panel.
   */
  const onSectionClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, label: string) => {
      const opening = open !== label;
      setAnimate(true);
      toggle(label);
      if (!opening) return;
      const scroller = navRef.current;
      if (!scroller) return;
      const button = event.currentTarget;
      // The section open now closes as this one opens. Above it, everything under it,
      // this header included, moves up by its height, so measure where the header lands.
      const closing = scroller.querySelector<HTMLElement>('.sidebar-group-panel[data-open="true"]');
      const shift = closing && closing.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING ? closing.offsetHeight : 0;
      const box = scroller.getBoundingClientRect();
      const top = button.getBoundingClientRect().top - box.top - shift;
      if (top >= 0 && box.height - top >= Math.min(360, box.height * 0.6)) return;
      scroller.scrollTo({ top: scroller.scrollTop + top - 8, behavior: 'smooth' });
    },
    [open, toggle],
  );

  return (
    <aside
      id="tool-sidebar"
      className="tool-sidebar"
      aria-label="Tools"
      data-clarity-unmask="True"
      data-animate={animate || undefined}
    >
      <nav className="flex min-h-0 flex-1 flex-col" aria-label="Tools">
        <div className="sidebar-head mb-2">
          <SideLink href="/" active={current === 'home'} Icon={LayoutGrid}>
            All tools
          </SideLink>
        </div>
        <div ref={navRef} className="sidebar-list flex min-h-0 flex-1 flex-col gap-1">
        {TOOL_GROUPS.map((group) => {
          const expanded = open === group.label;
          const here = (group.ids as string[]).includes(current);
          const panelId = `sidebar-group-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          return (
            <div key={group.label} className="sidebar-group" data-open={expanded}>
                <button
                  type="button"
                  onClick={(event) => onSectionClick(event, group.label)}
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  className={cn(
                    'sidebar-section group flex w-full items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-[14.5px] font-semibold tracking-[-0.01em] transition-colors',
                    // An open section keeps its own tint; only a closed one lights up under the pointer
                    expanded ? 'text-foreground' : 'text-foreground/80 hover:bg-muted/70 hover:text-foreground',
                  )}
                >
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-md', GROUP_COLORS[group.label]?.tile)}>
                    <PixelGlyph name={group.label} className={cn('size-3.5', GROUP_COLORS[group.label]?.text)} />
                  </span>
                  <span className="side-label flex-1 text-left">{group.label}</span>
                  {!expanded && here && (
                    <span className="side-label size-1.5 shrink-0 bg-[var(--sky)]" title="This page is in this section" aria-hidden="true" />
                  )}
                  <ChevronDown
                    className={cn('side-label size-4 shrink-0 text-muted-foreground transition-transform duration-[180ms]', expanded && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>
              <div id={panelId} inert={!expanded} data-open={expanded} className="sidebar-group-panel mt-0.5">
                {/* The open section reads as a tree: a dotted guide under the section icon, a stub to each tool */}
                <div className="sidebar-tree flex flex-col gap-px">
                {(topOnly ? group.ids.slice(0, topOnly) : group.ids).map((id) => (
                  <SideLink key={id} href={pageById(id).path} active={id === current} Icon={TOOL_ICONS[id]} iconClass={GROUP_COLORS[group.label]?.text}>
                    {pageById(id).name}
                  </SideLink>
                ))}
                </div>
              </div>
            </div>
          );
        })}
        </div>
        <div className="mt-2 flex flex-col gap-0.5 border-t pt-2">
            <SideLink href={pageById('tic-tac-toe').path} Icon={Gamepad2}>
              Play tic tac toe
            </SideLink>
            <SideLink href={`${REPO_URL}/issues`} external Icon={Lightbulb}>
              Suggest a tool
            </SideLink>
        </div>
      </nav>
    </aside>
  );
}

/**
 * App-style layout for a tool: sidebar on the left; on the right a compact
 * heading, the tool, then whatever follows (how-to, FAQ).
 */

export default function ToolShell({
  current,
  title,
  description,
  editing,
  actions,
  tool,
  children,
  narrow,
}: {
  current: ToolPageId;
  /** A reading page (a guide): a single centred column instead of the tool's wider one. */
  narrow?: boolean;
  title: string;
  description: React.ReactNode;
  /** A second line under the description: what the page can be edited with. */
  editing?: string;
  /** Buttons at the right of the heading. */
  actions?: React.ReactNode;
  tool: React.ReactNode;
  /** Content below the tool. */
  children?: React.ReactNode;
}) {
  const group = groupOf(current);
  const sectionHref = sectionPathFor(group);
  const Icon = TOOL_ICONS[current];
  return (
    <div className="page-wide tool-shell">
      <Sidebar current={current} />
      <main id="top" className="min-w-0 pt-5 lg:pl-8">
        {/* Centred in the space beside the sidebar, so a wide screen doesn't leave it hugging the left */}
        <div className={narrow ? 'shell-body shell-body-narrow' : 'shell-body'}>
        <nav aria-label="Breadcrumb" className="mb-4 font-mono text-[11.5px] tracking-[0.04em] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <a href="/" className="hover:text-foreground">
                Home
              </a>
            </li>
            {group && (
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                {sectionHref ? (
                  <a href={sectionHref} className="hover:text-foreground">
                    {group}
                  </a>
                ) : (
                  <span>{group}</span>
                )}
              </li>
            )}
            <li className="flex min-w-0 items-center gap-1.5">
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="truncate text-foreground/70">
                {pageById(current).name}
              </span>
            </li>
          </ol>
        </nav>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          {/* Static text, shown in Clarity recordings; the tool below stays masked (src/lib/clarity.ts) */}
          <div className="flex min-w-0 items-start gap-4" data-clarity-unmask="True">
            {Icon && group && (
              <span className={cn('mt-0.5 hidden size-12 shrink-0 place-items-center rounded-2xl sm:grid', GROUP_COLORS[group]?.tile)} aria-hidden="true">
                <Icon className={cn('size-[22px]', GROUP_COLORS[group]?.text)} />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-[26px] leading-tight font-bold tracking-[-0.035em] sm:text-[30px]">{title}</h1>
              <p className="mt-1.5 max-w-[80ch] text-[15px] text-muted-foreground">{description}</p>
              {editing && <p className="mt-1 max-w-[80ch] text-[14px] text-muted-foreground">{editing}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        <section id="tool" aria-label={title}>
          {tool}
        </section>
        </div>
        {children && <div className="shell-body" data-clarity-unmask="True">{children}</div>}
      </main>
    </div>
  );
}

/**
 * Questions and answers, on tool pages and section pages. Closed until asked for: the answers are here
 * for whoever wants them, but they don't push the page down for everyone who came to use the tool.
 */
export function FaqList({ faq, className }: { faq: { q: string; a: string }[]; className?: string }) {
  // Some answers are written in Hindi for the people who fill these forms. Saying so in the
  // markup lets a screen reader switch voice instead of reading Devanagari as English.
  const hindi = /[\u0900-\u097F]/;
  return (
    <div className={cn('ruled', className)}>
      {faq.map(({ q, a }) => (
        <details key={q} className="group">
          <summary lang={hindi.test(q) ? 'hi' : undefined} className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[15px] font-semibold transition-colors marker:content-none hover:text-[var(--sky-ink)] [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p lang={hindi.test(a) ? 'hi' : undefined} className="max-w-[80ch] pb-4 text-[14px] leading-relaxed text-muted-foreground">{a}</p>
        </details>
      ))}
    </div>
  );
}

/** How-it-works steps and FAQ, compact, under a tool. */
export function ToolGuide({
  steps,
  faq,
  stepsTitle = 'How it works',
  example,
  mistakes,
  related,
  sources,
  privacyProof,
}: {
  steps: { title: string; body: string }[];
  faq: { q: string; a: string }[];
  stepsTitle?: string;
  related?: PageId[];
  example?: { intro: string; inputLabel: string; input: string; outputLabel: string; output: string; note?: string };
  mistakes?: { title: string; body: string }[];
  sources?: { title: string; url: string; about: string }[];
  privacyProof?: boolean;
}) {
  return (
    <div className="mt-14 flex flex-col gap-12">
      {example && (
        <section id="example" aria-labelledby="example-heading">
          <p className="kicker">Example</p>
          <h2 id="example-heading" className="mt-2 text-[22px] font-bold tracking-[-0.03em]">
            Worked example
          </h2>
          <p className="mt-2 max-w-[80ch] text-[15px] text-muted-foreground">{example.intro}</p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {(
              [
                [example.inputLabel, example.input],
                [example.outputLabel, example.output],
              ] as const
            ).map(([label, text], i) => (
              <figure key={label} className="surface min-w-0 overflow-hidden">
                <figcaption className="flex items-center gap-2 border-b bg-[var(--bg-subtle)] px-4 py-2.5 font-mono text-[11.5px] text-muted-foreground">
                  <span className={cn('size-2', i === 0 ? 'bg-[var(--line-strong)]' : 'bg-[var(--sky)]')} aria-hidden="true" />
                  {label}
                </figcaption>
                <pre tabIndex={0} className="overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap">{text}</pre>
              </figure>
            ))}
          </div>
          {example.note && <p className="mt-3 max-w-[80ch] text-[14px] text-muted-foreground">{example.note}</p>}
        </section>
      )}
      {mistakes && (
        <section id="mistakes" aria-labelledby="mistakes-heading">
          <p className="kicker">Watch out</p>
          <h2 id="mistakes-heading" className="mt-2 text-[22px] font-bold tracking-[-0.03em]">
            Common mistakes
          </h2>
          {/* A ruled list, not boxes: a small cross, the mistake, then why it bites */}
          <ul className="mistakes mt-5">
            {mistakes.map((m) => (
              <li key={m.title} className="mistake">
                <span className="mistake-mark" aria-hidden="true">
                  <X className="size-3" strokeWidth={2.5} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{m.title}</h3>
                  <p className="mt-1 max-w-[80ch] text-[14px] leading-relaxed text-muted-foreground">{m.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section id="how" className="grid grid-cols-1 items-start gap-x-10 gap-y-12 lg:grid-cols-2">
        <div>
          <p className="kicker">Steps</p>
          <h2 className="mt-2 text-[22px] font-bold tracking-[-0.03em]">{stepsTitle}</h2>
          {/* Ruled like the mistakes above: a mono number, the step, a line under each */}
          <ol className="ruled mt-5">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4 py-4">
                <span className="w-7 shrink-0 pt-px font-mono text-[13px] font-semibold text-[var(--sky-ink)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold">{step.title}</h3>
                  <p className="mt-0.5 text-[14px] leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="kicker">FAQ</p>
          <h2 className="mt-2 text-[22px] font-bold tracking-[-0.03em]">Questions</h2>
          <FaqList faq={faq} className="mt-5" />
        </div>
      </section>
      {privacyProof && (
        <section id="privacy-proof" aria-labelledby="privacy-proof-heading">
          <p className="kicker">Privacy</p>
          <h2 id="privacy-proof-heading" className="mt-2 text-[22px] font-bold tracking-[-0.03em]">
            Check the no-upload claim yourself
          </h2>
          <ol className="ruled mt-5">
            {[
              ['Switch your connection off', 'Load this page, turn on aeroplane mode or switch Wi-Fi off, then run the tool. It still works, because the file never leaves the tab. A tool that uploads cannot do the job offline.'],
              ['Watch the Network tab', 'Open your browser developer tools, Network tab, and add your file. No request carries it anywhere; the only traffic is the page itself and cookieless usage counts that never include your input.'],
              ['Read the code', 'toolspace is open source (MIT). The tool you are using is in the public repository, so the claim can be checked line by line rather than taken on trust.'],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4 py-4">
                <span className="w-7 shrink-0 pt-px font-mono text-[13px] font-semibold text-[var(--sky-ink)]">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-0.5 max-w-[80ch] text-[14px] leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-3 max-w-[80ch] text-[14px] text-muted-foreground">
            Upload tools are not automatically unsafe: the big ones encrypt the transfer and delete files within an hour or two. The difference is that here there is no copy on anyone else's machine at all, which matters most for identity documents.
          </p>
        </section>
      )}
      {sources && sources.length > 0 && (
        <section id="sources" aria-labelledby="sources-heading">
          <p className="kicker">References</p>
          <h2 id="sources-heading" className="mt-2 text-[18px] font-bold tracking-[-0.02em]">
            Sources
          </h2>
          <p className="mt-1 max-w-[80ch] text-[14px] text-muted-foreground">The standards and references the tool and the answers above are based on.</p>
          <ul className="mt-3 space-y-1.5 text-[14px]">
            {sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} className="font-medium underline underline-offset-4 hover:text-foreground/80" rel="noopener noreferrer">
                  {s.title}
                </a>
                <span className="text-muted-foreground"> ({new URL(s.url).hostname.replace(/^www\./, '')}): {s.about}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {related && related.length > 0 && (
        <nav aria-label="Related tools">
          <p className="kicker">Next</p>
          <h2 className="mt-2 text-[22px] font-bold tracking-[-0.03em]">Related tools</h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {related.map((id) => (
              <li key={id} className="flex">
                <RelatedCard id={id} />
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** A related page as a small card: icon, name, one line. */
function RelatedCard({ id }: { id: PageId }) {
  const page = pageById(id);
  const group = groupOf(id) ?? 'Guides';
  const Icon = TOOL_ICONS[id as ToolPageId];
  return (
    <a href={page.path} className="surface lift group flex w-full min-w-0 items-start gap-3 p-4">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', GROUP_COLORS[group]?.tile)}>
        {Icon && <Icon className={cn('size-[18px]', GROUP_COLORS[group]?.text)} aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">{page.name}</span>
        <span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-[1.45] text-muted-foreground">{page.blurb}</span>
      </span>
    </a>
  );
}
