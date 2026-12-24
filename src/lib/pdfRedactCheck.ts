/**
 * The check a redacted file has to pass before it is offered. pdfRedact.ts wrote the file, so this does not
 * take its word for it: pdf.js, a separate PDF reader, opens the result, reads the text and draws the pages.
 */
import { PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFString, decodePDFRawStream, type PDFObject } from 'pdf-lib';
import type { PDFPageProxy } from 'pdfjs-dist';
import { latin1, tokenize } from './pdfContent';
import { planRedaction, squash, stringBytes, type Box, type PagePicture, type RedactedPage, type Redaction } from './pdfRedact';
import { baseOptions, pdfjs } from './pdfRender';

export interface Drawing {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
}

/** Where pdf.js comes from and what it draws on; tests run it outside a browser. */
export interface Reader {
  lib: Pick<typeof import('pdfjs-dist'), 'getDocument'>;
  options: object;
  canvas(width: number, height: number): Drawing;
}

export async function browserReader(): Promise<Reader> {
  return {
    lib: await pdfjs(),
    options: baseOptions(),
    canvas(width, height) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('This browser would not give the page a canvas to draw on');
      return { canvas, context };
    },
  };
}

/** Dots per inch of a page saved as a picture, and the most pixels one may have. */
const PICTURE_DPI = 300;
const MAX_PIXELS = 24_000_000;

async function draw(reader: Reader, page: PDFPageProxy, scale: number) {
  const viewport = page.getViewport({ scale });
  const drawing = reader.canvas(Math.max(1, Math.round(viewport.width)), Math.max(1, Math.round(viewport.height)));
  drawing.context.fillStyle = '#ffffff';
  drawing.context.fillRect(0, 0, drawing.canvas.width, drawing.canvas.height);
  await page.render({ canvas: drawing.canvas, canvasContext: drawing.context, viewport }).promise;
  return { ...drawing, viewport };
}

/** A box on the page as pixels of a drawing of it. */
function pixels(viewport: { convertToViewportPoint(x: number, y: number): number[] }, box: Box) {
  const [ax, ay] = viewport.convertToViewportPoint(box.x, box.y) as [number, number];
  const [bx, by] = viewport.convertToViewportPoint(box.x + box.width, box.y + box.height) as [number, number];
  return { x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) };
}

async function withDocument<T>(reader: Reader, bytes: Uint8Array, use: (doc: Awaited<ReturnType<Reader['lib']['getDocument']>['promise']>) => Promise<T>): Promise<T> {
  // pdf.js takes the buffer it is given, so it gets a copy
  const task = reader.lib.getDocument({ data: bytes.slice(), ...reader.options });
  try {
    return await use(await task.promise);
  } finally {
    void task.destroy();
  }
}

/** A page as one JPEG with the boxes burnt in, for pages that can't be redacted as text. */
export function pictureOf(reader: Reader, bytes: Uint8Array, encode: (canvas: HTMLCanvasElement) => Promise<Uint8Array>) {
  return (index: number, boxes: Box[]): Promise<PagePicture> =>
    withDocument(reader, bytes, async (doc) => {
      const page = await doc.getPage(index + 1);
      const size = page.getViewport({ scale: 1 });
      const scale = Math.min(PICTURE_DPI / 72, Math.sqrt(MAX_PIXELS / (size.width * size.height)));
      const { canvas, context, viewport } = await draw(reader, page, scale);
      context.fillStyle = '#000000';
      for (const box of boxes) {
        const { x0, y0, x1, y1 } = pixels(viewport, box);
        const [left, top] = [Math.floor(x0), Math.floor(y0)];
        context.fillRect(left, top, Math.ceil(x1) - left, Math.ceil(y1) - top);
      }
      return { jpeg: await encode(canvas), width: size.width, height: size.height };
    });
}

interface Piece {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

const count = (text: string, part: string) => text.split(part).length - 1;

/** Every string in every object and every readable stream of a file. */
export async function everyString(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const found: string[] = [];
  const walk = (item: PDFObject) => {
    if (item instanceof PDFString || item instanceof PDFHexString) found.push(item.decodeText());
    const holder = item as { asArray?: () => PDFObject[]; values?: () => PDFObject[]; dict?: PDFObject };
    if (item instanceof PDFRawStream) {
      walk(item.dict);
      if (item.dict.get(PDFName.of('Subtype')) === PDFName.of('Image')) return;
      const raw = latin1(decodePDFRawStream(item).decode());
      found.push(raw);
      // A word can be split over several strings, or written as hex, so the strings are also read as one
      const strings = tokenize(raw).filter((t) => t.t === 'str' || t.t === 'hex');
      found.push(strings.map((t) => String.fromCharCode(...stringBytes(t))).join(''));
    } else if (holder.asArray) holder.asArray().forEach(walk);
    else if (holder.values) holder.values().forEach(walk);
  };
  for (const [, object] of doc.context.enumerateIndirectObjects()) walk(object);
  return found;
}

export interface CheckResult {
  ok: boolean;
  /** What was wrong, when something was. */
  problems: string[];
  /** Pages (0-based) where a removed line is still readable outside the boxes. Not a failure: it is said to the person. */
  alsoOn: { text: string; pages: number[] }[];
}

/**
 * Reads the redacted file and compares it with the original.
 *  1. Our own reading of the new page finds nothing left under the boxes.
 *  2. pdf.js finds no text inside the black, and each removed line fewer times than before.
 *  3. Drawn, the boxes are solid black and the rest of the page has not moved.
 *  4. Pages without a box have the same text as before.
 */
export async function checkRedaction(reader: Reader, before: Uint8Array, result: Redaction): Promise<CheckResult> {
  const problems: string[] = [];
  const texts: string[] = [];

  const asText = result.pages.filter((p) => p.mode === 'text');
  const again = await planRedaction(result.bytes, asText.flatMap((p) => p.painted.map((b) => ({ ...b, page: p.page }))));
  for (const plan of again) {
    if (plan.removed.join('').trim()) problems.push(`Page ${plan.page + 1} still has text under a box`);
    // An emptied page has no text layer any more, which is the point
    if (plan.mode !== 'text' && !plan.reasons.every((r) => r.includes('no text layer'))) problems.push(`Page ${plan.page + 1} could not be read again`);
  }

  await withDocument(reader, before, (old) =>
    withDocument(reader, result.bytes, async (now) => {
      if (old.numPages !== now.numPages) problems.push('The number of pages changed');
      for (let i = 0; i < now.numPages; i++) {
        const [was, is] = [await old.getPage(i + 1), await now.getPage(i + 1)];
        const items = ((await is.getTextContent()).items as Piece[]).filter((t) => t.str?.trim());
        const text = squash(items.map((t) => t.str).join(''));
        const wasText = squash(((await was.getTextContent()).items as Piece[]).map((t) => t.str ?? '').join(''));
        texts.push(text);
        const page = result.pages.find((p) => p.page === i);
        if (!page) {
          if (text !== wasText) problems.push(`Page ${i + 1} changed although it has no box`);
          continue;
        }
        if (page.mode === 'picture') {
          if (text) problems.push(`Page ${i + 1} still has text behind its picture`);
        } else {
          for (const t of items) {
            const [a, b, , , x, y] = t.transform as [number, number, number, number, number, number];
            const along = Math.hypot(a, b) || 1;
            // The middle of the piece, a little above its baseline
            const cx = x + (a / along) * (t.width / 2) - (b / along) * t.height * 0.3;
            const cy = y + (b / along) * (t.width / 2) + (a / along) * t.height * 0.3;
            const within = page.painted.some((p) => cx > p.x && cx < p.x + p.width && cy > p.y && cy < p.y + p.height && t.width <= Math.max(p.width, p.height) + 1);
            if (within) problems.push(`Page ${i + 1} still has text under a box`);
          }
          for (const line of new Set(page.removed.map(squash))) {
            const had = count(wasText, line);
            const times = page.removed.filter((r) => squash(r) === line).length;
            if (line.length >= 3 && had > 0 && count(text, line) > Math.max(0, had - times)) problems.push(`A removed line can still be read on page ${i + 1}`);
          }
        }
        problems.push(...(await lookSame(reader, was, is, page, i)));
        was.cleanup();
        is.cleanup();
      }
    }),
  );

  const alsoOn = [...new Set(result.pages.flatMap((p) => p.removed))].flatMap((line) => {
    const wanted = squash(line);
    const pages = wanted.length >= 4 ? texts.flatMap((t, i) => (t.includes(wanted) ? [i] : [])) : [];
    return pages.length ? [{ text: line, pages }] : [];
  });
  return { ok: problems.length === 0, problems: [...new Set(problems)], alsoOn };
}

/** Draws the page before and after: black where it should be, the same everywhere else. */
async function lookSame(reader: Reader, was: PDFPageProxy, is: PDFPageProxy, { painted, letters, mode }: RedactedPage, index: number): Promise<string[]> {
  const size = was.getViewport({ scale: 1 });
  const scale = Math.min(1.5, Math.sqrt(4_000_000 / (size.width * size.height)));
  const a = await draw(reader, was, scale);
  const b = await draw(reader, is, scale);
  const { width, height } = b.canvas;
  if (a.canvas.width !== width || a.canvas.height !== height) return [`Page ${index + 1} changed size`];
  const before = a.context.getImageData(0, 0, width, height).data;
  const after = b.context.getImageData(0, 0, width, height).data;
  // The old page's coordinates: a page saved as a picture has its own
  const areas = painted.map((box) => pixels(a.viewport, box));
  // Letters that went whole leave paper behind where the box did not reach
  const changed = [...areas, ...letters.map((box) => pixels(a.viewport, box))];
  // One pass per area is far less work than asking every pixel about every letter
  const expected = new Uint8Array(width * height);
  // A letter's ink can reach a little past its own box
  const margin = 4;
  for (const r of changed) {
    for (let y = Math.max(0, Math.floor(r.y0 - margin)); y <= Math.min(height - 1, r.y1 + margin); y++) {
      expected.fill(1, y * width + Math.max(0, Math.floor(r.x0 - margin)), y * width + Math.max(0, Math.min(width, Math.ceil(r.x1 + margin) + 1)));
    }
  }
  let light = 0;
  let moved = 0;
  // A picture is compressed, so its colours shift a little
  const tolerance = mode === 'picture' ? 120 : 64;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      if (areas.some((r) => x >= r.x0 + 1 && x + 1 <= r.x1 - 1 && y >= r.y0 + 1 && y + 1 <= r.y1 - 1)) {
        if (after[at]! > 40 || after[at + 1]! > 40 || after[at + 2]! > 40) light++;
      } else if (!expected[y * width + x]) {
        if ([0, 1, 2].some((k) => Math.abs(before[at + k]! - after[at + k]!) > tolerance)) moved++;
      }
    }
  }
  const out: string[] = [];
  if (light) out.push(`A box on page ${index + 1} is not solid black`);
  if (moved > width * height * (mode === 'picture' ? 0.005 : 0.0005)) out.push(`Something outside the boxes changed on page ${index + 1}`);
  return out;
}
