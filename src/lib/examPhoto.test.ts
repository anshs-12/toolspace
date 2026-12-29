import { describe, expect, it } from 'vitest';
import { cleanSignature, coverCrop, EXAM_PRESETS, fitInRange } from './examPhoto';

describe('exam presets', () => {
  it('carries the IBPS photo and signature specs', () => {
    const photo = EXAM_PRESETS.find((p) => p.id === 'photo')!;
    expect([photo.width, photo.height, photo.minBytes, photo.maxBytes]).toEqual([200, 230, 20_000, 50_000]);
    const signature = EXAM_PRESETS.find((p) => p.id === 'signature')!;
    expect([signature.width, signature.height, signature.minBytes, signature.maxBytes]).toEqual([140, 60, 10_000, 20_000]);
  });
});

describe('coverCrop', () => {
  it('centre-crops a wide photo to the exam shape without stretching', () => {
    const crop = coverCrop({ w: 1000, h: 500 }, { w: 200, h: 230 });
    expect(crop.h).toBe(500);
    expect(crop.w).toBe(435);
    expect(crop.x).toBe(283);
    expect(crop.y).toBe(0);
  });

  it('keeps a picture already in shape whole', () => {
    expect(coverCrop({ w: 200, h: 230 }, { w: 200, h: 230 })).toEqual({ x: 0, y: 0, w: 200, h: 230 });
  });
});

describe('fitInRange', () => {
  // A fake encoder whose size grows with quality, like JPEG
  const encoder = (full: number) => async (quality: number) => ({ data: quality, bytes: Math.round(full * quality) });

  it('lands inside the range when quality can reach it', async () => {
    const fit = await fitInRange(20_000, 50_000, encoder(120_000));
    expect(fit.inRange).toBe(true);
    expect(fit.bytes).toBeLessThanOrEqual(50_000);
    expect(fit.bytes).toBeGreaterThanOrEqual(20_000);
  });

  it('uses top quality when even that is under the ceiling', async () => {
    const fit = await fitInRange(20_000, 50_000, encoder(30_000));
    expect(fit).toMatchObject({ quality: 1, bytes: 30_000, inRange: true });
  });

  it('says so when the picture cannot reach the floor', async () => {
    const fit = await fitInRange(20_000, 50_000, encoder(8_000));
    expect(fit.inRange).toBe(false);
    expect(fit.bytes).toBe(8_000);
  });
});

describe('cleanSignature', () => {
  it('whitens paper and darkens ink', () => {
    const pixels = new Uint8ClampedArray([240, 238, 235, 255, 60, 55, 70, 255]);
    cleanSignature(pixels);
    expect(pixels[0]).toBe(255);
    expect(pixels[4]).toBe(0);
  });
});
