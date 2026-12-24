import { describe, expect, it } from 'vitest';
import { PAGES } from '@/site';
import { TOOL_GROUPS } from '@/toolGroups';
import { renderMarkdown } from '@/lib/md/registry';
import { GAME_FAQ } from '@/game/copy';
import { SECTION_COPY } from './copy';
import { SECTION_LANDINGS, type SectionPageId } from './landings';

const ids = Object.keys(SECTION_LANDINGS) as SectionPageId[];

describe('section pages', () => {
  it('each has its own paragraphs and at least four questions', () => {
    const seen = new Set<string>();
    for (const id of ids) {
      const { intro, faq } = SECTION_COPY[id];
      expect(intro.length, id).toBeGreaterThanOrEqual(2);
      expect(intro.length, id).toBeLessThanOrEqual(3);
      expect(faq.length, id).toBeGreaterThanOrEqual(4);
      for (const text of [...intro, ...faq.flatMap((f) => [f.a])]) {
        expect(seen.has(text), `${id} repeats: ${text}`).toBe(false);
        seen.add(text);
      }
    }
  });

  it('never says how many tools there are, on the page or in its markdown', () => {
    for (const id of ids) {
      expect(JSON.stringify([SECTION_COPY[id], SECTION_LANDINGS[id].tagline]), id).not.toMatch(/\b\d+ (\w+ )?tools\b/i);
      expect(renderMarkdown(id, '2026-12-25'), id).not.toMatch(/\b\d+ (\w+ )?tools\b/i);
    }
  });

  it('features tools from its own section and is in the sitemap', () => {
    for (const id of ids) {
      const { group, featured } = SECTION_LANDINGS[id];
      const tools = TOOL_GROUPS.find((g) => g.label === group)!.ids as string[];
      for (const f of featured) expect(tools, `${id}: ${f}`).toContain(f);
      expect(PAGES.some((p) => p.id === id && p.path === `/${id}/`)).toBe(true);
    }
  });

  it('gives AI clients the same questions as the page', () => {
    const md = renderMarkdown('generate-tools', '2026-12-25');
    for (const { q } of SECTION_COPY['generate-tools'].faq) expect(md).toContain(`### ${q}`);
    const game = renderMarkdown('tic-tac-toe', '2026-12-25');
    for (const { q } of GAME_FAQ) expect(game).toContain(`### ${q}`);
  });
});
