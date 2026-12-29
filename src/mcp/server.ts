/**
 * A stateless Model Context Protocol endpoint at /mcp, served by the same
 * Worker as the site. Streamable HTTP, JSON responses, no sessions: every
 * request carries everything needed, so nothing is stored between calls.
 *
 * What it does not do, on purpose: no storage or cache bindings, no logging
 * (no console output at all), no request identifiers, no cookies, no
 * server-initiated stream (GET is refused), and no CORS for other origins.
 * Every response is Cache-Control: no-store.
 */
import { SITE_URL } from '../site';
import { type CounterEnv, countToolCall } from './counter';
import { type UsageDb, recordUsage } from './usage';
import { LIMITS } from './limits';
import { InvalidParams, TOOLS, isArgs, toolByName } from './tools';

export const MCP_PATH = '/mcp';

/** The newest protocol version this server speaks; the client's own version is echoed when it is one we know. */
export const PROTOCOL_VERSION = '2025-06-18';
const SUPPORTED_VERSIONS = [PROTOCOL_VERSION, '2025-03-26', '2024-11-05'];

/**
 * How clients and directories present this server. `title`, `websiteUrl` and
 * `icons` are the optional display fields of the protocol's Implementation
 * type; the icon is the site's own 512px mark, served from the same domain.
 */
const SERVER_INFO = {
  name: 'toolspace',
  title: 'toolspace - free developer tools',
  version: '1.0.0',
  websiteUrl: `${SITE_URL}/mcp/`,
  icons: [{ src: `${SITE_URL}/icon-512.png`, mimeType: 'image/png', sizes: ['512x512'] }],
} as const;

const INSTRUCTIONS =
  'toolspace runs developer tools in the browser. These MCP tools do the same work on the server, with the same code ' +
  'the pages use: JSON, encoding, text and other conversions. Tools that need a key, a password or a file only hand ' +
  'back the page that does the work on the visitor\'s device. ' +
  'Inputs are processed in memory for this request only and are not stored or logged. ' +
  'Each tool call is counted (which tool, whether it worked, and how long it took) with no input, output or caller details.';

/** What the MCP layer may use from the Worker's environment. */
export interface McpEnv extends CounterEnv {
  /** D1 database behind /stats (src/mcp/stats.ts); absent until it exists. */
  USAGE_DB?: UsageDb;
}

/** The Worker's execution context, as far as counting needs it. */
export interface Waiter {
  waitUntil(promise: Promise<unknown>): void;
}

const SITE_HOST = new URL(SITE_URL).hostname;
const SITE_ORIGIN = new URL(SITE_URL).origin;
/** Local development only: `wrangler dev` serves the same Worker on these hosts. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

const JSON_TYPE = 'application/json; charset=utf-8';

type JsonRpcId = string | number | null;

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: unknown;
  method?: unknown;
  params?: unknown;
}

/** A JSON-RPC error object, which is also what every refused request returns. */
function errorBody(id: JsonRpcId, code: number, message: string) {
  return { jsonrpc: '2.0' as const, id, error: { code, message } };
}

function resultBody(id: JsonRpcId, result: unknown) {
  return { jsonrpc: '2.0' as const, id, result };
}

/** Every response goes through here, so no-store and the content type can't be forgotten. */
function jsonResponse(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': JSON_TYPE, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}

/** A request that never reached the JSON-RPC layer: refused with an HTTP status. */
function refuse(status: number, message: string, extra: Record<string, string> = {}): Response {
  return jsonResponse(errorBody(null, -32600, message), status, extra);
}

function isAllowedHost(hostname: string): boolean {
  return hostname === SITE_HOST || LOCAL_HOSTS.has(hostname);
}

/**
 * Browsers always send Origin; a request from a page on another site must not
 * be able to use this endpoint with the visitor's network position. Native MCP
 * clients send no Origin at all, and local development sends a localhost one.
 */
function isAllowedOrigin(origin: string): boolean {
  if (origin === SITE_ORIGIN) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
}

function idOf(message: JsonRpcRequest): JsonRpcId {
  const { id } = message;
  if (typeof id === 'string' || typeof id === 'number') return id;
  return null;
}

/**
 * Count one call, twice over and never in the caller's way: the Analytics Engine
 * point is written inline (it can't throw), and the D1 row is handed to
 * waitUntil so it lands after the answer and can never delay or break it.
 */
function record(env: McpEnv | undefined, ctx: Waiter | undefined, tool: string, ok: boolean, durationMs: number): void {
  countToolCall(env, tool, ok, durationMs);
  try {
    if (env?.USAGE_DB && ctx) ctx.waitUntil(recordUsage(env.USAGE_DB, tool, ok, durationMs));
  } catch {
    // Counting is optional; the answer is not.
  }
}

/** One JSON-RPC message, already parsed and known to be a single object. */
function dispatch(message: JsonRpcRequest, env?: McpEnv, ctx?: Waiter): Response {
  const id = idOf(message);
  const isNotification = !('id' in message);
  if (message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return jsonResponse(errorBody(id, -32600, 'Invalid request: expected a JSON-RPC 2.0 object with a method'));
  }
  const method = message.method;
  const params = isArgs(message.params) ? message.params : {};

  // Notifications (no id) are accepted and answered with 202 and no body, as the transport requires.
  if (isNotification) {
    return new Response(null, { status: 202, headers: { 'Cache-Control': 'no-store' } });
  }

  switch (method) {
    case 'initialize': {
      const asked = params.protocolVersion;
      const version = typeof asked === 'string' && SUPPORTED_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSION;
      return jsonResponse(
        resultBody(id, {
          protocolVersion: version,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions: INSTRUCTIONS,
        }),
      );
    }
    case 'ping':
      return jsonResponse(resultBody(id, {}));
    case 'tools/list':
      return jsonResponse(
        resultBody(id, {
          tools: TOOLS.map((tool) => ({
            name: tool.name,
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            annotations: {
              title: tool.title,
              readOnlyHint: true,
              destructiveHint: false,
              idempotentHint: true,
              openWorldHint: false,
              ...tool.annotations,
            },
          })),
        }),
      );
    case 'tools/call': {
      const name = params.name;
      if (typeof name !== 'string') return jsonResponse(errorBody(id, -32602, 'Invalid params: "name" must be a tool name'));
      const tool = toolByName(name);
      if (!tool) return jsonResponse(errorBody(id, -32602, `Invalid params: unknown tool "${name}"`));
      const args = params.arguments === undefined ? {} : params.arguments;
      if (!isArgs(args)) return jsonResponse(errorBody(id, -32602, 'Invalid params: "arguments" must be an object'));
      const started = performance.now();
      try {
        const result = tool.run(args);
        record(env, ctx, tool.name, !result.isError, performance.now() - started);
        return jsonResponse(
          resultBody(id, {
            content: [{ type: 'text', text: result.text }],
            ...(result.isError ? { isError: true } : {}),
          }),
        );
      } catch (error) {
        record(env, ctx, tool.name, false, performance.now() - started);
        if (error instanceof InvalidParams) return jsonResponse(errorBody(id, -32602, `Invalid params: ${error.message}`));
        // Never echo an internal error's message: it can carry the caller's own input back out.
        return jsonResponse(errorBody(id, -32603, 'Internal error while running the tool'));
      }
    }
    default:
      return jsonResponse(errorBody(id, -32601, `Method not found: ${method}`));
  }
}

/**
 * The /mcp handler: transport checks first (host, origin, method, content type,
 * body size), then JSON-RPC. Stateless throughout, so any Worker instance can
 * answer any request.
 */
export async function handleMcp(request: Request, env?: McpEnv, ctx?: Waiter): Promise<Response> {
  const url = new URL(request.url);
  if (!isAllowedHost(url.hostname)) return refuse(403, 'Host not allowed');

  const origin = request.headers.get('Origin');
  if (origin !== null && !isAllowedOrigin(origin)) return refuse(403, 'Origin not allowed');

  if (request.method !== 'POST') return refuse(405, 'Only POST is supported: this endpoint has no server-initiated stream', { Allow: 'POST' });

  const contentType = (request.headers.get('Content-Type') ?? '').split(';')[0]!.trim().toLowerCase();
  if (contentType !== 'application/json') return refuse(415, 'Content-Type must be application/json');

  // After initialize, clients send the version they agreed on; refuse one we don't speak.
  const declared = request.headers.get('MCP-Protocol-Version');
  if (declared !== null && !SUPPORTED_VERSIONS.includes(declared)) {
    return refuse(400, `Unsupported MCP-Protocol-Version: ${declared}`);
  }

  const body = await request.text();
  if (body.length > LIMITS.bodyBytes) return refuse(413, `Request body is over the ${LIMITS.bodyBytes} byte limit`);

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return jsonResponse(errorBody(null, -32700, 'Parse error: the body is not JSON'), 400);
  }
  if (Array.isArray(payload)) return refuse(400, 'Batch requests are not supported: send one JSON-RPC message per request');
  if (!isArgs(payload)) return refuse(400, 'Invalid request: expected a JSON-RPC object');

  return dispatch(payload as JsonRpcRequest, env, ctx);
}
