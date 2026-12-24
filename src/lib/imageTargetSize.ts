/** Getting a picture under a size limit: lower the quality first, and make it smaller only when that is not enough. */

export interface Fit<T> {
  data: T;
  bytes: number;
  /** Side length kept, 1 = the original size. */
  scale: number;
  quality: number;
}

export const BEST_QUALITY = 0.95;
/** Below this a JPEG shows blocks around faces and text, so fewer pixels look better than lower quality. */
export const LOWEST_QUALITY = 0.5;
/** Pictures narrower than this are of no use to anyone. */
export const SMALLEST_SIDE = 24;

/**
 * The best-looking version at or under `limit` bytes, or null when even a tiny one is over.
 * `encode` returns the file made at a scale and quality.
 */
export async function fitPicture<T>(
  size: { w: number; h: number },
  limit: number,
  encode: (scale: number, quality: number) => Promise<{ data: T; bytes: number }>,
): Promise<Fit<T> | null> {
  let scale = 1;
  for (let round = 0; round < 14; round++) {
    const low = { ...(await encode(scale, LOWEST_QUALITY)), scale, quality: LOWEST_QUALITY };
    if (low.bytes > limit) {
      // Bytes follow the number of pixels, so this lands close; the bounds keep a bad guess from overshooting
      scale *= Math.min(0.92, Math.max(0.25, Math.sqrt(limit / low.bytes)));
      if (Math.min(size.w, size.h) * scale < SMALLEST_SIDE) return null;
      continue;
    }
    const top = { ...(await encode(scale, BEST_QUALITY)), scale, quality: BEST_QUALITY };
    if (top.bytes <= limit) return top;
    let best = low;
    let under = LOWEST_QUALITY;
    let over = BEST_QUALITY;
    for (let i = 0; i < 6; i++) {
      const quality = (under + over) / 2;
      const next = { ...(await encode(scale, quality)), scale, quality };
      if (next.bytes <= limit) {
        under = quality;
        best = next;
      } else {
        over = quality;
      }
    }
    return best;
  }
  return null;
}

/**
 * "50 KB", "1.5 MB" or a plain number of kilobytes, in bytes. A kilobyte is counted as 1,000 bytes:
 * some forms count 1,000 and some 1,024, and a file made this way is under the limit on both.
 */
export function parseLimit(text: string): number | null {
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(kb|k|mb|m)?\s*$/i.exec(text);
  if (!match) return null;
  const value = Number(match[1]!.replace(',', '.'));
  if (!(value > 0)) return null;
  return Math.round(value * ((match[2] ?? 'kb').toLowerCase().startsWith('m') ? 1_000_000 : 1_000));
}
