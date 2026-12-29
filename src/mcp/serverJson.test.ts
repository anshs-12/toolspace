import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOOLS } from './tools';

/**
 * server.json is the Official MCP Registry listing metadata (published with
 * mcp-publisher, which proves the tech.toolspace namespace through
 * /.well-known/mcp-registry-auth). Directories and clients read it, so it must
 * keep naming the live endpoint and the real tool count.
 */
describe('server.json, the MCP registry listing', () => {
  const listing = JSON.parse(readFileSync('server.json', 'utf8'));

  it('names this server under the domain namespace the well-known file proves', () => {
    expect(listing.name).toBe('tech.toolspace/toolspace');
    expect(listing.remotes).toEqual([{ type: 'streamable-http', url: 'https://toolspace.tech/mcp' }]);
    expect(listing.repository).toEqual({ url: 'https://github.com/Anshs-12/toolspace', source: 'github' });
  });

  it('keeps the description inside the registry limit, with the real tool count', () => {
    expect(listing.description.length).toBeLessThanOrEqual(100);
    expect(listing.description).toContain(`${TOOLS.length} free developer tools`);
  });
});
