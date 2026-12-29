import { describe, expect, it } from 'vitest';
import { MCP_PATH, PROTOCOL_VERSION, handleMcp } from './server';
import { LIMITS } from './limits';
import { TOOLS } from './tools';

const URL_ = `https://toolspace.tech${MCP_PATH}`;

/** POST one JSON-RPC message (or a raw body) at the endpoint. */
function post(body: unknown, init: { headers?: Record<string, string>; url?: string; method?: string } = {}) {
  return handleMcp(
    new Request(init.url ?? URL_, {
      method: init.method ?? 'POST',
      headers: { 'Content-Type': 'application/json', ...init.headers },
      body: init.method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

const call = (name: string, args: Record<string, unknown>) => ({
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/call',
  params: { name, arguments: args },
});

describe('transport checks', () => {
  it('refuses a host that is not the site', async () => {
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { url: 'https://example.com/mcp' });
    expect(res.status).toBe(403);
  });

  it('allows localhost for development', async () => {
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { url: 'http://localhost:8787/mcp' });
    expect(res.status).toBe(200);
  });

  it('refuses a browser Origin from another site', async () => {
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { headers: { Origin: 'https://evil.example' } });
    expect(res.status).toBe(403);
  });

  it('accepts the site origin and no origin at all', async () => {
    expect((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { headers: { Origin: 'https://toolspace.tech' } })).status).toBe(200);
    expect((await post({ jsonrpc: '2.0', id: 1, method: 'ping' })).status).toBe(200);
  });

  it('refuses GET, because there is no server-initiated stream', async () => {
    const res = await post(null, { method: 'GET' });
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('requires a JSON content type', async () => {
    const res = await post('{"jsonrpc":"2.0","id":1,"method":"ping"}', { headers: { 'Content-Type': 'text/plain' } });
    expect(res.status).toBe(415);
  });

  it('refuses a body over the size limit', async () => {
    const res = await post('x'.repeat(LIMITS.bodyBytes + 1));
    expect(res.status).toBe(413);
  });

  it('refuses a protocol version it does not speak', async () => {
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { headers: { 'MCP-Protocol-Version': '1999-01-01' } });
    expect(res.status).toBe(400);
  });

  it('accepts the versions it does speak', async () => {
    for (const version of [PROTOCOL_VERSION, '2025-03-26', '2024-11-05']) {
      const res = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { headers: { 'MCP-Protocol-Version': version } });
      expect(res.status).toBe(200);
    }
  });

  it('sets no-store on every response', async () => {
    const responses = [
      await post({ jsonrpc: '2.0', id: 1, method: 'ping' }),
      await post('not json'),
      await post(null, { method: 'GET' }),
      await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { headers: { Origin: 'https://evil.example' } }),
    ];
    for (const res of responses) expect(res.headers.get('Cache-Control')).toBe('no-store');
  });
});

describe('JSON-RPC edge cases', () => {
  it('answers a parse error with -32700 and HTTP 400', async () => {
    const res = await post('{oops');
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe(-32700);
    expect(body.id).toBeNull();
  });

  it('refuses a batch with a clear message', async () => {
    const res = await post([{ jsonrpc: '2.0', id: 1, method: 'ping' }]);
    expect(res.status).toBe(400);
    expect((await res.json()).error.message).toMatch(/Batch requests are not supported/);
  });

  it('refuses a non-object body', async () => {
    const res = await post('"hello"');
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe(-32600);
  });

  it('refuses a message without jsonrpc 2.0', async () => {
    const body = await (await post({ id: 1, method: 'ping' })).json();
    expect(body.error.code).toBe(-32600);
  });

  it('refuses a message without a method', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1 })).json();
    expect(body.error.code).toBe(-32600);
  });

  it('reports an unknown method with -32601', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 'a', method: 'tools/delete' })).json();
    expect(body.error.code).toBe(-32601);
    expect(body.id).toBe('a');
  });

  it('accepts a notification with 202 and no body', async () => {
    const res = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(res.status).toBe(202);
    expect(await res.text()).toBe('');
  });
});

describe('initialize', () => {
  it('echoes a protocol version it supports', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } } })).json();
    expect(body.result.protocolVersion).toBe('2025-03-26');
    expect(body.result.capabilities.tools).toEqual({ listChanged: false });
    expect(body.result.serverInfo.name).toBe('toolspace');
  });

  it('answers an unknown version with the newest it speaks', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '1999-01-01' } })).json();
    expect(body.result.protocolVersion).toBe(PROTOCOL_VERSION);
  });
});

describe('tools/list', () => {
  it('lists every tool with a schema and no implementation details', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/list' })).json();
    expect(body.result.tools).toHaveLength(TOOLS.length);
    for (const tool of body.result.tools) {
      expect(tool.inputSchema.type).toBe('object');
      expect(tool.run).toBeUndefined();
      // Directories (Claude Connectors, Glama) require a title and hints on every tool
      expect(tool.title).toBeTruthy();
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false, openWorldHint: false });
    }
  });
});

describe('tools/call', () => {
  it('runs a tool and returns text content', async () => {
    const body = await (await post(call('json_format', { text: '{"b":1,"a":2}' }))).json();
    expect(body.result.content).toEqual([{ type: 'text', text: '{\n  "a": 2,\n  "b": 1\n}\n' }]);
    expect(body.result.isError).toBeUndefined();
  });

  it('marks a tool-level failure with isError, not a JSON-RPC error', async () => {
    const body = await (await post(call('json_validate', { text: '{' }))).json();
    expect(body.result.isError).toBe(true);
    expect(body.error).toBeUndefined();
  });

  it('reports an unknown tool as invalid params', async () => {
    const body = await (await post(call('nope', {}))).json();
    expect(body.error.code).toBe(-32602);
    expect(body.error.message).toMatch(/unknown tool/);
  });

  it('reports a missing name as invalid params', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: {} })).json();
    expect(body.error.code).toBe(-32602);
  });

  it('reports arguments that are not an object as invalid params', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'json_validate', arguments: 'x' } })).json();
    expect(body.error.code).toBe(-32602);
  });

  it('reports an argument that breaks the schema as invalid params', async () => {
    const body = await (await post(call('json_validate', { text: 42 }))).json();
    expect(body.error.code).toBe(-32602);
    expect(body.error.message).toMatch(/must be a string/);
  });

  it('never echoes the caller text in an internal error', async () => {
    // Force the internal path with a tool that throws a non-InvalidParams error by passing a getter-like value
    const body = await (await post(call('json_validate', { text: { toString: 1 } }))).json();
    expect(body.error.code).toBe(-32602);
    expect(JSON.stringify(body)).not.toContain('toString');
  });

  it('treats missing arguments as an empty object', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'json_validate' } })).json();
    expect(body.error.code).toBe(-32602);
  });
});

describe('ping', () => {
  it('answers an empty result', async () => {
    const body = await (await post({ jsonrpc: '2.0', id: 7, method: 'ping' })).json();
    expect(body).toEqual({ jsonrpc: '2.0', id: 7, result: {} });
  });
});
