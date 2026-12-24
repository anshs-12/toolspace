import TicTacToe from './game/TicTacToe';
import { renderToString } from 'react-dom/server';
import type { PageId } from '@/site';
import App from '@/App';
import HomeApp from '@/home/HomeApp';
import GuideApp from '@/guides/GuideApp';
import { GUIDES, type GuideId } from '@/guides/content';
import ToolApp, { WORKSPACE_PAGES } from '@/tools/ToolApp';
import { TOOL_CONTENT, type ToolId } from '@/tools/content';
import PdfWorkspace from '@/components/pdf/PdfWorkspace';
import SectionLanding from '@/sections/SectionLanding';
import { isSectionPage } from '@/sections/landings';
export { siteFiles, LLMS_FULL_LIMIT } from '@/lib/md/siteFiles';

/**
 * Server render of a page, written into its HTML at build time (see
 * prerender() in vite.config.ts) so its content is in the static page. The
 * browser then renders it fresh; editors and tools start working once it has.
 */
export function render(page: PageId): string {
  if (page === 'tic-tac-toe') return renderToString(<TicTacToe />);
  if (page === 'home') return renderToString(<HomeApp />);
  if (page === 'diff-checker' || page === 'json-diff') return renderToString(<App variant={page === 'json-diff' ? 'json' : 'text'} />);
  if (page in GUIDES) return renderToString(<GuideApp page={page as GuideId} />);
  if (isSectionPage(page)) return renderToString(<SectionLanding page={page} />);
  return renderToString(<ToolApp page={page} content={TOOL_CONTENT[page as ToolId]} PdfWorkspace={PdfWorkspace} />);
}

/** A tool page's own text as JSON for its script to read, so no page has to load the text of all the others. */
export function pageData(page: PageId): string {
  const content = page in TOOL_CONTENT ? TOOL_CONTENT[page as ToolId] : undefined;
  // "<" escaped so text can't close the tag
  return content ? `<script type="application/json" id="page-content">${JSON.stringify(content).replace(/</g, '\\u003c')}</script>` : '';
}

/** Whether the page opens the PDF editor, which is a script of its own. */
export const usesWorkspace = (page: PageId): boolean => page in WORKSPACE_PAGES;
