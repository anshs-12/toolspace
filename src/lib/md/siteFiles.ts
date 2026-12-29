/**
 * Site files for AI agents and crawlers, generated at build time (see
 * prerender() in vite.config.ts) so they never go stale:
 *   /llms.txt       what the site is and where everything is (llmstxt.org)
 *   /llms-full.txt  core pages and guides in full, plus an index of per-section files
 *   /llms-full-<section>.txt  one tool group's pages as markdown
 *   /ai.txt         how the content may be used (ai-txt spec v1.1.1)
 *   /mcp.txt        the MCP endpoint on its own: how to connect and every tool's arguments
 *   /robots.txt     crawler rules
 *   /_md/…          the markdown version of each page, served by the worker
 * robots.txt, llms.txt and ai.txt describe the same site: keep them in sync
 * (they're all built here from src/site.ts).
 */
import { CONTACT_EMAIL, PAGES, REPO_URL, SITE_IDENTITY, SITE_NAME, SITE_URL, pageById, type PageId } from '@/site';
import { TOOL_ONLY_GROUPS } from '@/components/ToolShell';
import { LIMITS } from '@/mcp/limits';
import { MCP_PATH } from '@/mcp/server';
import { TOOLS } from '@/mcp/tools';
import { changelogFeed } from '@/lib/changelog';
import { link } from './format';
import { compactMarkdown, listMarkdownRoutes, renderMarkdown } from './registry';
import { CATALOG_PATH, markdownFile, markdownPath } from './negotiate';

/** The site in a few sentences, shared by llms.txt, llms-full.txt and ai.txt. */
/** The one sentence from src/site.ts, so llms.txt, ai.txt and the footer cannot drift apart. */
export const SITE_DESCRIPTION = SITE_IDENTITY;

/** Paths kept out of crawling for everyone: the build's internal copies of the markdown (use the .md URLs instead). */
export const PRIVATE_PATHS = ['/_md/'];

/** Crawlers named in robots.txt, all allowed. Anything else falls under "User-agent: *", which is also allowed. */
const SEARCH_ENGINES = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot', 'Amazonbot'];
const SEARCH_CRAWLERS = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'meta-externalagent'];
const TRAINING_CRAWLERS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider'];

const mdLink = (id: PageId, text = pageById(id).name) => `- ${link(text, markdownPath(pageById(id).path))}: ${pageById(id).blurb}`;

export function robotsTxt(): string {
  const rules = ['Allow: /', `Allow: ${MCP_PATH}`, ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`)].join('\n');
  return `# robots.txt for ${SITE_NAME}. Keep in sync with /llms.txt and /ai.txt (all generated from src/site.ts).
# For AI agents: a guide to the site is at ${SITE_URL}/llms.txt, full content by section from ${SITE_URL}/llms-full.txt,
# the MCP endpoint and its tools at ${SITE_URL}/mcp.txt, and the content usage policy at ${SITE_URL}/ai.txt. Any page is also available as markdown by adding .md to its URL.
# The MCP endpoint at ${SITE_URL}${MCP_PATH} is allowed for crawlers and agents too, and is named in every group below.

User-agent: *
${rules}

# Search engine crawlers: allowed, so the pages can be indexed and ranked
${SEARCH_ENGINES.map((b) => `User-agent: ${b}`).join('\n')}
${rules}

# AI search and user-fetch crawlers: allowed, so answer engines can cite these pages
${SEARCH_CRAWLERS.map((b) => `User-agent: ${b}`).join('\n')}
${rules}

# AI training crawlers: allowed
${TRAINING_CRAWLERS.map((b) => `User-agent: ${b}`).join('\n')}
${rules}

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

/**
 * The MCP endpoint (/mcp, src/mcp/server.ts) as llms.txt and llms-full.txt
 * describe it: the URL, the transport, one line per tool and one call example.
 * The tool list comes from the server's own registry, so it cannot drift from
 * what tools/list actually publishes.
 */
export function mcpSection(): string {
  const tools = TOOLS.map((t) => `- ${t.name}: ${t.description}`).join('\n');
  return `## MCP endpoint
An AI agent can call these tools directly, without opening the site: ${SITE_URL}${MCP_PATH} speaks the Model Context Protocol over Streamable HTTP. It is stateless, so POST one JSON-RPC 2.0 message (initialize, tools/list or tools/call) with Content-Type: application/json and read the JSON-RPC answer from the same response. GET is refused, there is no session id, no server-sent stream and no key or account needed, and every response is Cache-Control: no-store. Each tool is bounded: at most ${LIMITS.textChars.toLocaleString('en-US')} characters of input and ${LIMITS.outputChars.toLocaleString('en-US')} of output.

${tools}

Tools whose description says they run in the browser are handoff entries: they need a key, a password or a file, so /mcp does not process them. Handoff tools take no arguments; calling one returns the link to the page that does the work on the visitor's device, and nothing is read, used or stored.

To add it to a client: Claude Code takes one command, \`claude mcp add --transport http toolspace ${SITE_URL}${MCP_PATH}\`. Cursor takes an entry in ~/.cursor/mcp.json (or .cursor/mcp.json in a project): {"mcpServers": {"toolspace": {"url": "${SITE_URL}${MCP_PATH}"}}}. VS Code takes an entry in .vscode/mcp.json: {"servers": {"toolspace": {"type": "http", "url": "${SITE_URL}${MCP_PATH}"}}}, or the MCP: Add Server command with HTTP and the same URL. A client that only launches a local command, such as Claude Desktop, reaches the same endpoint through a small bridge: npx mcp-remote ${SITE_URL}${MCP_PATH}. The page at ${SITE_URL}/mcp/ walks through connecting each client and one worked call.

One call, Base64-decoding aGVsbG8= to "hello":
curl -s ${SITE_URL}${MCP_PATH} -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"base64_decode","arguments":{"text":"aGVsbG8="}}}'
That answers {"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"hello"}]}}.

This endpoint is the one place where text leaves the visitor's browser: it is processed for that one request, and toolspace does not store or log it. Each call is counted as the tool name, whether it worked and a duration bucket, with no input, output or caller details.
`;
}

/** One argument of a tool, as a line of mcp.txt. */
function argLine(name: string, schema: Record<string, unknown>, required: boolean): string {
  const type = Array.isArray(schema.enum) ? (schema.enum as unknown[]).map((v) => JSON.stringify(v)).join(' | ') : String(schema.type ?? 'any');
  const extra = [required ? 'required' : 'optional', schema.default !== undefined ? `default ${JSON.stringify(schema.default)}` : ''].filter(Boolean).join(', ');
  return `    - ${name} (${type}; ${extra})${schema.description ? `: ${String(schema.description)}` : ''}`;
}

/**
 * /mcp.txt: the MCP endpoint for an agent that only wants to call tools. How to
 * connect, then every tool with its arguments, read from the server's own
 * registry so it always matches what tools/list publishes.
 */
export function mcpTxt(today: string): string {
  const tools = TOOLS.map((t) => {
    const props = (t.inputSchema.properties ?? {}) as Record<string, Record<string, unknown>>;
    const required = new Set((t.inputSchema.required ?? []) as string[]);
    const args = Object.entries(props).map(([name, schema]) => argLine(name, schema, required.has(name)));
    const where = t.handoff ? ' [runs in the browser: returns the page link, takes no input]' : '';
    return `- ${t.name}: ${t.title}${where}
  ${t.description}${args.length ? `
  Arguments:
${args.join('\n')}` : '\n  Arguments: none'}`;
  }).join('\n\n');
  return `# ${SITE_NAME} MCP server
# What an AI agent needs to call ${SITE_NAME}'s tools over the Model Context Protocol.
# Generated from the server's tool registry (src/mcp/tools.ts); the site itself is described in ${SITE_URL}/llms.txt.

Endpoint: ${SITE_URL}${MCP_PATH}
Transport: Streamable HTTP, stateless. POST one JSON-RPC 2.0 message per request with Content-Type: application/json.
Methods: initialize, tools/list, tools/call
Auth: none. No key, account or session id.
Limits: ${LIMITS.textChars.toLocaleString('en-US')} characters of input, ${LIMITS.outputChars.toLocaleString('en-US')} of output, per call.
Privacy: input is processed for that one request and never stored or logged. Each call is counted only as tool name, ok or fail and a duration bucket.

## Connect
- Clients that take a URL: add ${SITE_URL}${MCP_PATH} as a remote (Streamable HTTP) MCP server.
- Claude Code: claude mcp add --transport http toolspace ${SITE_URL}${MCP_PATH}
- Cursor (~/.cursor/mcp.json, or .cursor/mcp.json in a project): {"mcpServers": {"toolspace": {"url": "${SITE_URL}${MCP_PATH}"}}}
- VS Code (.vscode/mcp.json, or the MCP: Add Server command with HTTP): {"servers": {"toolspace": {"type": "http", "url": "${SITE_URL}${MCP_PATH}"}}}
- Clients that only launch a local command (for example Claude Desktop): npx mcp-remote ${SITE_URL}${MCP_PATH}
- Step-by-step setup: ${SITE_URL}/mcp/

## Example
curl -s ${SITE_URL}${MCP_PATH} -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"base64_decode","arguments":{"text":"aGVsbG8="}}}'
-> {"jsonrpc":"2.0","id":1,"result":{"content":[{"type":"text","text":"hello"}]}}

## Tools
${tools}

## More
- Site guide for agents: ${SITE_URL}/llms.txt
- Usage policy: ${SITE_URL}/ai.txt
- Source: ${REPO_URL}
- Contact: ${CONTACT_EMAIL}

Last updated: ${today}
`;
}

export function llmsTxt(): string {
  const guides: PageId[] = ['guide-compare-json', 'guide-json-to-csv', 'guide-compare-files', 'guide-json-errors', 'guide-pdf-tools', 'guide-safe-paste', 'guide-redact-pdf', 'guide-json-errors-list', 'guide-upload-limits', 'guide-diffchecker', 'guide-it-tools', 'guide-vs-diffchecker', 'guide-ilovepdf', 'guide-sejda', 'guide-pdf24', 'mcp', 'changelog'];
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is free to use with no account or limits on the core tools (an optional Pro pass is planned; see /pricing/), and MIT licensed (source: ${REPO_URL}). It is for developers and anyone who works with text, data or code. Each tool is a page that does its work in the visitor's browser. Contact: ${CONTACT_EMAIL}. Every link below is the markdown version of a page; drop the .md for the HTML page.

<!-- Keep in sync with /robots.txt and /ai.txt (all generated from src/site.ts). -->

## Core pages
${mdLink('home', 'Home')}
${mdLink('about', 'About')}
${mdLink('mcp', 'MCP server')}
${mdLink('tic-tac-toe', 'Tic tac toe (online game)')}
${mdLink('contact', 'Contact')}
${mdLink('pricing', 'Pricing')}
${mdLink('privacy', 'Privacy policy')}
${mdLink('refund', 'Refund policy')}
${mdLink('terms', 'Terms of use')}
${mdLink('changelog', 'Changelog')}

## Guides
${guides.map((id) => mdLink(id)).join('\n')}

## Sections
${(['pdf-tools', 'image-tools', 'web-tools', 'json-tools', 'text-tools', 'encode-tools', 'formatters-tools', 'design-tools', 'audio-tools', 'video-tools', 'code-tools', 'generate-tools'] as PageId[]).map((id) => mdLink(id)).join('\n')}

${TOOL_ONLY_GROUPS.map((g) => `## Tools: ${g.label}\n${g.ids.map((id) => mdLink(id)).join('\n')}`).join('\n\n')}

${mcpSection()}
## Machine-readable
- [MCP endpoint](${SITE_URL}${MCP_PATH}): the tools above, callable by an AI agent over Streamable HTTP
- [Full content](${SITE_URL}/llms-full.txt): core pages and guides as markdown, with an index of per-section files (llms-full-<section>.txt) holding every tool page
- [Markdown catalog](${SITE_URL}${CATALOG_PATH}): every page with its HTML and markdown URL, as JSON
- [Sitemap](${SITE_URL}/sitemap.xml): every HTML page
- [MCP guide](${SITE_URL}/mcp.txt): the MCP endpoint on its own, with every tool's arguments
- [AI usage policy](${SITE_URL}/ai.txt): how the content may be used and cited

## Optional
- [Source code](${REPO_URL}): the whole site, MIT licensed
- [Report a bug or request a tool](${REPO_URL}/issues)
`;
}

/** Core and guide pages, carried in full by llms-full.txt itself. */
const FULL_CORE: PageId[] = ['home', 'tic-tac-toe', 'pdf-tools', 'image-tools', 'web-tools', 'json-tools', 'text-tools', 'encode-tools', 'formatters-tools', 'design-tools', 'audio-tools', 'video-tools', 'code-tools', 'generate-tools', 'about', 'contact', 'pricing', 'privacy', 'terms', 'refund', 'guide-compare-json', 'guide-json-to-csv', 'guide-compare-files', 'guide-json-errors', 'guide-pdf-tools', 'guide-safe-paste', 'guide-redact-pdf', 'guide-json-errors-list', 'guide-upload-limits', 'guide-diffchecker', 'guide-it-tools', 'guide-vs-diffchecker', 'guide-ilovepdf', 'guide-sejda', 'guide-pdf24', 'mcp', 'changelog'];

/**
 * A guardrail, not a target: past this a single file stops being something an
 * agent reads in one go. The full content split by section on 29 December 2026
 * when it reached this size; every generated llms-full file stays under it.
 */
export const LLMS_FULL_LIMIT = 520_000;

/** The per-section full-content files: one per tool group, e.g. llms-full-pdf.txt. */
export function llmsFullSections(today: string): Record<string, string> {
  const files: Record<string, string> = {};
  for (const group of TOOL_ONLY_GROUPS) {
    const parts = group.ids.map((id) => `<!-- source: ${SITE_URL}${pageById(id).path} -->\n${compactMarkdown(id, today)}`);
    files[`llms-full-${group.label.toLowerCase()}.txt`] =
      `# ${SITE_NAME} - full content: ${group.label} tools\n\n> ${SITE_DESCRIPTION}\n\nGenerated: ${today}\nPages: the ${group.label} tools (${parts.length}); the index of every section is at ${SITE_URL}/llms-full.txt.\nEvery tool page is an interactive tool that runs in the browser at its canonical URL; nothing typed into it is uploaded.\n\n---\n${parts.join('\n---\n')}`;
  }
  return files;
}

export function llmsFullTxt(today: string): string {
  const sections = llmsFullSections(today);
  const core = FULL_CORE.map((id) => `<!-- source: ${SITE_URL}${pageById(id).path} -->\n${compactMarkdown(id, today)}`);
  const index = TOOL_ONLY_GROUPS.map(
    (g) => `- [${g.label} tools](${SITE_URL}/llms-full-${g.label.toLowerCase()}.txt): ${g.ids.length} pages, ${sections[`llms-full-${g.label.toLowerCase()}.txt`]!.length.toLocaleString('en-US')} characters`,
  ).join('\n');
  return `# ${SITE_NAME} - full content\n\n> ${SITE_DESCRIPTION}\n\nGenerated: ${today}\nPages: the core pages and guides below in full, and every tool page in the per-section files listed next; the list with descriptions is at ${SITE_URL}/llms.txt.\nEvery tool page is an interactive tool that runs in the browser at its canonical URL; nothing typed into it is uploaded.\n\n## Full content by section\n${index}\n\n---\n${mcpSection()}\n---\n${core.join('\n---\n')}`;
}

export function aiTxt(today: string): string {
  return `# ai.txt for ${SITE_NAME} (ai-txt spec v1.1.1)
# Keep in sync with /robots.txt and /llms.txt (all generated from src/site.ts).

[identity]
name: ${SITE_NAME}
url: ${SITE_URL}/
description: ${SITE_DESCRIPTION}
contact: ${CONTACT_EMAIL}
source: ${REPO_URL}
license: MIT (source code)

[permissions]
summarise: allowed
quote: allowed, with attribution
cite: allowed
index: allowed, for search and for answers
train: allowed

[restrictions]
fabricated-quotes: not allowed; quote the pages as written
fake-reviews: not allowed; ${SITE_NAME} publishes no reviews or ratings, so none may be attributed to it
misattribution: do not present this content as your own
user-data: none to use; on the site's pages tool input stays in the visitor's browser and is never sent to the site or to analytics, and text posted to the MCP endpoint is processed for that one request and never stored

[attribution]
format: ${SITE_NAME} (canonical page URL), for example: ${SITE_NAME} (${SITE_URL}/json-formatter/)
link: cite the HTML page, not its .md version

[mcp]
endpoint: ${SITE_URL}${MCP_PATH}
transport: Model Context Protocol over Streamable HTTP; stateless, one JSON-RPC 2.0 message per POST, no session id or server-sent stream, no key or account
tools: ${TOOLS.map((t) => t.name).join(', ')} (with their arguments in /mcp.txt)
guide: ${SITE_URL}/mcp.txt
counting: each call is counted as tool name, ok or fail and a duration bucket, with no input, output or caller details

[scope]
include: / (including the MCP endpoint at ${MCP_PATH})
exclude: ${PRIVATE_PATHS.join(', ')}
markdown: add .md to any page URL (${SITE_URL}/index.md for the home page), or send Accept: text/markdown

[contact]
email: ${CONTACT_EMAIL}
issues: ${REPO_URL}/issues

Last updated: ${today}
`;
}

/** /api/md/_catalog: every page with its HTML and markdown URLs. */
export function catalogJson(): string {
  return `${JSON.stringify({ site: SITE_NAME, url: `${SITE_URL}/`, pages: listMarkdownRoutes() }, null, 2)}\n`;
}

/**
 * Every generated file, keyed by its path in the build output.
 */
export function siteFiles(today: string): Record<string, string> {
  const files: Record<string, string> = {
    'robots.txt': robotsTxt(),
    'llms.txt': llmsTxt(),
    'llms-full.txt': llmsFullTxt(today),
    ...llmsFullSections(today),
    'ai.txt': aiTxt(today),
    'mcp.txt': mcpTxt(today),
    '_md/_catalog.json': catalogJson(),
    'changelog/feed.xml': changelogFeed(),
  };
  for (const p of PAGES) files[markdownFile(p.path).slice(1)] = renderMarkdown(p.id, today);
  return files;
}
