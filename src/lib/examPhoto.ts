/**
 * Exam photo and signature sizing: exact pixels AND a file-size range.
 * Indian exam forms (IBPS and friends) reject a photo that is too small in
 * kilobytes as firmly as one that is too big, so landing under a ceiling is
 * not enough: the file has to sit inside the range.
 */

export interface ExamPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  /** File-size range in bytes, counted in thousands like the forms do. */
  minBytes: number;
  maxBytes: number;
  /** Signatures are ink on paper: whiten the background and darken the ink. */
  signature?: boolean;
}

export const EXAM_PRESETS: ExamPreset[] = [
  { id: 'photo', label: 'Exam photo 200x230, 20-50 KB', width: 200, height: 230, minBytes: 20_000, maxBytes: 50_000 },
  { id: 'signature', label: 'Signature 140x60, 10-20 KB', width: 140, height: 60, minBytes: 10_000, maxBytes: 20_000, signature: true },
  { id: 'thumb', label: 'Thumb impression 240x240, 20-50 KB', width: 240, height: 240, minBytes: 20_000, maxBytes: 50_000 },
  { id: 'declaration', label: 'Declaration 800x400, 50-100 KB', width: 800, height: 400, minBytes: 50_000, maxBytes: 100_000 },
  { id: 'passport', label: 'Passport 35x45 mm, 20-50 KB', width: 413, height: 531, minBytes: 20_000, maxBytes: 50_000 },
];

/** The centre crop of a source picture that fills the target shape without stretching. */
export function coverCrop(source: { w: number; h: number }, target: { w: number; h: number }): { x: number; y: number; w: number; h: number } {
  const scale = Math.max(target.w / source.w, target.h / source.h);
  const w = Math.min(source.w, Math.round(target.w / scale));
  const h = Math.min(source.h, Math.round(target.h / scale));
  return { x: Math.round((source.w - w) / 2), y: Math.round((source.h - h) / 2), w, h };
}

export interface RangeFit<T> {
  data: T;
  bytes: number;
  quality: number;
  /** True when the file sits inside the range the form asks for. */
  inRange: boolean;
}

/**
 * Encode at the quality that lands inside [minBytes, maxBytes]. JPEG size
 * grows with quality, so binary-search it. A tiny picture at top quality can
 * still be under the floor: that result comes back with inRange false rather
 * than padded with junk bytes, because padding can trip a portal's own checks.
 */
export async function fitInRange<T>(
  minBytes: number,
  maxBytes: number,
  encode: (quality: number) => Promise<{ data: T; bytes: number }>,
): Promise<RangeFit<T>> {
  const top = await encode(1);
  if (top.bytes <= maxBytes) return { ...top, quality: 1, inRange: top.bytes >= minBytes };
  let under: RangeFit<T> | null = null;
  let over = 1;
  let low = 0.05;
  for (let i = 0; i < 10; i++) {
    const quality = (low + over) / 2;
    const next = await encode(quality);
    if (next.bytes <= maxBytes) {
      under = { ...next, quality, inRange: next.bytes >= minBytes };
      if (next.bytes >= minBytes && next.bytes >= maxBytes * 0.9) break;
      low = quality;
    } else {
      over = quality;
    }
  }
  if (under) return under;
  const smallest = await encode(0.05);
  return { ...smallest, quality: 0.05, inRange: false };
}

/** Whiten paper and darken ink in place, for a signature photographed on a page. */
export function cleanSignature(pixels: Uint8ClampedArray): void {
  for (let i = 0; i < pixels.length; i += 4) {
    const grey = 0.299 * pixels[i]! + 0.587 * pixels[i + 1]! + 0.114 * pixels[i + 2]!;
    // Stretch: paper (bright) goes white, ink (dark) goes near black
    const out = Math.max(0, Math.min(255, (grey - 90) * 1.9));
    pixels[i] = out;
    pixels[i + 1] = out;
    pixels[i + 2] = out;
  }
}
