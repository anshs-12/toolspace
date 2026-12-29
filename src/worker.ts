/**
 * Cloudflare Worker in front of the static site (see wrangler.jsonc). Plain
 * http requests for the site's own host get a permanent (301) redirect to https,
 * and requests to the site's old workers.dev address are sent to the same path and query on
 * the current domain with a permanent (301) redirect; everything else is served
 * from the built files, plus the markdown versions of pages for AI agents:
 *   /json-formatter.md, /index.md                 markdown by URL
 *   /json-formatter/ with Accept: text/markdown   markdown by content negotiation
 *   /api/md/json-formatter, /api/md/_catalog      always markdown (or the JSON catalog)
 * The markdown files themselves are written by the build into /_md/ (see
 * src/lib/md/siteFiles.ts).
 */
import { OLD_HOST, PAGES, SITE_URL } from './site';
import { CATALOG_PATH, markdownFile, markdownPath, pageForApiPath, pageForMarkdownPath, prefersMarkdown } from './lib/md/negotiate';
import { CORS, MARKDOWN_CACHE, markdownNotFound, markdownResponse, optionsResponse } from './lib/md/http';
import { type CounterBinding } from './mcp/counter';
import { MCP_PATH, handleMcp } from './mcp/server';
import { STATS_PATH, handleStats } from './mcp/stats';
import { TOOL_RUNS_PATH, handleToolRuns } from './lib/toolRuns';
import { type UsageDb } from './mcp/usage';
import { GAME_PATH, PRESENCE_PATH, SOCKET_PATH } from './game/protocol';
export { TicTacToeRoom } from './game/room';

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  /** Analytics Engine dataset for the MCP counter (src/mcp/counter.ts); absent when unbound. */
  MCP_USAGE?: CounterBinding;
  /** D1 database behind the /stats page (src/mcp/stats.ts); absent until it exists. */
  USAGE_DB?: UsageDb;
  /** Umami API key (a Worker secret) behind the header's tool-run figure (src/lib/toolRuns.ts). */
  UMAMI_API_KEY?: string;
  TIC_TAC_TOE?: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } };
}

/** What the Worker needs from its execution context: a place to finish counting after the answer. */
interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

/** Pages that can be negotiated to markdown: an explicit list, so nothing else is ever rewritten. */
const PAGE_PATHS = new Set(PAGES.map((p) => p.path));

/** The site files for agents, served as plain text with long caching and open CORS. */
const AGENT_FILES = new Set(['/llms.txt', '/llms-full.txt', '/ai.txt', '/mcp.txt']);
/** The per-section full-content files (llms-full-pdf.txt and friends), same treatment. */
const AGENT_SECTION_FILE = /^\/llms-full-[a-z]+\.txt$/;

/**
 * The Official MCP Registry's public verification token for this domain. It is not a
 * secret; the registry fetches it to prove the domain belongs to the server listing.
 * Kept here as well as in public/.well-known/mcp-registry-auth so the answer never
 * depends on the asset layer's handling of dot-directories; a test keeps the two equal.
 */
export const MCP_REGISTRY_TOKEN = 'v=MCPv1; k=ed25519; p=MMqAPqnOXqk4s/OyAwkKq6l93RLC7lfxpc0Jsut/eLU=\n';
const MCP_REGISTRY_PATH = '/.well-known/mcp-registry-auth';

/** Where the LaTeX editor's TeX files live (scripts/latex-assets.mjs writes them there). */
const LATEX_ASSETS = '/latex/tl/';

/** A kpathsea format id's file extensions, for requests that arrive without one. */
const KPSE_EXTENSIONS: Record<number, string[]> = {
  0: ['.gf'],
  1: ['.pk'],
  3: ['.tfm'],
  4: ['.afm'],
  5: ['.base'],
  6: ['.bib'],
  7: ['.bst'],
  8: ['.cnf'],
  10: ['.fmt'],
  11: ['.map'],
  13: ['.mf'],
  16: ['.mp'],
  20: ['.ofm', '.tfm'],
  23: ['.ovf', '.vf'],
  26: ['.tex', '.sty', '.cls', '.fd', '.def', '.cfg', '.ltx', '.dtx', '.ldf', '.clo', '.bbx', '.cbx', '.lbx', '.dbx', '.rtx'],
  32: ['.pfa', '.pfb'],
  33: ['.vf'],
  35: ['.ist'],
  36: ['.ttf', '.ttc', '.dfont'],
  44: ['.enc'],
  46: ['.sfd'],
  47: ['.otf'],
  49: ['.lig'],
  50: ['.lua', '.pl', '.rb', '.py'],
  51: ['.lua', '.luc', '.luatex', '.texlua', '.tlu'],
  52: ['.fea'],
  53: ['.cid', '.cidmap'],
  57: ['.ris'],
};

/** On every HTML page: where the agent files are. */
const DESCRIBED_BY = ['/llms.txt', '/llms-full.txt', '/ai.txt', '/mcp.txt'].map((f) => `<${SITE_URL}${f}>; rel="describedby"`).join(', ');

/** File names per format id, read once per isolate from the build's index.json files. */
const latexIndexes = new Map<number, Promise<Set<string> | null>>();

function latexIndex(env: Env, request: Request, id: number): Promise<Set<string> | null> {
  let pending = latexIndexes.get(id);
  if (!pending) {
    pending = env.ASSETS.fetch(new Request(new URL(`${LATEX_ASSETS}${id}/index.json`, request.url)))
      .then(async (res) => (res.ok ? new Set((await res.json()) as string[]) : null))
      .catch(() => null);
    latexIndexes.set(id, pending);
  }
  return pending;
}

/** The TeX file the engine asked for: its exact name, or its name with one of the format's extensions. */
async function latexFile(env: Env, request: Request, id: number, name: string): Promise<{ body: ReadableStream | null; size: string | null } | null> {
  const names = await latexIndex(env, request, id);
  const tries = names
    ? [name, ...(KPSE_EXTENSIONS[id] ?? []).map((ext) => name + ext)].filter((candidate) => names.has(candidate))
    : [name, ...(KPSE_EXTENSIONS[id] ?? []).map((ext) => name + ext)];
  for (const candidate of tries) {
    const res = await env.ASSETS.fetch(new Request(new URL(`${LATEX_ASSETS}${id}/${candidate}`, request.url)));
    if (res.ok) return { body: res.body, size: res.headers.get('Content-Length') };
  }
  return null;
}

/** A page's markdown from the build output, or the markdown 404. */
async function serveMarkdown(env: Env, request: Request, pagePath: string, negotiated: boolean): Promise<Response> {
  if (!PAGE_PATHS.has(pagePath)) return markdownNotFound(pagePath, SITE_URL, request.method);
  const res = await env.ASSETS.fetch(new Request(new URL(markdownFile(pagePath), request.url)));
  if (!res.ok) return markdownNotFound(pagePath, SITE_URL, request.method);
  return markdownResponse(await res.text(), { canonical: `${SITE_URL}${pagePath}`, negotiated, method: request.method });
}

/**
 * Old section-prefixed tool URLs. The tools have always lived at the root
 * (/merge-pdf/), but links of the form /pdf-tools/merge-pdf/ exist in the wild and
 * used to 404. A two-segment path whose first segment is a real section page and
 * whose second is a real page goes to the second segment, permanently. A path that
 * is a real page of its own is never shadowed, and the target is always one segment,
 * so a redirect cannot loop.
 */
function legacySectionPath(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length !== 2) return null;
  const [section, tool] = parts;
  // Only a section page can be the first segment, so /about/<tool>/ is left alone
  if (!section.endsWith('-tools') || !PAGE_PATHS.has(`/${section}/`)) return null;
  if (!PAGE_PATHS.has(`/${tool}/`)) return null;
  return `/${tool}/`;
}

/**
 * Files whose names change when their content does (the build's hashed /assets/, and the
 * versioned media folders) can be kept by the browser instead of being revalidated on every
 * page view, which is what the asset layer's default max-age=0 makes it do. Nothing here is
 * served under a name that outlives its content, so a deploy cannot leave a stale copy behind.
 */
const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
const MEDIA_CACHE = 'public, max-age=2592000';

function cacheRule(pathname: string): string | null {
  if (pathname.startsWith('/assets/')) return IMMUTABLE_CACHE;
  if (pathname.startsWith('/og/') || pathname.startsWith('/badges/') || pathname.startsWith('/pdfjs/') || pathname.startsWith('/game/')) return MEDIA_CACHE;
  return null;
}

/** Copies a response so its headers can be changed. */
function withHeaders(res: Response, headers: Record<string, string>): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  return out;
}

export default {
  // Workers always passes ctx; it is optional here so tests can call fetch with just the request
  async fetch(request: Request, env: Env, ctx?: Ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === OLD_HOST) {
      return Response.redirect(`${SITE_URL}${url.pathname}${url.search}`, 301);
    }
    // One address per page: http on the site's own host goes to the same path and query on https
    if (url.protocol === 'http:' && url.hostname === new URL(SITE_URL).hostname) {
      return Response.redirect(`${SITE_URL}${url.pathname}${url.search}`, 301);
    }
    const { pathname } = url;
    // /pdf-tools/merge-pdf/ and its siblings: permanent, straight to the tool's own route
    const legacy = legacySectionPath(pathname);
    if (legacy) return Response.redirect(`${SITE_URL}${legacy}${url.search}`, 301);
    // /mcp is the MCP endpoint as well as a page: POST belongs to the endpoint (src/mcp/server.ts)
    // and must reach it directly, because a client that does not follow a redirect never sends its
    // call at all. Only a browser reading the page is sent on to /mcp/.
    if (pathname === MCP_PATH && request.method !== 'POST') return Response.redirect(`${SITE_URL}${MCP_PATH}/${url.search}`, 308);
    // A page opened by its file name is the same page: the asset layer answers /x/index.html with a
    // temporary redirect, which tells a search engine nothing about which URL is the page.
    if (pathname.endsWith('/index.html')) return Response.redirect(`${SITE_URL}${pathname.slice(0, -'index.html'.length)}${url.search}`, 308);
    // A repeated slash is the same path, and the asset layer answers it temporarily too. Only
    // collapse it where the result is a page we serve, so a mistyped URL still 404s.
    if (pathname.includes('//')) {
      const collapsed = pathname.replace(/\/{2,}/g, '/');
      if (PAGE_PATHS.has(collapsed)) return Response.redirect(`${SITE_URL}${collapsed}${url.search}`, 308);
    }
    // One address per page: a page's path without its trailing slash goes there permanently.
    // The asset layer's own answer is a temporary (307) redirect, which tells a search engine
    // nothing about which URL is the page, so it is answered here instead. The MCP path is left
    // out: its POST is the endpoint's own, answered above.
    if (pathname !== MCP_PATH && !pathname.endsWith('/') && PAGE_PATHS.has(`${pathname}/`)) return Response.redirect(`${SITE_URL}${pathname}/${url.search}`, 308);
    if (pathname === SOCKET_PATH || pathname === PRESENCE_PATH) {
      const drop = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
      if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return drop(426);
      if (request.headers.get('Origin') !== url.origin || url.search) return drop(403);
      if (!env.TIC_TAC_TOE) return drop(503);
      const { cf } = request as Request & { cf?: { country?: string } };
      const country = cf?.country ?? '';
      // Rebuild the internal request without forwarding visitor headers, cookies or IP.
      const headers = new Headers({ Upgrade: 'websocket' });
      if (pathname === SOCKET_PATH) headers.set('X-Game-Country', country);
      const internal = new Request(`https://game.internal${pathname}`, { headers });
      const room = env.TIC_TAC_TOE.get(env.TIC_TAC_TOE.idFromName('global-v1'));
      return room.fetch(internal);
    }
    // The MCP endpoint (src/mcp/server.ts): stateless, JSON in and out, no assets involved
    if (pathname === MCP_PATH) return handleMcp(request, env, ctx);
    // The usage counts page (src/mcp/stats.ts): server-rendered, noindex, opened by URL only
    if (pathname === STATS_PATH) return handleStats(request, env.USAGE_DB);
    // The header's figure: Umami's tool-run total, the key kept on this side
    if (pathname === TOOL_RUNS_PATH) return handleToolRuns(request, env);
    const read = request.method === 'GET' || request.method === 'HEAD';

    // The LaTeX editor's engine files (public/latex): the wasm and its glue never change
    // between deployments, so the browser keeps them for a day instead of revalidating
    // 12.6 MB on every visit.
    if (pathname.startsWith('/latex/') && !pathname.startsWith(LATEX_ASSETS)) {
      if (!read) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      const res = await env.ASSETS.fetch(request);
      if (!res.ok) return res;
      const headers = new Headers(res.headers);
      headers.set('Cache-Control', 'public, max-age=86400');
      return new Response(request.method === 'HEAD' ? null : res.body, { status: 200, headers });
    }

    // The LaTeX editor's TeX files (dist/latex/tl, built by scripts/latex-assets.mjs). The
    // engine asks for a file by name and kpathsea format id, often without an extension
    // (`cmr10` for cmr10.tfm), so each format's own extensions are tried in turn. These
    // files never change between deployments of the same engine, so they cache for a year.
    if (pathname.startsWith(LATEX_ASSETS)) {
      if (!read) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      const [id, ...rest] = pathname.slice(LATEX_ASSETS.length).split('/');
      const name = decodeURIComponent(rest.join('/'));
      if (!/^\d+$/.test(id ?? '') || !name || name.includes('/')) return new Response('Not found', { status: 404 });
      const file = await latexFile(env, request, Number(id), name);
      if (!file) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=3600' } });
      return new Response(request.method === 'HEAD' ? null : file.body, {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Length': file.size ?? '',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // The MCP registry token: the file as built, as plain text, never as a download
    if (pathname === MCP_REGISTRY_PATH) {
      if (!read) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
      const res = await env.ASSETS.fetch(new Request(new URL(MCP_REGISTRY_PATH, request.url)));
      const body = res.ok ? await res.text() : MCP_REGISTRY_TOKEN;
      return new Response(request.method === 'HEAD' ? null : body, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    // Markdown: /api/md/…, then anything ending in .md (the site has no real .md files)
    const apiPage = pageForApiPath(pathname);
    const mdPage = apiPage ?? pageForMarkdownPath(pathname);
    if (mdPage !== null || pathname === CATALOG_PATH) {
      if (request.method === 'OPTIONS') return optionsResponse();
      if (!read) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD, OPTIONS', ...CORS } });
      if (pathname === CATALOG_PATH) {
        const res = await env.ASSETS.fetch(new Request(new URL('/_md/_catalog.json', request.url)));
        return withHeaders(res, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': MARKDOWN_CACHE, 'X-Robots-Tag': 'noindex', ...CORS });
      }
      return serveMarkdown(env, request, mdPage!, false);
    }

    // The same page as markdown, when the client asks for it by Accept
    if (read && PAGE_PATHS.has(pathname) && prefersMarkdown(request.headers.get('Accept'))) {
      return serveMarkdown(env, request, pathname, true);
    }

    // Hashed build files and versioned media: cache them for as long as their names are valid
    const cache = read ? cacheRule(pathname) : null;
    if (cache) {
      const cached = await env.ASSETS.fetch(request);
      return cached.ok ? withHeaders(cached, { 'Cache-Control': cache }) : cached;
    }

    const res = await env.ASSETS.fetch(request);
    if (AGENT_FILES.has(pathname) || AGENT_SECTION_FILE.test(pathname)) {
      if (request.method === 'OPTIONS') return optionsResponse();
      return withHeaders(res, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': MARKDOWN_CACHE, ...CORS });
    }
    if (res.headers.get('Content-Type')?.includes('text/html')) {
      // describedby: the agent files. alternate: the same page as markdown, for an agent that reads headers only
      const markdown = PAGE_PATHS.has(pathname) ? `, <${SITE_URL}${markdownPath(pathname)}>; rel="alternate"; type="text/markdown"` : '';
      const headers: Record<string, string> = { Link: `${DESCRIBED_BY}${markdown}` };
      // Prevent Cloudflare's automatic Web Analytics snippet on the game only.
      // https://developers.cloudflare.com/web-analytics/faq/
      if (pathname === GAME_PATH || pathname === GAME_PATH.slice(0, -1)) {
        headers['Cache-Control'] = 'public, no-transform';
      }
      // The same URL can also answer with markdown, so caches must key on Accept
      if (PAGE_PATHS.has(pathname)) headers.Vary = 'Accept';
      return withHeaders(res, headers);
    }
    return res;
  },
};
