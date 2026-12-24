import { describe, expect, it } from 'vitest';
import { BEST_QUALITY, fitPicture, LOWEST_QUALITY, parseLimit } from './imageTargetSize';

/** An encoder whose files grow with the pixels and the quality, like a real one. */
const encoder = (w: number, h: number, perPixel = 1) => {
  const calls: [number, number][] = [];
  const encode = async (scale: number, quality: number) => {
    calls.push([scale, quality]);
    const bytes = Math.round(600 + w * scale * h * scale * perPixel * quality ** 2);
    return { data: `${scale}/${quality}`, bytes };
  };
  return { calls, encode };
};

describe('fitting a picture under a limit', () => {
  it('keeps the best quality when that already fits', async () => {
    const { encode } = encoder(200, 200);
    expect(await fitPicture({ w: 200, h: 200 }, 100_000, encode)).toMatchObject({ scale: 1, quality: BEST_QUALITY });
  });

  it('lowers the quality before it touches the size', async () => {
    const { encode } = encoder(400, 400);
    const fit = (await fitPicture({ w: 400, h: 400 }, 80_000, encode))!;
    expect(fit.scale).toBe(1);
    expect(fit.quality).toBeLessThan(BEST_QUALITY);
    expect(fit.bytes).toBeLessThanOrEqual(80_000);
    expect(fit.bytes).toBeGreaterThan(80_000 * 0.95);
  });

  it('shrinks a phone photo to 20 KB, 50 KB and 100 KB without going far under', async () => {
    for (const limit of [20_000, 50_000, 100_000]) {
      const { encode, calls } = encoder(4000, 3000, 0.6);
      const fit = (await fitPicture({ w: 4000, h: 3000 }, limit, encode))!;
      expect(fit.bytes).toBeLessThanOrEqual(limit);
      expect(fit.bytes).toBeGreaterThan(limit * 0.6);
      expect(fit.quality).toBeGreaterThanOrEqual(LOWEST_QUALITY);
      expect(calls.length).toBeLessThan(20);
    }
  });

  it('says so when no useful size fits', async () => {
    const { encode } = encoder(1000, 1000);
    expect(await fitPicture({ w: 1000, h: 1000 }, 500, encode)).toBeNull();
  });
});

describe('reading a limit', () => {
  it('counts a kilobyte as 1,000 bytes, so the file passes either way of counting', () => {
    expect(parseLimit('50 KB')).toBe(50_000);
    expect(parseLimit('50')).toBe(50_000);
    expect(parseLimit('1.5mb')).toBe(1_500_000);
    expect(parseLimit('1,5 MB')).toBe(1_500_000);
  });
  it('refuses what is not a size', () => {
    for (const bad of ['', '0', '-5', 'small', '50 GB']) expect(parseLimit(bad)).toBeNull();
  });
});
