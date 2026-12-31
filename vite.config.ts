import { existsSync } from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { CSP, GAME_CSP, UMAMI_HOST, UMAMI_WEBSITE_ID } from './src/csp';
import { AUTHOR_URL, CONTACT_EMAIL, GOOGLE_SITE_VERIFICATION, PAGES, REPO_URL, SITE_IDENTITY, SITE_NAME, SITE_URL, WHATISNEW_VERIFY, type Page, type PageId } from './src/site';
import { markdownPath } from './src/lib/md/negotiate';
import { TOOL_CONTENT } from './src/tools/content';
import { DIFF_CONTENT } from './src/components/diffContent';
import { GUIDE_META } from './src/guides/meta';
import { SECTION_COPY } from './src/sections/copy';
import { SECTION_LANDINGS, isSectionPage, sectionPathFor } from './src/sections/landings';
import { GAME_FAQ } from './src/game/copy';
import { groupOf, TOOL_GROUPS } from './src/toolGroups';

/** The HTML file that serves a page: "/" → index.html, "/x/" → x/index.html. */
const require_ = createRequire(import.meta.url);

const htmlFile = (page: Page) => (page.path === '/' ? 'index.html' : `${page.path.slice(1)}index.html`);

/**
 * `import x from 'file.wasm?inline'` gives the module as a base64 data URL, so
 * it ships inside its (lazily loaded) script and is never fetched: the page's
 * Content Security Policy blocks fetches to anywhere but the analytics endpoints.
 */
function wasmInline(): Plugin {
  return {
    name: 'wasm-inline',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith('.wasm?inline')) return null;
      const base64 = fs.readFileSync(id.slice(0, -'?inline'.length)).toString('base64');
      return `export default ${JSON.stringify(`data:application/wasm;base64,${base64}`)};`;
    },
  };
}

/**
 * pdf.js reads character maps, the 14 standard fonts and its wasm codecs from
 * files at run time. They are copied into the build from the package, so a
 * document that needs them loads them from this site and nowhere else.
 */
function pdfjsAssets(): Plugin {
  return {
    name: 'pdfjs-assets',
    apply: 'build',
    closeBundle() {
      const root = path.dirname(require_.resolve('pdfjs-dist/package.json'));
      for (const dir of ['cmaps', 'standard_fonts', 'wasm']) {
        const from = path.join(root, dir);
        if (!fs.existsSync(from)) continue;
        fs.cpSync(from, path.join('dist', 'pdfjs', dir), { recursive: true });
      }
    },
  };
}

/**
 * The LaTeX engine's TeX files: one archive in the repository, unpacked into
 * dist/latex/tl/<kpathsea id>/<name> so the engine can fetch them one at a time
 * from this site (scripts/latex-assets.mjs).
 */
function latexAssetsPlugin(): Plugin {
  return {
    name: 'latex-assets',
    apply: 'build',
    closeBundle() {
      // A child process: unpacking the archive is I/O heavy and would sit on this build's heap
      execFileSync(process.execPath, ['scripts/latex-assets.mjs', 'dist'], { stdio: 'inherit' });
    },
  };
}

/** Only applied to builds — the dev server needs a WebSocket for hot reload. */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      const game = ctx.path === '/tic-tac-toe/index.html';
      const policy = game ? GAME_CSP : CSP;
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

const isToolPage = (id: PageId): id is keyof typeof TOOL_CONTENT => id in TOOL_CONTENT;

/** The person who writes and maintains the site; named on guides and as the organization's founder. */
const AUTHOR = {
  '@type': 'Person',
  name: 'Ansh',
  url: AUTHOR_URL,
  sameAs: [AUTHOR_URL],
};

/** The site as an organization, with the square logo search results can show. */
const ORGANIZATION = {
  '@type': 'Organization',
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: SITE_IDENTITY,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
  email: CONTACT_EMAIL,
  founder: AUTHOR,
  // The site's own pages elsewhere: the repository and the author, then the directory
  // listings it is on. Each was opened on 30 December 2026 and answered 200, so the
  // graph points at pages that exist rather than at the badge images on the home page.
  sameAs: [
    REPO_URL,
    AUTHOR_URL,
    'https://devhunt.org/tool/toolspace',
    'https://www.codehype.ai/product/toolspace',
    'https://www.findalternate.com/toolspace',
    'https://startupbenchmarks.com/product/toolspace',
    'https://milliondothomepage.com/product/toolspace',
    'https://shinylaunch.com/product/toolspace',
    'https://launchclash.com/product/toolspace',
    'https://whatisnew.today/p/toolspace',
    'https://postyourbuildideas.com/launches/toolspace-7295',
    'https://mcpshelf.co/community/toolspace',
    'https://allmcps.com/mcp/toolspace',
    'https://peerlist.io/asyncneuron/project/toolspace',
    'https://www.twelve.tools/toolspace-tech',
    'https://www.showmysites.com/anshtoolspace/toolspace/',
    'https://neeed.directory/products/toolspace',
    'https://www.saashub.com/toolspace-tech',
  ],
};

/** Home → section → page, the same trail the page shows, for the breadcrumb under a search result. */
function breadcrumb(page: Page): object {
  const group = groupOf(page.id);
  const section = sectionPathFor(group);
  const trail = [
    { name: 'toolspace', path: '/' },
    ...(section && section !== page.path ? [{ name: PAGES.find((p) => p.path === section)!.name, path: section }] : []),
    { name: page.name, path: page.path },
  ];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({ '@type': 'ListItem', position: i + 1, name: step.name, item: `${SITE_URL}${step.path}` })),
  };
}

/** A section page is a list of tools, not an app: a CollectionPage naming each one. */
function collection(page: Page, group: string): object {
  const ids = TOOL_GROUPS.find((g) => g.label === group)!.ids;
  return {
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}${page.path}#collection`,
    name: page.name,
    url: `${SITE_URL}${page.path}`,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: ids.map((id, i) => {
        const tool = PAGES.find((p) => p.id === id)!;
        return { '@type': 'ListItem', position: i + 1, name: tool.name, url: `${SITE_URL}${tool.path}` };
      }),
    },
  };
}

/** schema.org data for search engines: the app or article, its FAQ, and a breadcrumb. */
function structuredData(page: Page): HtmlTagDescriptor {
  const url = `${SITE_URL}${page.path}`;
  const graph: object[] = [];
  const guide = GUIDE_META[page.id as keyof typeof GUIDE_META];
  if (guide) {
    graph.push({
      '@type': { guide: 'TechArticle', about: 'AboutPage', contact: 'ContactPage' }[guide.kind],
      [guide.kind === 'guide' ? 'headline' : 'name']: guide.h1,
      description: page.description,
      url,
      datePublished: guide.published,
      dateModified: page.lastmod ?? guide.published,
      // The person who wrote it, and the site that publishes it
      author: AUTHOR,
      publisher: ORGANIZATION,
      inLanguage: 'en',
      mainEntityOfPage: url,
    });
  } else if (isSectionPage(page.id)) {
    graph.push(collection(page, SECTION_LANDINGS[page.id].group));
  } else {
    const sources = isToolPage(page.id)
      ? TOOL_CONTENT[page.id].sources
      : page.id === 'diff-checker' || page.id === 'json-diff'
        ? DIFF_CONTENT[page.id === 'json-diff' ? 'json' : 'text'].sources
        : undefined;
    // Which section hub this tool belongs to, when it belongs to one: the same trail the
    // breadcrumb shows, stated as a relationship so an engine can see the structure rather
    // than infer it from links alone.
    const section = page.id === 'home' ? null : sectionPathFor(groupOf(page.id));
    const sectionPage = section ? PAGES.find((p) => p.path === section) : undefined;
    graph.push({
      '@type': 'SoftwareApplication',
      name: page.id === 'home' ? 'toolspace' : `${page.name} by toolspace`,
      url,
      description: page.description,
      applicationCategory: page.id === 'tic-tac-toe' ? 'GameApplication' : 'DeveloperApplication',
      operatingSystem: 'Any (runs in the browser)',
      isAccessibleForFree: true,
      inLanguage: 'en',
      // When the tool itself last changed, from the same date the sitemap and the page's
      // markdown carry. Only when a real change to the page has been recorded.
      ...(page.lastmod ? { dateModified: `${page.lastmod}T00:00:00Z` } : {}),
      // A reference to the section hub's own CollectionPage node, which states its name, url and tool list
      ...(page.id === 'home'
        ? {}
        : {
            // A tool outside every section hub belongs to the site itself, not to nothing
            isPartOf: sectionPage ? { '@id': `${SITE_URL}${sectionPage.path}#collection` } : { '@id': `${SITE_URL}/#website` },
          }),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      // The references listed under "Sources" on the page
      ...(sources?.length ? { citation: sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })) } : {}),
    });
  }
  const faq = isToolPage(page.id)
    ? TOOL_CONTENT[page.id].faq
    : page.id === 'diff-checker' || page.id === 'json-diff'
      ? DIFF_CONTENT[page.id === 'json-diff' ? 'json' : 'text'].faq
      : isSectionPage(page.id)
        ? SECTION_COPY[page.id].faq
        : page.id === 'tic-tac-toe'
          ? GAME_FAQ
          : (GUIDE_META[page.id as keyof typeof GUIDE_META]?.faq ?? null);
  if (faq) {
    // A Hindi question says so, so an engine knows which language it is quoting
    const hindi = /[\u0900-\u097F]/;
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        ...(hindi.test(q) ? { inLanguage: 'hi' } : {}),
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  if (page.id === 'home') {
    graph.push({ ...ORGANIZATION, '@id': `${SITE_URL}/#organization` });
    graph.push({ '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'toolspace', alternateName: 'toolspace.tech', url: `${SITE_URL}/`, description: SITE_IDENTITY, inLanguage: 'en', publisher: { '@id': `${SITE_URL}/#organization` } });
  } else {
    graph.push(breadcrumb(page));
  }
  // Not executed, so the CSP doesn't apply; "<" escaped so text can't close the tag
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return { tag: 'script', attrs: { type: 'application/ld+json' }, children: json, injectTo: 'head' };
}

/**
 * Umami analytics, cookieless (README "Analytics"). The allowlist that rebuilds every payload, then our pinned copy of
 * the Umami Cloud tracker (public/umami.js; no third-party script runs here). Both deferred, so they run in this order.
 * Sends only on the live domain and not with Do Not Track on; src/csp.ts allows its endpoint.
 */
const umamiTags: HtmlTagDescriptor[] = [
  { tag: 'script', attrs: { src: '/umami-config.js', defer: true }, injectTo: 'head' },
  {
    tag: 'script',
    attrs: {
      src: '/umami.js',
      defer: true,
      'data-website-id': UMAMI_WEBSITE_ID,
      'data-host-url': UMAMI_HOST,
      'data-domains': new URL(SITE_URL).hostname,
      'data-exclude-hash': 'true',
      'data-exclude-search': 'true',
      'data-do-not-track': 'true',
      'data-before-send': 'toolspaceUmamiBeforeSend',
    },
    injectTo: 'head',
  },
];

/** Everything in a page's <head> after charset and viewport, from its PAGES entry. */
function headTags(page: Page): HtmlTagDescriptor[] {
  // A page's own card when one has been rendered, and the site card when it has not: a page
  // added without running scripts/og.ts would otherwise point every share at a 404. The
  // ogCards test still says a card is missing; this only stops it being a broken image.
  const cardFile = `public/og/${page.id}.png`;
  const cardUrl = `${SITE_URL}/og/${existsSync(cardFile) ? page.id : 'home'}.png`;
  const url = `${SITE_URL}${page.path}`;
  const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });
  // A guide is an article, and says when it was written and last changed; everything else is a page of the site.
  // Social cards and answer engines read these, and og:type=website on a dated article is simply wrong.
  const guide = GUIDE_META[page.id as keyof typeof GUIDE_META];
  const article = guide?.kind === 'guide' ? guide : null;
  return [
    { tag: 'title', children: page.title, injectTo: 'head' },
    meta({ name: 'description', content: page.description }),
    meta({ name: 'color-scheme', content: 'light dark' }),
    meta({ name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#fcfcfa' }),
    meta({ name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#17181a' }),
    meta({ name: 'referrer', content: 'no-referrer' }),
    // For AI agents: what the page is, and where its markdown version is (served by src/worker.ts)
    meta({ name: 'ai-summary', content: page.aiSummary ?? page.description }),
    { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: `${SITE_URL}${markdownPath(page.path)}` }, injectTo: 'head' },
    ...(page.id === 'home'
      ? [
          meta({ name: 'google-site-verification', content: GOOGLE_SITE_VERIFICATION }),
          meta({ name: 'whatisnew-verify', content: WHATISNEW_VERIFY }),
        ]
      : []),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta({ property: 'og:site_name', content: 'toolspace' }),
    meta({ property: 'og:title', content: page.title }),
    meta({ property: 'og:description', content: page.description }),
    meta({ property: 'og:url', content: url }),
    meta({ property: 'og:type', content: article ? 'article' : 'website' }),
    ...(article
      ? [
          meta({ property: 'article:published_time', content: `${article.published}T00:00:00Z` }),
          meta({ property: 'article:modified_time', content: `${page.lastmod ?? article.published}T00:00:00Z` }),
          meta({ property: 'article:author', content: AUTHOR_URL }),
          meta({ property: 'article:section', content: 'Guides' }),
        ]
      : []),
    // A card per page, rendered by scripts/og.ts and committed under public/og/. The
    // site-wide /og.png stays as the fallback for anything without one.
    meta({ property: 'og:image', content: cardUrl }),
    meta({ property: 'og:image:type', content: 'image/png' }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ property: 'og:image:alt', content: `${page.name} on toolspace` }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:title', content: page.title }),
    meta({ name: 'twitter:description', content: page.description }),
    meta({ name: 'twitter:image', content: cardUrl }),
    meta({ name: 'twitter:image:alt', content: `${page.name} on toolspace` }),
    // Real icon files (public/): search engines and link previews need a URL they can fetch
    { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' }, injectTo: 'head' },
    ...(page.id === 'changelog'
      ? [
          {
            tag: 'link',
            attrs: { rel: 'alternate', type: 'application/rss+xml', title: 'toolspace changelog', href: '/changelog/feed.xml' },
            injectTo: 'head',
          } as HtmlTagDescriptor,
        ]
      : []),
    ...(page.id === 'tic-tac-toe'
      ? [
          // The game is its own page: no sidebar to restore and no service worker to register, but it is a page
          // like any other, so it carries the same cookieless analytics as the rest of the site.
          ...umamiTags,
        ]
      : [
          // Applies the saved theme before first paint (plain script from public/)
          { tag: 'script', attrs: { src: '/theme-init.js' }, injectTo: 'head' },
          // Registers the service worker that makes the site work offline (plain script from public/)
          { tag: 'script', attrs: { src: '/sw-register.js', defer: true }, injectTo: 'head' },
          ...umamiTags,
          // Restores the sidebar's scroll position before the first paint (plain script from public/)
          { tag: 'script', attrs: { src: '/sidebar-scroll.js' }, injectTo: 'body' },
        ]),
    structuredData(page),
  ];
}

/**
 * Pages and SEO files, all derived from src/site.ts: fills each page's <head>,
 * and writes robots.txt and sitemap.xml into the build.
 */
function pages(): Plugin {
  return {
    name: 'pages',
    transformIndexHtml(_html, ctx) {
      const file = ctx.path.replace(/^\//, '');
      // The landing previews are not pages of the site: no SEO tags, no canonical,
      // no analytics, and noindex so nothing can index them.
      if (file.startsWith('preview/')) {
        return [
          { tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } },
          { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '48x48' } },
          { tag: 'script', attrs: { src: '/theme-init.js' }, injectTo: 'head' },
        ];
      }
      const page = PAGES.find((p) => htmlFile(p) === file);
      if (!page) throw new Error(`No PAGES entry in src/site.ts for ${ctx.path}`);
      return headTags(page);
    },
    // In dev, serve llms.txt, mcp.txt, ai.txt and the rest from the same generator the
    // build uses, instead of falling through to the app's HTML
    configureServer(server) {
      // The header's tool-run figure. With UMAMI_API_KEY set in the shell it reads the real
      // total through the Worker's own handler; without one it answers a sample marked as such,
      // so the counter can be seen locally and says "sample" instead of "live".
      server.middlewares.use(async (req, res, next) => {
        if ((req.url ?? '').split('?')[0] !== '/tool-runs.json') return next();
        try {
          const key = process.env.UMAMI_API_KEY;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          if (!key) return res.end(JSON.stringify({ runs: 48213, sample: true }));
          const mod = (await server.ssrLoadModule('/src/lib/toolRuns.ts')) as typeof import('./src/lib/toolRuns');
          const r = await mod.handleToolRuns(new Request('http://dev/tool-runs.json'), { UMAMI_API_KEY: key });
          res.statusCode = r.status;
          res.end(await r.text());
        } catch (e) {
          next(e as Error);
        }
      });
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0].replace(/\/$/, '');
        if (!/^\/[\w.-]+\.txt$/.test(url)) return next();
        try {
          const mod = (await server.ssrLoadModule('/src/lib/md/siteFiles.ts')) as { siteFiles: (today: string) => Record<string, string> };
          const body = mod.siteFiles(new Date().toISOString().slice(0, 10))[url.slice(1)];
          if (body === undefined) return next();
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(body);
        } catch (e) {
          next(e as Error);
        }
      });
    },
    generateBundle() {
      // robots.txt, llms.txt and ai.txt are written by prerender(), from src/lib/md/siteFiles.ts
      // lastmod comes from each page's own recorded change date (see Page.lastmod);
      // a build timestamp would misreport every page as freshly modified.
      const urls = PAGES.map(
        (p) =>
          `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n${p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>\n` : ''}    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`,
      ).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

/** Files bigger than this are cached on first use instead of at install (the code-formatter engines). */
const PRECACHE_MAX_BYTES = 400 * 1024;

/**
 * Writes dist/sw.js from scripts/sw.js: every page, the files every page loads,
 * and the smaller lazily loaded chunks are cached at install, so the site works
 * offline after one visit. The version is a hash of those files, so each deploy
 * replaces the old cache.
 */
function writeServiceWorker(outDir: string) {
  const files = new Set<string>(['/404.html']);
  for (const page of PAGES) {
    if (page.id === 'tic-tac-toe') continue; // requires a live connection
    files.add(page.path);
    const html = fs.readFileSync(path.resolve(outDir, htmlFile(page)), 'utf8');
    for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
      if (fs.existsSync(path.join(outDir, m[1]!))) files.add(m[1]!);
    }
  }
  for (const name of fs.readdirSync(path.join(outDir, 'assets'))) {
    const size = fs.statSync(path.join(outDir, 'assets', name)).size;
    if (/\.(js|css|woff2)$/.test(name) && size <= PRECACHE_MAX_BYTES) files.add(`/assets/${name}`);
  }
  const list = [...files].sort();
  const hash = crypto.createHash('sha256');
  for (const f of list) hash.update(f).update(fs.readFileSync(path.join(outDir, f.endsWith('/') ? `${f}index.html` : f)));
  const template = fs.readFileSync(path.resolve(__dirname, 'scripts/sw.js'), 'utf8');
  fs.writeFileSync(
    path.join(outDir, 'sw.js'),
    template.replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12))).replace('__PRECACHE__', JSON.stringify(list)),
  );
}

/**
 * Moves the stylesheet and the theme script ahead of the module scripts in <head>. The page is readable as soon
 * as those two are there, but listed after the scripts they queue behind them on a slow connection.
 */
function paintFirst(html: string): string {
  const needed = [html.match(/<link rel="stylesheet"[^>]*>/)?.[0], html.match(/<script src="\/theme-init\.js"><\/script>/)?.[0]].filter((tag) => tag !== undefined);
  const rest = needed.reduce((out, tag) => out.replace(tag, ''), html);
  const at = rest.search(/<script type="module"|<link rel="modulepreload"/);
  return at < 0 ? html : rest.slice(0, at) + needed.join('') + rest.slice(at);
}

/**
 * After the client build, server-renders every page (src/prerender.tsx) into its HTML, so crawlers get the heading, how-to and FAQ without running JS.
 * The browser then renders the page fresh over it.
 */
function prerender(): Plugin {
  let outDir = '';
  let ssr = false;
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
      ssr = !!config.build.ssr;
    },
    async closeBundle() {
      if (ssr) return; // the nested build below
      const ssrDir = path.resolve(__dirname, 'node_modules/.prerender');
      await build({
        configFile: path.resolve(__dirname, 'vite.config.ts'),
        logLevel: 'warn',
        // Bundle dependencies too, so CommonJS packages like lz-string load in Node
        ssr: { noExternal: true },
        build: { ssr: path.resolve(__dirname, 'src/prerender.tsx'), outDir: ssrDir, emptyOutDir: true },
      });
      const { render, pageData, usesWorkspace, siteFiles, LLMS_FULL_LIMIT } = (await import(pathToFileURL(path.join(ssrDir, 'prerender.js')).href)) as {
        render: (page: PageId) => string;
        pageData: (page: PageId) => string;
        usesWorkspace: (page: PageId) => boolean;
        siteFiles: (today: string) => Record<string, string>;
        LLMS_FULL_LIMIT: number;
      };
      // Markdown of every page, llms.txt, llms-full.txt, ai.txt and robots.txt, from the same content as the pages
      const files = siteFiles(new Date().toISOString().slice(0, 10));
      for (const [name, content] of Object.entries(files)) {
        const file = path.resolve(outDir, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content);
      }
      const full = files['llms-full.txt']!.length;
      if (full > LLMS_FULL_LIMIT) this.warn(`llms-full.txt is ${full} characters, over the ${LLMS_FULL_LIMIT} agents handle well`);
      // Asked for from the HTML, so they arrive with the scripts and not after them: the text font every page
      // uses, and the PDF editor on the pages that open it
      const assets = fs.readdirSync(path.resolve(outDir, 'assets'));
      const asset = (pattern: RegExp): string => {
        const found = assets.filter((name) => pattern.test(name));
        if (found.length !== 1) throw new Error(`prerender: ${found.length} files in assets/ match ${pattern}, expected one`);
        return `/assets/${found[0]}`;
      };
      const fontTag = `<link rel="preload" as="font" type="font/woff2" crossorigin href="${asset(/^geist-latin-wght-normal-.*\.woff2$/)}">`;
      const workspaceTag = `<link rel="modulepreload" crossorigin href="${asset(/^PdfWorkspace-.*\.js$/)}">`;
      for (const page of PAGES) {
        const file = path.resolve(outDir, htmlFile(page));
        const html = fs.readFileSync(file, 'utf8');
        const head = fontTag + (usesWorkspace(page.id) ? workspaceTag : '') + '</head>';
        const empty = `<div id="root" data-page="${page.id}"></div>`;
        if (!html.includes(empty)) throw new Error(`prerender: no empty #root in ${file}`);
        // A function, so a "$" in a page's text is not read as a replacement pattern
        fs.writeFileSync(file, paintFirst(html).replace('</head>', head).replace(empty, () => `<div id="root" data-page="${page.id}">${render(page.id)}</div>${pageData(page.id)}`));
      }
      fs.rmSync(ssrDir, { recursive: true, force: true });
      writeServiceWorker(outDir);
    },
  };
}

/**
 * The repo's star count when the site is built, so the header shows a number straight
 * away. Browsers refresh it from GitHub after load; null when GitHub can't be reached.
 */
async function repoStarsAtBuild(): Promise<number | null> {
  try {
    const r = await fetch('https://api.github.com/repos/Anshs-12/toolspace', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(4000),
    });
    const n = r.ok ? ((await r.json()) as { stargazers_count?: unknown }).stargazers_count : null;
    return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export default defineConfig(async () => ({
  define: { __REPO_STARS__: JSON.stringify(await repoStarsAtBuild()) },
  plugins: [wasmInline(), react(), tailwindcss(), contentSecurityPolicy(), pages(), prerender(), pdfjsAssets(), latexAssetsPlugin()],
  // The dev server renders llms.txt and friends through SSR; bundle the CommonJS ones it imports
  ssr: { noExternal: ['lz-string'] },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  worker: {
    format: 'es',
  },
  build: {
    // One HTML page per route, each with its own <head> (see pages())
    rollupOptions: {
      input: {
        ...Object.fromEntries(PAGES.map((p) => [p.id, path.resolve(__dirname, htmlFile(p))])),
        // Landing previews: built so they can be looked at, kept out of PAGES so they
        // never reach the sitemap, the sidebar, the catalog or the live landing.
        ...Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((d) => [`preview-${d}`, path.resolve(__dirname, `preview/${d}/index.html`)])),
      },
    },
  },
}));
