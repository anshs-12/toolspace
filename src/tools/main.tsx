import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import { mount } from '@/lib/mount';
import ToolApp, { WORKSPACE_PAGES } from './ToolApp';
import type { ToolContent, ToolId } from './content';
import { readPage } from '@/variant';
import '@/index.css';

// Entry for the tool pages (JSON tools, Base64, JWT, …); doesn't load the diff app
const root = document.getElementById('root')!;
const page = readPage(root);

/** The page's text, written into its HTML by the build. In dev there is none, so it comes from the source. */
async function pageContent(): Promise<ToolContent> {
  const inPage = document.getElementById('page-content')?.textContent;
  if (inPage) return JSON.parse(inPage) as ToolContent;
  return (await import('./content')).TOOL_CONTENT[page as ToolId];
}

async function start() {
  // Until both are here the prerendered page stays as it is
  const [content, workspace] = await Promise.all([
    pageContent(),
    page in WORKSPACE_PAGES ? import('@/components/pdf/PdfWorkspace') : undefined,
  ]);
  mount(root, <ToolApp page={page} content={content} PdfWorkspace={workspace?.default} />);
}

void start();
