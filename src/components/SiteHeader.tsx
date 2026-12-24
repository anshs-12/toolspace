import React, { useEffect, useState } from 'react';
import { ChevronDown, LayoutGrid, Menu, Moon, Search, Star, Sun } from 'lucide-react';
import type { ResolvedTheme, ThemeChoice } from '@/lib/theme';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { pageById, REPO_URL, type PageId } from '@/site';
import CommandPalette from './CommandPalette';
import { GROUP_ICONS, GROUP_COLORS, TOOL_GROUPS, TOOL_ONLY_GROUPS, useOpenGroups } from './ToolShell';
import { SECTION_LANDINGS } from '@/sections/landings';
import { PixelGlyph } from '@/components/PixelGlyph';
import { TOOL_SEARCH_EVENT } from '@/lib/toolSearch';
import { GitHubIcon, LogoMark } from './Icons';
import { formatStars, useRepoStars } from '@/lib/repoStars';
import { useToolRuns } from '@/lib/toolRunsClient';

const SITE_LINKS: PageId[] = ['home', 'about', 'contact', 'mcp', 'changelog', 'tic-tac-toe'];

/** A section's own page when it has one, else its place in the home page's list. */
function sectionHref(label: string): string {
  const key = Object.entries(SECTION_LANDINGS).find(([, v]) => v.group === label)?.[0];
  return key ? pageById(key as PageId).path : '/#tools';
}

/** Whether the OS prefers dark, read live. */
function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** One sun/moon switch. Follows the system until flipped; flipping back to the system's choice follows it again. */
function ThemeSwitch({ resolved, onChange }: { resolved: ResolvedTheme; onChange: (choice: ThemeChoice) => void }) {
  const next: ResolvedTheme = resolved === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} theme`;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon-sm"
          className="rounded-full bg-card"
          aria-label={label}
          onClick={() => onChange(next === (systemDark() ? 'dark' : 'light') ? 'system' : next)}
        >
          {resolved === 'dark' ? <Sun /> : <Moon />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Every tool run so far, from the same endpoint as the home page's counter. Absent rather than wrong:
 * nothing until there is a real number, and nothing for 0 or when the count can't be read. It shares
 * the search button's space, so nothing else in the header moves when it arrives.
 */
function RunsPill() {
  const runs = useToolRuns();
  const short = formatStars(runs?.n);
  if (!runs || !short) return null;
  return (
    <span
      role="img"
      className="runs-pill inline-flex h-8 shrink-0 items-center rounded-full border bg-card px-2 font-mono text-[12px] whitespace-nowrap text-muted-foreground max-sm:order-first max-sm:text-[11px] max-[379px]:hidden"
      aria-label={runs.sample ? `Sample figure: ${runs.n.toLocaleString('en-US')} tool runs` : `${runs.n.toLocaleString('en-US')} tool runs so far, counted by Umami`}
      title={runs.sample ? 'Sample figure, shown by the dev server only' : 'Tool runs so far, counted by Umami'}
    >
      {short} {runs.sample ? 'sample runs' : 'runs'}
    </span>
  );
}

interface SiteHeaderProps {
  /** The page being shown, marked in the menu. */
  current: PageId;
  /** Tool pages: full width, to line up with the sidebar. */
  app?: boolean;
  resolvedTheme: ResolvedTheme;
  onThemeChange: (choice: ThemeChoice) => void;
}

const SiteHeader: React.FC<SiteHeaderProps> = ({ current, app = false, resolvedTheme, onThemeChange }) => {
  const [openGroup, toggleGroup] = useOpenGroups();
  const [paletteOpen, setPaletteOpen] = useState(false);
  // Filled in after load from GitHub's public API; stays null (no count shown) if it can't be read
  const stars = formatStars(useRepoStars());
  // Prerendered pages don't know the platform; ⌘ is the guess until the browser says otherwise
  const [mod, setMod] = useState('⌘');
  // Set once the keyboard shortcut is listening (pages are prerendered, so the HTML arrives first)
  const [ready, setReady] = useState(false);
  // The rule under the header only shows once the page has moved
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setMod('Ctrl');
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    const onOpen = () => setPaletteOpen(true);
    window.addEventListener(TOOL_SEARCH_EVENT, onOpen);
    setReady(true);
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(TOOL_SEARCH_EVENT, onOpen);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header className="site-header" data-ready={ready || undefined} data-scrolled={scrolled || undefined} data-clarity-unmask="True">
      <div className={cn(app ? 'page-wide' : 'page', 'flex h-16 items-center gap-2 sm:gap-3')}>
        <a
          href={current === 'home' ? '#top' : '/'}
          className="flex shrink-0 items-center gap-2.5"
          aria-label={current === 'home' ? 'toolspace, back to top' : 'toolspace home'}
        >
          <LogoMark size={30} />
          <span className="text-[20px] leading-none font-bold tracking-[-0.03em]">toolspace</span>
        </a>

        {/* One pill holds the site's few places; the tools menu opens a map of every section */}
        <nav className="nav-pill ml-3 hidden items-center gap-0.5 rounded-full p-1 lg:flex" aria-label="Site">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" className="nav-pill-link inline-flex items-center gap-1 data-[state=open]:bg-background">
                Tools <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={10} className="w-[min(760px,92vw)] rounded-3xl p-3">
              <div className="grid grid-cols-3 gap-1">
                {TOOL_ONLY_GROUPS.map((g) => (
                  <DropdownMenuItem key={g.label} asChild className="items-start rounded-2xl p-2.5">
                    <a href={sectionHref(g.label)}>
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', GROUP_COLORS[g.label]?.tile)}>
                        <PixelGlyph name={g.label} className={cn('size-5', GROUP_COLORS[g.label]?.text)} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-semibold">{g.label}</span>
                        <span className="block truncate text-[12px] text-muted-foreground">
                          {g.ids
                            .slice(0, 3)
                            .map((id) => pageById(id).name)
                            .join(', ')}
                        </span>
                      </span>
                    </a>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator className="my-2" />
              <div className="flex items-center justify-between px-2 pb-1 text-[13px]">
                <a href="/#tools" className="font-semibold hover:underline">
                  Browse every tool →
                </a>
                <span className="font-mono text-[11.5px] text-muted-foreground">or press {mod} K anywhere</span>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          {(['about', 'mcp', 'changelog', 'contact', 'tic-tac-toe'] as const).map((id) => (
            <a key={id} href={pageById(id).path} aria-current={current === id ? 'page' : undefined} className="nav-pill-link">
              {id === 'mcp' ? 'MCP' : id === 'changelog' ? 'Changelog' : id === 'tic-tac-toe' ? 'Tic tac toe' : pageById(id).name}
            </a>
          ))}
        </nav>

        {/* The search and the run count share one fixed width, so the count arriving moves nothing around it */}
        <div className="group/find ml-auto flex items-center gap-2 max-sm:gap-1.5 sm:w-60 lg:w-[234px] xl:w-72">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search tools"
            aria-keyshortcuts="Meta+K Control+K"
            className="group inline-flex h-10 min-w-0 items-center gap-2.5 rounded-full border bg-card px-3 text-[14px] whitespace-nowrap group-has-[.runs-pill]/find:gap-2 text-muted-foreground transition-all hover:border-[var(--line-strong)] hover:text-foreground sm:flex-1"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="hidden min-w-0 truncate sm:inline">Search tools…</span>
            <kbd className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-full border bg-background px-2 py-0.5 font-mono text-[11px] sm:inline-flex sm:max-xl:group-has-[.runs-pill]/find:hidden">
              {mod} K
            </kbd>
          </button>
          <RunsPill />
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="outline" size="icon-sm" className="hidden w-auto gap-1.5 rounded-full bg-card px-3 sm:inline-flex">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={stars ? `toolspace on GitHub, ${stars} stars` : 'toolspace on GitHub'}
              >
                <GitHubIcon className="size-4" />
                <span className="inline-flex items-center gap-1 font-mono text-[12px] text-muted-foreground">
                  <Star className="size-3 fill-yellow-400 text-yellow-400" aria-hidden="true" />
                  {stars}
                </span>
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Source on GitHub</TooltipContent>
        </Tooltip>

        <ThemeSwitch resolved={resolvedTheme} onChange={onThemeChange} />

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" className="rounded-full bg-card lg:hidden" aria-label="Menu">
              <Menu />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-[75svh] w-64 overflow-y-auto">
            {TOOL_GROUPS.map((group) => {
              const expanded = openGroup === group.label;
              return (
                <React.Fragment key={group.label}>
                  <DropdownMenuItem
                    aria-expanded={expanded}
                    onSelect={(event) => {
                      // Keep the menu open so the group can be opened in place
                      event.preventDefault();
                      toggleGroup(group.label);
                    }}
                    className="group justify-between text-[14px] font-semibold text-foreground/85"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={cn('grid size-6 shrink-0 place-items-center rounded-md', GROUP_COLORS[group.label]?.tile)}>
                        <PixelGlyph name={group.label} className={cn('size-3.5', GROUP_COLORS[group.label]?.text)} />
                      </span>
                      {group.label}
                    </span>
                    <ChevronDown className={cn('size-3.5 transition-transform duration-[180ms]', expanded && 'rotate-180')} aria-hidden="true" />
                  </DropdownMenuItem>
                  {expanded
                    ? group.ids.map((id) => (
                        <DropdownMenuItem key={id} asChild>
                          <a href={pageById(id).path} aria-current={id === current ? 'page' : undefined} className={id === current ? 'font-semibold' : undefined}>
                            {pageById(id).name}
                          </a>
                        </DropdownMenuItem>
                      ))
                    : null}
                </React.Fragment>
              );
            })}
            <DropdownMenuSeparator />
            {SITE_LINKS.map((id) => (
              <DropdownMenuItem key={id} asChild>
                <a href={pageById(id).path} aria-current={id === current ? 'page' : undefined}>
                  {pageById(id).name}
                </a>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem asChild>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
};

export default SiteHeader;
