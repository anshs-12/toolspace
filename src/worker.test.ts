import { describe, expect, it } from 'vitest';
import worker, { MCP_REGISTRY_TOKEN } from './worker';
import { SITE_URL } from './site';

const env = { ASSETS: { fetch: async (r: Request) => new Response(`asset ${new URL(r.url).pathname}`) } };

describe('worker', () => {
  it('sends the old workers.dev address to the same path and query on the new domain, permanently', async () => {
    const res = await worker.fetch(new Request('https://diffdrop.anshx12.workers.dev/json-formatter/?a=1&b=two#x'), env);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://toolspace.tech/json-formatter/?a=1&b=two');
    const root = await worker.fetch(new Request('https://diffdrop.anshx12.workers.dev/'), env);
    expect(root.headers.get('location')).toBe('https://toolspace.tech/');
  });

  it('sends plain http on the site host to https, permanently, keeping path and query', async () => {
    const res = await worker.fetch(new Request('http://toolspace.tech/json-formatter/?a=1'), env);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://toolspace.tech/json-formatter/?a=1');
    const local = await worker.fetch(new Request('http://localhost:8787/word-counter/'), env);
    expect(local.status).toBe(200);
  });

  it('serves the site normally on the new domain', async () => {
    const res = await worker.fetch(new Request(`${SITE_URL}/word-counter/`), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset /word-counter/');
  });
});

describe('worker: old section-prefixed tool URLs', () => {
  it('sends a prefixed tool path to the tool itself, permanently, keeping the query', async () => {
    const res = await worker.fetch(new Request(`${SITE_URL}/pdf-tools/merge-pdf/?x=1`), env);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${SITE_URL}/merge-pdf/?x=1`);
  });

  it('covers every section that has a page of its own', async () => {
    const cases: [string, string][] = [
      ['pdf-tools/merge-pdf', 'merge-pdf'],
      ['image-tools/image-compressor', 'image-compressor'],
      ['json-tools/json-formatter', 'json-formatter'],
      ['text-tools/word-counter', 'word-counter'],
      ['encode-tools/base64-encode-decode', 'base64-encode-decode'],
      ['web-tools/robots-txt-generator', 'robots-txt-generator'],
      ['design-tools/color-converter', 'color-converter'],
      ['formatters-tools/sql-formatter', 'sql-formatter'],
      ['audio-tools/audio-to-wav', 'audio-to-wav'],
      ['video-tools/video-to-gif', 'video-to-gif'],
      ['code-tools/regex-tester', 'regex-tester'],
    ];
    for (const [from, to] of cases) {
      const res = await worker.fetch(new Request(`${SITE_URL}/${from}/`), env);
      expect(res.status, from).toBe(301);
      expect(res.headers.get('location'), from).toBe(`${SITE_URL}/${to}/`);
    }
  });

  it('lands in one hop, because the target is a page and not another redirect', async () => {
    const first = await worker.fetch(new Request(`${SITE_URL}/pdf-tools/merge-pdf/`), env);
    const second = await worker.fetch(new Request(first.headers.get('location')!), env);
    expect(second.status).toBe(200);
    expect(second.headers.get('location')).toBeNull();
  });

  it('leaves the section pages themselves alone', async () => {
    for (const section of ['pdf-tools', 'image-tools', 'json-tools', 'code-tools']) {
      const res = await worker.fetch(new Request(`${SITE_URL}/${section}/`), env);
      expect(res.status, section).toBe(200);
      expect(await res.text(), section).toBe(`asset /${section}/`);
    }
  });

  it('does not invent a redirect for a path that is not a page', async () => {
    const res = await worker.fetch(new Request(`${SITE_URL}/pdf-tools/not-a-tool/`), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset /pdf-tools/not-a-tool/');
    const twoSegments = await worker.fetch(new Request(`${SITE_URL}/about/merge-pdf/`), env);
    expect(twoSegments.status).toBe(200);
  });
});

describe('worker: one address per page, and caching by file name', () => {
  it('sends a page path without its trailing slash to the page, permanently, keeping the query', async () => {
    const res = await worker.fetch(new Request(`${SITE_URL}/json-formatter?a=1`), env);
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe(`${SITE_URL}/json-formatter/?a=1`);
    // A path that is not a page is left to the asset layer, which answers 404
    const notAPage = await worker.fetch(new Request(`${SITE_URL}/not-a-page`), env);
    expect(notAPage.status).toBe(200);
    expect(await notAPage.text()).toBe('asset /not-a-page');
  });

  it('sends a page opened by its file name to the page address, permanently, keeping the query', async () => {
    const root = await worker.fetch(new Request(`${SITE_URL}/index.html?x=1`), env);
    expect(root.status).toBe(308);
    expect(root.headers.get('location')).toBe(`${SITE_URL}/?x=1`);
    const page = await worker.fetch(new Request(`${SITE_URL}/json-formatter/index.html`), env);
    expect(page.status).toBe(308);
    expect(page.headers.get('location')).toBe(`${SITE_URL}/json-formatter/`);
  });

  it('collapses a repeated slash in a page path, and leaves an unknown path to the asset layer', async () => {
    const res = await worker.fetch(new Request(`${SITE_URL}//json-formatter/`), env);
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe(`${SITE_URL}/json-formatter/`);
    const unknown = await worker.fetch(new Request(`${SITE_URL}//not-a-page/`), env);
    expect(unknown.status).toBe(200);
    expect(await unknown.text()).toBe('asset //not-a-page/');
  });

  it('sends a POST to the MCP endpoint itself, never a redirect, and still sends a reader to the page', async () => {
    const call = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
    const post = await worker.fetch(
      new Request(`${SITE_URL}/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: call }),
      env,
    );
    expect(post.status).not.toBe(308);
    expect(post.status).not.toBe(405);
    // A browser reading the page is still sent to /mcp/, which is where the page lives
    const read = await worker.fetch(new Request(`${SITE_URL}/mcp`), env);
    expect(read.status).toBe(308);
    expect(read.headers.get('location')).toBe(`${SITE_URL}/mcp/`);
  });

  it('keeps content-hashed build files and versioned media instead of revalidating them', async () => {
    const js = await worker.fetch(new Request(`${SITE_URL}/assets/main-kNUAAkD2.js`), env);
    expect(js.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    const card = await worker.fetch(new Request(`${SITE_URL}/og/json-formatter.png`), env);
    expect(card.headers.get('Cache-Control')).toBe('public, max-age=2592000');
    // A file whose name outlives its content keeps the asset layer's own policy
    const theme = await worker.fetch(new Request(`${SITE_URL}/theme-init.js`), env);
    expect(theme.headers.get('Cache-Control')).toBeNull();
  });
});

describe('worker: MCP registry token', () => {
  it('serves the token as plain text, not a download, with the exact bytes', async () => {
    const withFile = { ASSETS: { fetch: async () => new Response(MCP_REGISTRY_TOKEN, { headers: { 'Content-Type': 'application/octet-stream' } }) } };
    const res = await worker.fetch(new Request(`${SITE_URL}/.well-known/mcp-registry-auth`), withFile);
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(res.headers.get('Content-Disposition')).toBeNull();
    expect(await res.text()).toBe('v=MCPv1; k=ed25519; p=MMqAPqnOXqk4s/OyAwkKq6l93RLC7lfxpc0Jsut/eLU=\n');
  });

  it('answers the same when the asset layer cannot serve the dot-directory', async () => {
    const noAssets = { ASSETS: { fetch: async () => new Response('nope', { status: 404 }) } };
    const res = await worker.fetch(new Request(`${SITE_URL}/.well-known/mcp-registry-auth`), noAssets);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(MCP_REGISTRY_TOKEN);
  });

  it('keeps the file in public/ and the constant identical', async () => {
    const { readFileSync } = await import('node:fs');
    const onDisk = readFileSync('public/.well-known/mcp-registry-auth', 'utf8');
    expect(onDisk).toBe(MCP_REGISTRY_TOKEN);
    expect(onDisk.endsWith('\n')).toBe(true);
    expect(onDisk.trimEnd().includes('\n')).toBe(false);
  });
});

describe('worker: markdown for agents', () => {
  const MD = `# JSON formatter\n\n> x\n\nCanonical: ${SITE_URL}/json-formatter/\nLast updated: 2026-10-26\n\nBody\n`;
  const files: Record<string, [string, string]> = {
    '/json-formatter/': ['<!doctype html><title>JSON formatter</title>', 'text/html'],
    '/_md/json-formatter.md': [MD, 'text/markdown'],
    '/_md/index.md': ['# Home\n', 'text/markdown'],
    '/_md/_catalog.json': ['{"pages":[]}', 'application/json'],
    '/llms.txt': ['# toolspace\n', 'text/plain'],
  };
  const assets = {
    ASSETS: {
      fetch: async (r: Request) => {
        const f = files[new URL(r.url).pathname];
        return f ? new Response(f[0], { headers: { 'Content-Type': f[1] } }) : new Response('<h1>404</h1>', { status: 404, headers: { 'Content-Type': 'text/html' } });
      },
    },
  };
  const get = (path: string, init?: RequestInit) => worker.fetch(new Request(`${SITE_URL}${path}`, init), assets);

  it('serves a page as markdown by .md suffix, with its headers', async () => {
    const res = await get('/json-formatter.md');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, follow');
    expect(res.headers.get('Content-Location')).toBe(`${SITE_URL}/json-formatter/`);
    expect(res.headers.get('X-Markdown-Tokens')).toBe(String(Math.ceil(MD.length / 4)));
    expect(res.headers.get('Last-Modified')).toBe('Mon, 26 Oct 2026 00:00:00 GMT');
    expect(await res.text()).toBe(MD);
    expect(await (await get('/index.md')).text()).toBe('# Home\n');
  });

  it('negotiates markdown only when asked for above HTML', async () => {
    const md = await get('/json-formatter/', { headers: { Accept: 'text/markdown' } });
    expect(md.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(md.headers.get('Vary')).toBe('Accept');
    for (const accept of ['*/*', 'text/html', 'text/markdown, text/html']) {
      const html = await get('/json-formatter/', { headers: { Accept: accept } });
      expect(html.headers.get('Content-Type'), accept).toBe('text/html');
      expect(html.headers.get('Vary')).toBe('Accept');
      expect(html.headers.get('Link')).toContain(`<${SITE_URL}/llms.txt>; rel="describedby"`);
      // and the same page as markdown, for an agent that reads headers only
      expect(html.headers.get('Link')).toContain(`<${SITE_URL}/json-formatter.md>; rel="alternate"; type="text/markdown"`);
    }
    // No Accept header at all: HTML
    expect((await get('/json-formatter/')).headers.get('Content-Type')).toBe('text/html');
    // Only listed pages are negotiated
    expect((await get('/llms.txt', { headers: { Accept: 'text/markdown' } })).headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  });

  it('serves /api/md, the catalog, HEAD and OPTIONS', async () => {
    expect(await (await get('/api/md/json-formatter')).text()).toBe(MD);
    const catalog = await get('/api/md/_catalog');
    expect(catalog.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
    expect(catalog.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const head = await get('/json-formatter.md', { method: 'HEAD' });
    expect(head.headers.get('X-Markdown-Tokens')).toBeTruthy();
    expect(await head.text()).toBe('');
    const options = await get('/json-formatter.md', { method: 'OPTIONS' });
    expect(options.status).toBe(204);
    expect(options.headers.get('Access-Control-Allow-Methods')).toBe('GET, HEAD, OPTIONS');
  });

  it('answers unknown pages with a markdown 404, never HTML', async () => {
    for (const path of ['/does-not-exist.md', '/api/md/nope', '/secret.md']) {
      const res = await get(path);
      expect(res.status, path).toBe(404);
      expect(res.headers.get('Content-Type'), path).toBe('text/markdown; charset=utf-8');
      expect(await res.text()).toMatch(/^# Not found/);
    }
    // A listed page whose markdown file is missing is also a markdown 404
    expect((await get('/word-counter.md')).status).toBe(404);
  });

  it('serves the agent files as plain text with CORS', async () => {
    const res = await get('/llms.txt');
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });
});

describe('worker: tic tac toe socket', () => {
  const path = `${SITE_URL}/tic-tac-toe/socket`;
  const browser = (origin = SITE_URL) => new Request(path, { headers: { Origin: origin, Upgrade: 'websocket', Cookie: 'local=value', 'CF-IPCountry': 'GB' } });
  it('rejects plain HTTP and cross-origin upgrades', async () => {
    expect((await worker.fetch(new Request(path), env)).status).toBe(426);
    expect((await worker.fetch(browser('https://other.example'), env)).status).toBe(403);
    expect((await worker.fetch(browser(), env)).status).toBe(503);
  });
  it('opts game HTML out of Cloudflare response transformations, without changing other pages', async () => {
    const pages = { ASSETS: { fetch: async () => new Response('<title>test</title>', { headers: { 'Content-Type': 'text/html' } }) } };
    expect((await worker.fetch(new Request(`${SITE_URL}/tic-tac-toe/`), pages)).headers.get('cache-control')).toBe('public, no-transform');
    expect((await worker.fetch(new Request(`${SITE_URL}/`), pages)).headers.get('cache-control')).toBeNull();
  });
  it('passes the edge country code without cookies or other client headers', async () => {
    const req = browser();
    Object.assign(req, { cf: { country: 'IN', city: 'test' } });
    const result = await worker.fetch(req, { ...env, TIC_TAC_TOE: {
      idFromName: name => name,
      get: () => ({ fetch: async (internal: Request) => new Response(JSON.stringify([...internal.headers])) }),
    } });
    expect(await result.json()).toEqual([['upgrade', 'websocket'], ['x-game-country', 'IN']]);
  });
  it('opens a read-only presence connection without forwarding the visitor country or cookies', async () => {
    const req = new Request(`${SITE_URL}/tic-tac-toe/presence`, { headers: { Origin: SITE_URL, Upgrade: 'websocket', Cookie: 'local=value' } });
    Object.assign(req, { cf: { country: 'IN' } });
    const result = await worker.fetch(req, { ...env, TIC_TAC_TOE: {
      idFromName: name => name,
      get: () => ({ fetch: async (internal: Request) => new Response(JSON.stringify({ path: new URL(internal.url).pathname, headers: [...internal.headers] })) }),
    } });
    expect(await result.json()).toEqual({ path: '/tic-tac-toe/presence', headers: [['upgrade', 'websocket']] });
  });
});
