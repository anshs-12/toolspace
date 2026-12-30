import { describe, expect, it } from 'vitest';
import { bcryptByteLength, bcryptRounds, hashBcrypt, verifyBcrypt } from './bcryptTool';

describe('bcrypt tool', () => {
  it('hashes and verifies a password', async () => {
    const hash = await hashBcrypt('correct horse', 4);
    expect(hash).toMatch(/^\$2[aby]\$04\$/);
    expect(await verifyBcrypt('correct horse', hash)).toBe(true);
    expect(await verifyBcrypt('wrong horse', hash)).toBe(false);
  });

  it('rejects non-bcrypt hashes and reads the cost', async () => {
    expect(await verifyBcrypt('x', 'not-a-hash')).toBe(false);
    expect(bcryptRounds('$2b$12$abcdefghijklmnopqrstuuVZp6WJ9e6k0e0e0e0e0e0e0e0e0e0e0e')).toBe(12);
    expect(bcryptRounds('nope')).toBeNull();
  });

  it('counts UTF-8 bytes for the 72-byte limit', () => {
    expect(bcryptByteLength('abc')).toBe(3);
    expect(bcryptByteLength('é'.repeat(40))).toBe(80);
  });
});
