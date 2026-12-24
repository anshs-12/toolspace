import { VISUALS } from '@/components/visuals';
import { ArrowDown, BookOpen } from 'lucide-react';
import { BentoTool, GroupMark, ToolTile } from '@/components/ToolCards';
import { TooltipProvider } from '@/components/ui/tooltip';
import SiteHeader from '@/components/SiteHeader';
import { Footer } from '@/components/Landing';
import { McpCell } from '@/components/McpCell';
import { FaqList, GROUP_COLORS, Sidebar, TOOL_GROUPS, type ToolPageId } from '@/components/ToolShell';
import { pageById, type PageId } from '@/site';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { SECTION_LANDINGS, isSectionPage } from './landings';
import { SECTION_COPY } from './copy';

export default function SectionLanding({ page }: { page: PageId }) {
  const { resolved, setChoice: setTheme } = useTheme();
  if (!isSectionPage(page)) return null;
  const landing = SECTION_LANDINGS[page];
  const copy = SECTION_COPY[page];
  const group = TOOL_GROUPS.find((g) => g.label === landing.group)!;
  const colour = GROUP_COLORS[group.label];
  const [large, ...small] = landing.featured as unknown as ToolPageId[];
  const rest = group.ids.filter((id) => !(landing.featured as readonly string[]).includes(id));
  // Sections that also have a long-form guide link to it from the hero.
  const guideId = 'guide' in landing ? (landing as { guide: PageId }).guide : undefined;

  return (
    <TooltipProvider delayDuration={300}>
      <SiteHeader current={page} app resolvedTheme={resolved} onThemeChange={setTheme} />
      <div className="page-wide tool-shell">
        <Sidebar current={page} />
        <main id="top" className="min-w-0 pt-5 lg:pl-8" data-clarity-unmask="True">
          <nav aria-label="Breadcrumb" className="mb-4 font-mono text-[11.5px] tracking-[0.04em] text-muted-foreground">
            <a href="/" className="hover:text-foreground">
              Home
            </a>
            <span aria-hidden="true"> / </span>
            <span>{landing.group}</span>
          </nav>
          <section className="hero-card">
            <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <GroupMark group={group.label} size="lg" />
                <h1 className="mt-5 text-[clamp(30px,4.4vw,52px)] leading-[1.02] font-bold tracking-[-0.045em]">{landing.label}</h1>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.55] text-muted-foreground">{landing.tagline}</p>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <a
                    href="#all-tools"
                    className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[14px] font-semibold text-background transition-opacity hover:opacity-85"
                  >
                    All the tools <ArrowDown className="size-4" aria-hidden="true" />
                  </a>
                  {guideId && (
                    <a
                      href={pageById(guideId).path}
                      className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-[14px] font-medium transition-colors hover:border-foreground/30"
                    >
                      <BookOpen className="size-4" aria-hidden="true" />
                      {landing.label} guide
                    </a>
                  )}
                  <a href="/changelog/" className="inline-flex items-center px-3 py-2 text-[14px] font-medium text-muted-foreground transition-colors hover:text-foreground">
                    What changed
                  </a>
                </div>
              </div>
              <div className={cn('dot-grid hidden aspect-[11/7] items-center justify-center rounded-2xl border bg-background/70 p-6 lg:flex', colour?.text)} aria-hidden="true">
                {VISUALS[landing.visual]}
              </div>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="featured-heading">
            <p className="kicker">Start here</p>
            <h2 id="featured-heading" className="mt-2 text-[clamp(22px,2.4vw,28px)] font-bold tracking-[-0.035em]">
              Most used
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <BentoTool id={large} size="wide" visual={VISUALS[landing.visual]} className="lg:col-span-2" />
              {small.map((id) => (
                <BentoTool key={id} id={id} size="sm" />
              ))}
            </div>
          </section>

          <section id="all-tools" className="mt-12 scroll-mt-20" aria-labelledby="all-tools-heading">
            <p className="kicker">Everything else</p>
            <h2 id="all-tools-heading" className="mt-2 text-[clamp(22px,2.4vw,28px)] font-bold tracking-[-0.035em]">
              Every {landing.label} tool
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rest.map((id) => (
                <ToolTile key={id} id={id} />
              ))}
            </div>
          </section>

          {/* Under the tools, so the page still opens on them: what the section is for, then the questions */}
          <section id="about-section" className="mt-16 grid grid-cols-1 items-start gap-x-10 gap-y-12 lg:grid-cols-2">
            <div>
              <p className="kicker">About</p>
              <h2 className="mt-2 text-[clamp(22px,2.4vw,28px)] font-bold tracking-[-0.035em]">What these are for</h2>
              <div className="mt-5 flex max-w-[68ch] flex-col gap-4 text-[15px] leading-relaxed text-muted-foreground">
                {copy.intro.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </div>
            <div>
              <p className="kicker">FAQ</p>
              <h2 className="mt-2 text-[clamp(22px,2.4vw,28px)] font-bold tracking-[-0.035em]">Questions</h2>
              <FaqList faq={copy.faq} className="mt-5" />
            </div>
          </section>
          {/* The endpoint, one quiet row under the grid: findable from every section */}
          <McpCell />
          <Footer current={page} />
        </main>
      </div>
    </TooltipProvider>
  );
}
