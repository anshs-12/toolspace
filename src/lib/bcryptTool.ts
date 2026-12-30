import bcrypt from 'bcryptjs';

/** bcrypt only uses the first 72 bytes of a password; longer input is silently cut by the algorithm. */
export const BCRYPT_MAX_BYTES = 72;

export function bcryptByteLength(password: string): number {
  return new TextEncoder().encode(password).length;
}

export async function hashBcrypt(password: string, rounds: number): Promise<string> {
  const cost = Math.min(14, Math.max(4, Math.round(rounds)));
  return bcrypt.hash(password, cost);
}

export async function verifyBcrypt(password: string, hash: string): Promise<boolean> {
  if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash.trim())) return false;
  try {
    return await bcrypt.compare(password, hash.trim());
  } catch {
    return false;
  }
}

/** Cost factor recorded in a bcrypt hash, or null when it is not one. */
export function bcryptRounds(hash: string): number | null {
  const m = /^\$2[aby]\$(\d{2})\$/.exec(hash.trim());
  return m ? Number(m[1]) : null;
}
