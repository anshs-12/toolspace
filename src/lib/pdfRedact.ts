/**
 * Redaction: taking the words under a box out of a PDF, not painting over them.
 *
 * A page is a program that draws text, lines and pictures. This file runs that program far enough to know
 * where every character lands, and writes a new one without the characters under a box. What is left keeps
 * its place because each surviving piece is positioned on its own; the positions and widths of removed
 * characters are not written down anywhere. The rest of the file is then cleaned of the places that keep a
 * second copy (metadata, tags, thumbnails, earlier versions, attachments).
 *
 * Whatever this cannot read with certainty is not redacted as text. Such a page can only become a picture,
 * which holds no text at all, and is reported as a picture.
 *
 * pdfRedactCheck.ts reads the result with a different PDF reader before anyone can download it.
 */
import {
  PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFObject, PDFRawStream, PDFRef, PDFStream, PDFString,
  StandardFontEmbedder, decodePDFRawStream,
} from 'pdf-lib';
import { apply, bytesOf, latin1, multiply, tokenize, type Matrix, type Token } from './pdfContent';

/** A rectangle in the page's own points, measured from the bottom left. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A box someone drew: which page (0-based), and where. */
export interface PageBox extends Box {
  page: number;
}

/** One character as the page draws it. */
export interface Glyph {
  /** The character, or '' when the font does not say which one it is. */
  text: string;
  box: Box;
  /** True when its line runs up or down the page rather than across it. */
  sideways: boolean;
  /** Characters with the same number were drawn along one line. */
  line: number;
  /** True when a visible gap comes before it on its line. */
  gap: boolean;
  removed: boolean;
}

export type PageMode = 'text' | 'picture' | 'blocked';

export interface PagePlan {
  page: number;
  /** text: characters are removed. picture: the page has to become an image. blocked: nothing safe can be done. */
  mode: PageMode;
  /** Why it is not 'text', in plain words. */
  reasons: string[];
  /** The text that goes, one entry per line of the page. */
  removed: string[];
  /** Where each character that goes stands. A character a box only clips goes whole, so this can reach past the box. */
  letters: Box[];
}

const N = (name: string) => PDFName.of(name);
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const MAX_FORM_DEPTH = 12;

class Unreadable extends Error {}

// ── Fonts ────────────────────────────────────────────────────

interface Font {
  bytesPerCode: 1 | 2;
  /** Advance of a code, in thousandths of the font size. */
  width(code: number): number;
  text(code: number): string;
  ascent: number;
  descent: number;
}

const GLYPH_NAMES: Record<string, string> = {
  space: ' ', period: '.', comma: ',', colon: ':', semicolon: ';', hyphen: '-', endash: '–', emdash: '—', quoteright: '’', quoteleft: '‘',
  quotedblleft: '“', quotedblright: '”', quotesingle: "'", quotedbl: '"', parenleft: '(', parenright: ')', slash: '/', backslash: '\\', at: '@',
  ampersand: '&', numbersign: '#', dollar: '$', percent: '%', plus: '+', equal: '=', underscore: '_', asterisk: '*', exclam: '!', question: '?',
  bracketleft: '[', bracketright: ']', bullet: '•', fi: 'fi', fl: 'fl', ff: 'ff', ffi: 'ffi', ffl: 'ffl', Euro: '€', sterling: '£', less: '<', greater: '>',
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
};

const glyphText = (name: string): string => {
  if (GLYPH_NAMES[name]) return GLYPH_NAMES[name]!;
  if (/^[A-Za-z]$/.test(name)) return name;
  const uni = /^u(?:ni)?([0-9A-F]{4,6})$/.exec(name);
  return uni ? String.fromCodePoint(Math.min(parseInt(uni[1]!, 16), 0x10ffff)) : '';
};

/** The bytes a string token stands for. */
export function stringBytes(token: Token): number[] {
  const out: number[] = [];
  if (token.t === 'hex') {
    let digits = token.raw.replace(/[^0-9A-Fa-f]/g, '');
    if (digits.length % 2) digits += '0';
    for (let i = 0; i < digits.length; i += 2) out.push(parseInt(digits.slice(i, i + 2), 16));
    return out;
  }
  const raw = token.raw.slice(1, token.raw.endsWith(')') ? -1 : undefined);
  const plain: Record<string, number> = { n: 10, r: 13, t: 9, b: 8, f: 12 };
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]!;
    if (c === '\r') {
      // Any line ending inside a string reads as a single line feed
      if (raw[i + 1] === '\n') i++;
      out.push(10);
    } else if (c !== '\\') out.push(raw.charCodeAt(i));
    else {
      const next = raw[++i];
      if (next === undefined) break;
      const octal = /^[0-7]{1,3}/.exec(raw.slice(i, i + 3));
      if (octal) {
        out.push(parseInt(octal[0], 8) & 0xff);
        i += octal[0].length - 1;
      } else if (next === '\r') {
        if (raw[i + 1] === '\n') i++;
      } else if (next !== '\n') out.push(plain[next] ?? next.charCodeAt(0));
    }
  }
  return out;
}

/** The character each code stands for, from the font's ToUnicode table. */
function toUnicode(source: string): Map<number, string> {
  const map = new Map<number, string>();
  const number = (t: Token) => stringBytes(t).reduce((n, b) => n * 256 + b, 0);
  const text = (t: Token) => {
    const b = stringBytes(t);
    let out = '';
    for (let i = 0; i + 1 < b.length; i += 2) out += String.fromCharCode(b[i]! * 256 + b[i + 1]!);
    return b.length === 1 ? String.fromCharCode(b[0]!) : out;
  };
  let operands: Token[] = [];
  for (const token of tokenize(source)) {
    if (token.t !== 'op') {
      operands.push(token);
      continue;
    }
    if (token.raw === 'endbfchar') {
      const hex = operands.filter((o) => o.t === 'hex');
      for (let i = 0; i + 1 < hex.length; i += 2) map.set(number(hex[i]!), text(hex[i + 1]!));
    } else if (token.raw === 'endbfrange') {
      for (let i = 0; i + 2 < operands.length; ) {
        const from = number(operands[i]!);
        const to = Math.min(number(operands[i + 1]!), from + 0xffff);
        const target = operands[i + 2]!;
        i += 3;
        if (target.t === 'arro') {
          for (let code = from; i < operands.length && operands[i]!.t !== 'arrc'; i++, code++) map.set(code, text(operands[i]!));
          i++;
        } else {
          const first = text(target);
          for (let code = from; first && code <= to; code++) {
            map.set(code, first.slice(0, -1) + String.fromCharCode(first.charCodeAt(first.length - 1) + code - from));
          }
        }
      }
    }
    operands = [];
  }
  return map;
}

const STANDARD: [RegExp, string][] = [
  [/^(Helvetica|Arial)(MT)?/i, 'Helvetica'],
  [/^(Times|TimesNewRoman)/i, 'Times'],
  [/^Courier/i, 'Courier'],
];

/** pdf-lib's own name for one of the fonts every reader carries, or null when it is not one. */
function standardName(base: string): string | null {
  const name = base.replace(/^[A-Z]{6}\+/, '').replace(/\s/g, '');
  const family = STANDARD.find(([pattern]) => pattern.test(name))?.[1];
  if (!family) return null;
  const bold = /bold/i.test(name);
  const italic = /ital|obli/i.test(name);
  if (family === 'Times') return bold ? (italic ? 'Times-BoldItalic' : 'Times-Bold') : italic ? 'Times-Italic' : 'Times-Roman';
  const style = `${bold ? 'Bold' : ''}${italic ? 'Oblique' : ''}`;
  return style ? `${family}-${style}` : family;
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

// ── Reading and rewriting a page ─────────────────────────────

interface TextState {
  font: Font | null;
  size: number;
  charSpace: number;
  wordSpace: number;
  scale: number;
  leading: number;
  rise: number;
}
interface State extends TextState {
  ctm: Matrix;
}

const bounds = (points: [number, number][]): Box => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};

const quad = (m: Matrix, x0: number, y0: number, x1: number, y1: number): Box => bounds([apply(m, x0, y0), apply(m, x1, y0), apply(m, x0, y1), apply(m, x1, y1)]);

const overlap = (a: Box, b: Box): [number, number] => [
  Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
];
export const meets = (a: Box, b: Box): boolean => overlap(a, b).every((n) => n > 0);
const inside = (a: Box, b: Box) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;

/**
 * Whether a box reaches a character. Any real contact counts. The sliver ignored is the empty space every
 * font keeps around its letters, so a box drawn along one line does not eat the line above.
 */
export function covers(boxes: Box[], glyph: Pick<Glyph, 'box' | 'sideways'>): boolean {
  return boxes.some((box) => {
    const [x, y] = overlap(box, glyph.box);
    const [along, across] = glyph.sideways ? [y, x] : [x, y];
    const [length, height] = glyph.sideways ? [glyph.box.height, glyph.box.width] : [glyph.box.width, glyph.box.height];
    return along >= -0.01 && along >= Math.min(0.04 * length, 0.5) - 0.01 && across > 0.08 * height;
  });
}

/** A number a PDF can hold: no exponent, and enough places for a very small scale. */
const num = (n: number) => n.toFixed(Math.abs(n) < 1 ? 8 : 5).replace(/\.?0+$/, '').replace(/^-0$/, '0');
const hex = (bytes: number[]) => `<${bytes.map((b) => b.toString(16).padStart(2, '0')).join('')}>`;
const sameMatrix = (a: Matrix | null, b: Matrix) => a !== null && a.every((v, i) => Math.abs(v - b[i]!) < 1e-6);

const PATH_OPS = new Set(['m', 'l', 'c', 'v', 'y', 'h', 're', 'W', 'W*']);
const PAINT_OPS = new Set(['S', 's', 'f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 'n']);

interface Rewritten {
  content: string;
  /** Names of XObjects the new content still draws. */
  used: Set<string>;
  /** Forms rewritten for this content, by their new name. */
  forms: Map<string, PDFRef>;
  changed: boolean;
}

/** Reads one page, and rewrites it when there are boxes on it. */
class PageReader {
  glyphs: Glyph[] = [];
  /** Why the page can't be redacted as text. Filled whether or not there are boxes. */
  problems = new Set<string>();
  private fonts = new Map<PDFObject, Font | string>();
  private line = 0;
  private lastEnd: { x: number; y: number; size: number } | null = null;
  private made = 0;

  constructor(
    private doc: PDFDocument,
    private boxes: Box[],
  ) {}

  private dict(value: PDFObject | undefined): PDFDict | undefined {
    const found = value && this.doc.context.lookup(value);
    return found instanceof PDFDict ? found : found instanceof PDFStream ? found.dict : undefined;
  }
  private number(value: PDFObject | undefined): number | undefined {
    const found = value && this.doc.context.lookup(value);
    return found instanceof PDFNumber ? found.asNumber() : undefined;
  }
  private numbers(value: PDFObject | undefined): number[] {
    const found = value && this.doc.context.lookup(value);
    return found instanceof PDFArray ? found.asArray().map((v) => this.number(v) ?? 0) : [];
  }

  private font(ref: PDFObject): Font {
    let font = this.fonts.get(ref);
    if (!font) {
      try {
        font = this.readFont(ref);
      } catch (e) {
        font = e instanceof Unreadable ? e.message : 'It uses a font this page cannot read';
      }
      this.fonts.set(ref, font);
    }
    if (typeof font === 'string') throw new Unreadable(font);
    return font;
  }

  private readFont(ref: PDFObject): Font {
    const dict = this.dict(ref);
    if (!dict) throw new Unreadable('It uses a font that is missing from the file');
    const kind = String(dict.get(N('Subtype')));
    if (kind === '/Type3') throw new Unreadable('Some of its letters are drawn as shapes, not set in a font');
    const table = dict.get(N('ToUnicode'));
    const stream = table && this.doc.context.lookup(table);
    const unicode = stream instanceof PDFRawStream ? toUnicode(latin1(decodePDFRawStream(stream).decode())) : new Map<number, string>();
    const edges = (descriptor: PDFDict | undefined) => ({
      ascent: clamp((this.number(descriptor?.get(N('Ascent'))) || 800) / 1000, 0.65, 1),
      descent: clamp(-Math.abs(this.number(descriptor?.get(N('Descent'))) || 210) / 1000, -0.35, -0.15),
    });

    if (kind === '/Type0') {
      const encoding = this.doc.context.lookup(dict.get(N('Encoding'))!);
      if (encoding !== N('Identity-H')) throw new Unreadable('It has vertical text or a character encoding this page cannot read');
      const descendant = this.dict((this.doc.context.lookup(dict.get(N('DescendantFonts'))!) as PDFArray | undefined)?.get(0));
      if (!descendant) throw new Unreadable('It uses a font that is missing from the file');
      const fallback = this.number(descendant.get(N('DW'))) ?? 1000;
      const widths = new Map<number, number>();
      const list = descendant.get(N('W')) && this.doc.context.lookup(descendant.get(N('W'))!);
      if (list instanceof PDFArray) {
        for (let i = 0; i < list.size(); ) {
          const first = this.number(list.get(i))!;
          const next = this.doc.context.lookup(list.get(i + 1));
          if (next instanceof PDFArray) {
            this.numbers(next).forEach((w, k) => widths.set(first + k, w));
            i += 2;
          } else {
            const last = Math.min(this.number(next as PDFObject)!, first + 0xffff);
            const w = this.number(list.get(i + 2)) ?? fallback;
            for (let c = first; c <= last; c++) widths.set(c, w);
            i += 3;
          }
        }
      }
      return { bytesPerCode: 2, width: (c) => widths.get(c) ?? fallback, text: (c) => unicode.get(c) ?? '', ...edges(this.dict(descendant.get(N('FontDescriptor')))) };
    }

    // One byte per character: a base encoding, with the font's own changes on top
    const encoding = dict.get(N('Encoding')) && this.doc.context.lookup(dict.get(N('Encoding'))!);
    const base = encoding instanceof PDFDict ? encoding.get(N('BaseEncoding')) : encoding;
    const decoder = new TextDecoder(base === N('MacRomanEncoding') ? 'macintosh' : 'windows-1252');
    const names = new Map<number, string>();
    if (encoding instanceof PDFDict) {
      const differences = encoding.get(N('Differences')) && this.doc.context.lookup(encoding.get(N('Differences'))!);
      let code = 0;
      if (differences instanceof PDFArray) {
        for (const item of differences.asArray()) {
          if (item instanceof PDFName) names.set(code++, glyphText(item.decodeText()));
          else code = this.number(item) ?? code;
        }
      }
    }
    const text = (c: number) => unicode.get(c) ?? names.get(c) ?? decoder.decode(Uint8Array.of(c));
    const descriptor = this.dict(dict.get(N('FontDescriptor')));
    const widths = this.numbers(dict.get(N('Widths')));
    if (widths.length) {
      const first = this.number(dict.get(N('FirstChar'))) ?? 0;
      const missing = this.number(descriptor?.get(N('MissingWidth'))) ?? 0;
      return { bytesPerCode: 1, width: (c) => widths[c - first] ?? missing, text, ...edges(descriptor) };
    }
    const name = standardName((dict.get(N('BaseFont')) as PDFName | undefined)?.decodeText() ?? '');
    if (!name) throw new Unreadable('It uses a font that does not say how wide its letters are');
    const metrics = StandardFontEmbedder.for(name as Parameters<typeof StandardFontEmbedder.for>[0]);
    const cache = new Map<number, number>();
    return {
      bytesPerCode: 1,
      width: (c) => {
        let w = cache.get(c);
        if (w === undefined) {
          try {
            w = metrics.widthOfTextAtSize(decoder.decode(Uint8Array.of(c)), 1000);
          } catch {
            throw new Unreadable('It uses a letter whose width the font does not give');
          }
          cache.set(c, w);
        }
        return w;
      },
      text,
      ...edges(descriptor),
    };
  }

  /** Runs one content stream. Everything it draws goes through here, including forms inside forms. */
  run(source: string, resources: PDFDict | undefined, start: State, depth = 0): Rewritten {
    const category = (name: string) => this.dict(resources?.get(N(name)));
    const out: string[] = [];
    const used = new Set<string>();
    const forms = new Map<string, PDFRef>();
    let changed = false;
    let state: State = { ...start };
    const saved: State[] = [];
    let tm: Matrix = IDENTITY;
    let lineMatrix: Matrix = IDENTITY;
    /** Where the new stream's text position stands, or null when it has to be set before drawing. */
    let written: Matrix | null = null;
    let inText = false;
    const marks: boolean[] = [];
    let operands: Token[] = [];
    let inlineStart = 0;
    let path: { raw: string[]; clip: boolean; segments: { box: Box; curve: boolean; straight: boolean; rect: boolean }[]; at: [number, number]; from: [number, number] } | null = null;

    const nextLine = (tx: number, ty: number) => {
      lineMatrix = multiply([1, 0, 0, 1, tx, ty], lineMatrix);
      tm = lineMatrix;
      this.line++;
    };
    const place = () => {
      if (sameMatrix(written, tm)) return;
      out.push(`${tm.map(num).join(' ')} Tm`);
    };

    const show = (items: Token[], raw: string) => {
      const font = state.font;
      if (!font) throw new Unreadable('It draws text without saying in which font');
      if (Math.abs(state.size) < 1e-6 || Math.abs(state.scale) < 1e-6) throw new Unreadable('It has text set at size zero');
      const from = tm;
      // Pieces that stay: where each starts, and what it draws
      const pieces: { at: Matrix; parts: string[] }[] = [];
      let open: { at: Matrix; parts: string[] } | null = null;
      let codes: number[] = [];
      const flush = () => {
        if (open && codes.length) open.parts.push(hex(codes));
        codes = [];
      };
      let cut = false;
      const advance = (tx: number) => {
        tm = multiply([1, 0, 0, 1, tx, 0], tm);
      };
      for (const item of items) {
        if (item.t === 'num') {
          advance((-item.v! / 1000) * state.size * state.scale);
          if (open) {
            flush();
            open.parts.push(item.raw);
          }
          continue;
        }
        if (item.t !== 'str' && item.t !== 'hex') continue;
        const bytes = stringBytes(item);
        for (let i = 0; i < bytes.length; i += font.bytesPerCode) {
          const code = font.bytesPerCode === 2 ? bytes[i]! * 256 + (bytes[i + 1] ?? 0) : bytes[i]!;
          const w = (font.width(code) / 1000) * state.size;
          const m = multiply([state.scale, 0, 0, 1, 0, state.rise], multiply(tm, state.ctm));
          const box = quad(m, 0, font.descent * state.size, w, font.ascent * state.size);
          const sideways = Math.abs(m[1]) > Math.abs(m[0]);
          const removed = covers(this.boxes, { box, sideways });
          const size = Math.hypot(m[2], m[3]) * Math.abs(state.size);
          const [x, y] = apply(m, 0, 0);
          const gapTo = this.lastEnd ? Math.hypot(x - this.lastEnd.x, y - this.lastEnd.y) : 0;
          // A jump further than a couple of letters along, or any off the baseline, starts a new line
          this.glyphs.push({ text: font.text(code), box, sideways, line: this.line, gap: gapTo > size * 0.18, removed });
          const [ex, ey] = apply(m, w, 0);
          this.lastEnd = { x: ex, y: ey, size };
          if (removed) {
            cut = true;
            flush();
            open = null;
          } else {
            if (!open) pieces.push((open = { at: tm, parts: [] }));
            codes.push(...bytes.slice(i, i + font.bytesPerCode));
          }
          const word = font.bytesPerCode === 1 && code === 32 ? state.wordSpace : 0;
          advance((w + state.charSpace + word) * state.scale);
        }
      }
      flush();
      if (!cut) {
        const end = tm;
        tm = from;
        place();
        tm = end;
        out.push(raw);
        written = tm;
        return;
      }
      changed = true;
      for (const piece of pieces) {
        // Numbers left at the end would only say how far away the removed text began
        while (piece.parts.length && !piece.parts[piece.parts.length - 1]!.startsWith('<')) piece.parts.pop();
        if (!piece.parts.length) continue;
        out.push(`${piece.at.map(num).join(' ')} Tm`, `[${piece.parts.join(' ')}] TJ`);
      }
      written = null;
    };

    const segment = (a: [number, number], b: [number, number], curve?: [number, number][]) => {
      const box = bounds([a, b, ...(curve ?? [])]);
      path!.segments.push({ box, curve: Boolean(curve), straight: box.width < 0.01 || box.height < 0.01, rect: false });
    };

    const paint = (op: string, raw: string) => {
      const p = path;
      path = null;
      if (!p) {
        out.push(raw);
        return;
      }
      const all = [...p.raw, raw];
      const whole = p.segments.length ? bounds(p.segments.flatMap(({ box: b }): [number, number][] => [[b.x, b.y], [b.x + b.width, b.y + b.height]])) : null;
      if (!whole || !this.boxes.length || op === 'n') {
        out.push(...all);
        return;
      }
      if (this.boxes.some((box) => inside(whole, box))) {
        // A shape wholly under a box goes with the words
        changed = true;
        if (p.clip) out.push(...p.raw, 'n');
        return;
      }
      for (const box of this.boxes) {
        const touching = p.segments.filter((s) => {
          const [w, h] = overlap(s.box, box);
          return w >= 0 && h >= 0;
        });
        // Rules, table lines and backgrounds say nothing on their own; letters and charts drawn as shapes do
        const lines = touching.filter((s) => !s.rect && inside(s.box, box)).length;
        if (touching.some((s) => s.curve || (!s.straight && !s.rect)) || lines > 12) this.problems.add('A drawing lies partly under a box');
      }
      out.push(...all);
    };

    for (const token of tokenize(source)) {
      if (token.t === 'comment') continue;
      if (token.t !== 'op') {
        operands.push(token);
        continue;
      }
      const op = token.raw;
      const first = operands[0];
      const raw = source.slice(first ? first.s : token.s, token.e);
      const n = operands.filter((o) => o.t === 'num').map((o) => o.v!);
      const name = operands.filter((o) => o.t === 'name').pop()?.raw;
      const resource = (kind: string) => category(kind)?.get(N(name?.slice(1) ?? ''));
      const last = operands;
      operands = [];

      if (PATH_OPS.has(op)) {
        const to = (x: number, y: number) => apply(state.ctm, x, y);
        path ??= { raw: [], clip: false, segments: [], at: [0, 0], from: [0, 0] };
        path.raw.push(raw);
        if (op === 'm') path.at = path.from = to(n[0]!, n[1]!);
        else if (op === 'l') {
          const end = to(n[0]!, n[1]!);
          segment(path.at, end);
          path.at = end;
        } else if (op === 'c' || op === 'v' || op === 'y') {
          const points: [number, number][] = [];
          for (let i = 0; i + 1 < n.length; i += 2) points.push(to(n[i]!, n[i + 1]!));
          const end = points[points.length - 1]!;
          segment(path.at, end, points);
          path.at = end;
        } else if (op === 'h') {
          segment(path.at, path.from);
          path.at = path.from;
        } else if (op === 're') {
          path.segments.push({ box: quad(state.ctm, n[0]!, n[1]!, n[0]! + n[2]!, n[1]! + n[3]!), curve: false, straight: false, rect: true });
          path.at = path.from = to(n[0]!, n[1]!);
        } else path.clip = true;
        continue;
      }
      if (PAINT_OPS.has(op)) {
        paint(op, raw);
        continue;
      }

      switch (op) {
        case 'q':
          saved.push(state);
          state = { ...state };
          out.push(raw);
          break;
        case 'Q': {
          const back = saved.pop();
          // An extra Q would undo what wraps this content
          if (back) {
            state = back;
            out.push(raw);
          }
          break;
        }
        case 'cm':
          if (n.length >= 6) state.ctm = multiply(n.slice(-6) as Matrix, state.ctm);
          out.push(raw);
          break;
        case 'BT':
          tm = lineMatrix = IDENTITY;
          written = IDENTITY;
          inText = true;
          this.line++;
          out.push(raw);
          break;
        case 'ET':
          inText = false;
          out.push(raw);
          break;
        // Positions are written again before each piece that stays, so the places of removed text go too
        case 'Tm':
          if (n.length >= 6) {
            const next = n.slice(-6) as Matrix;
            if (Math.abs(next[5] - tm[5]) > 0.01 || next[1] !== tm[1]) this.line++;
            tm = lineMatrix = next;
          }
          break;
        case 'Td':
        case 'TD':
          if (op === 'TD') state.leading = -n[1]!;
          if (Math.abs(n[1]!) > 0.01) nextLine(n[0]!, n[1]!);
          else tm = lineMatrix = multiply([1, 0, 0, 1, n[0]!, n[1]!], lineMatrix);
          break;
        case 'T*':
          nextLine(0, -state.leading);
          break;
        case 'TL':
          state.leading = n[0] ?? 0;
          break;
        case 'Tc':
          state.charSpace = n[0] ?? 0;
          out.push(raw);
          break;
        case 'Tw':
          state.wordSpace = n[0] ?? 0;
          out.push(raw);
          break;
        case 'Tz':
          state.scale = (n[0] ?? 100) / 100;
          out.push(raw);
          break;
        case 'Ts':
          state.rise = n[0] ?? 0;
          out.push(raw);
          break;
        case 'Tf': {
          const ref = resource('Font');
          state.font = ref ? this.font(ref) : null;
          state.size = n[0] ?? 0;
          out.push(raw);
          break;
        }
        case 'Tj':
        case 'TJ':
          show(last, raw);
          break;
        case "'":
        case '"': {
          if (op === '"') {
            state.wordSpace = n[0] ?? 0;
            state.charSpace = n[1] ?? 0;
            out.push(`${num(state.wordSpace)} Tw ${num(state.charSpace)} Tc`);
          }
          nextLine(0, -state.leading);
          const text = last.filter((o) => o.t === 'str' || o.t === 'hex');
          show(text, `${text[0]?.raw ?? '()'} Tj`);
          break;
        }
        case 'BMC':
        case 'BDC': {
          // Layers decide what shows, so they stay. Other marks can carry a copy of the text.
          const layer = last[0]?.raw === '/OC';
          marks.push(layer);
          if (layer) out.push(raw);
          break;
        }
        case 'EMC':
          if (marks.pop()) out.push(raw);
          break;
        case 'MP':
        case 'DP':
          break;
        case 'gs': {
          const gs = this.dict(resource('ExtGState'));
          const font = gs?.get(N('Font')) && this.doc.context.lookup(gs.get(N('Font'))!);
          if (font instanceof PDFArray) {
            state.font = this.font(font.get(0));
            state.size = this.number(font.get(1)) ?? 0;
          }
          const mask = this.dict(gs?.get(N('SMask')));
          if (mask && this.holdsText(this.dict(mask.get(N('G'))))) this.problems.add('It has text inside a transparency effect');
          out.push(raw);
          break;
        }
        case 'scn':
        case 'SCN':
          if (name && this.holdsText(this.dict(resource('Pattern')))) this.problems.add('It has text inside a pattern');
          out.push(raw);
          break;
        case 'BI':
          inlineStart = token.s;
          break;
        case 'ID':
          break;
        case 'EI':
          this.picture(state.ctm);
          out.push(source.slice(inlineStart, token.e));
          break;
        case 'Do': {
          const ref = resource('XObject');
          const target = ref && this.doc.context.lookup(ref);
          if (!name || !(target instanceof PDFRawStream)) break;
          const kind = String(target.dict.get(N('Subtype')));
          if (kind === '/Image') this.picture(state.ctm);
          if (kind === '/Form') {
            if (depth >= MAX_FORM_DEPTH) throw new Unreadable('Its drawing is nested too deeply to read');
            const matrix = this.numbers(target.dict.get(N('Matrix')));
            const inner = this.dict(target.dict.get(N('Resources')));
            const result = this.run(latin1(decodePDFRawStream(target).decode()), inner ?? resources, { ...state, ctm: matrix.length === 6 ? multiply(matrix as Matrix, state.ctm) : state.ctm }, depth + 1);
            if (result.changed) {
              changed = true;
              const fresh = `Rd${++this.made}x${depth}`;
              const dict = target.dict.clone(this.doc.context);
              for (const key of ['Filter', 'DecodeParms', 'Length', 'PieceInfo', 'Metadata', 'StructParent', 'StructParents', 'OPI', 'Ref', 'LastModified']) dict.delete(N(key));
              dict.set(N('Resources'), pruned(this.doc, inner ?? resources, result));
              const data = this.doc.context.flateStream(bytesOf(result.content));
              for (const [key, value] of data.dict.entries()) dict.set(key, value);
              forms.set(fresh, this.doc.context.register(PDFRawStream.of(dict, data.getContents())));
              used.add(fresh);
              out.push(`/${fresh} Do`);
              break;
            }
          }
          used.add(name.slice(1));
          out.push(raw);
          break;
        }
        default:
          out.push(raw);
      }
    }
    if (inText) out.push('ET');
    for (let i = marks.length; i-- > 0; ) if (marks[i]) out.push('EMC');
    out.push(...saved.map(() => 'Q'));
    return { content: out.join('\n'), used, forms, changed };
  }

  private picture(ctm: Matrix) {
    const box = quad(ctm, 0, 0, 1, 1);
    if (this.boxes.some((b) => meets(b, box))) this.problems.add('A picture lies under a box');
  }

  /** Whether a form or pattern could draw text of its own, or another form that does. */
  private holdsText(dict: PDFDict | undefined): boolean {
    const resources = this.dict(dict?.get(N('Resources')));
    return Boolean(resources && (this.dict(resources.get(N('Font')))?.keys().length || this.dict(resources.get(N('XObject')))?.keys().length));
  }
}

/** Resources without the drawings the new content no longer uses, so the old versions are not kept alive. */
function pruned(doc: PDFDocument, resources: PDFDict | undefined, result: Rewritten): PDFDict {
  const next = resources ? resources.clone(doc.context) : doc.context.obj({});
  const old = next.get(N('XObject')) && doc.context.lookup(next.get(N('XObject'))!);
  const kept = doc.context.obj({});
  if (old instanceof PDFDict) for (const [key, value] of old.entries()) if (result.used.has(key.decodeText())) kept.set(key, value);
  for (const [key, ref] of result.forms) kept.set(N(key), ref);
  if (kept.keys().length) next.set(N('XObject'), kept);
  else next.delete(N('XObject'));
  return next;
}

const freshState = (): State => ({ ctm: IDENTITY, font: null, size: 0, charSpace: 0, wordSpace: 0, scale: 1, leading: 0, rise: 0 });

function pageSource(doc: PDFDocument, index: number): string {
  const contents = doc.getPage(index).node.get(N('Contents'));
  const found = contents && doc.context.lookup(contents);
  const list = found instanceof PDFArray ? found.asArray() : contents ? [contents] : [];
  return list
    .map((ref) => doc.context.lookup(ref))
    .map((stream) => (stream instanceof PDFRawStream ? latin1(decodePDFRawStream(stream).decode()) : ''))
    .join('\n');
}

function readPage(doc: PDFDocument, index: number, boxes: Box[]): { reader: PageReader; result: Rewritten | null } {
  const reader = new PageReader(doc, boxes);
  try {
    return { reader, result: reader.run(pageSource(doc, index), doc.getPage(index).node.Resources(), freshState()) };
  } catch (e) {
    reader.problems.add(e instanceof Unreadable ? e.message : 'Its drawing is stored in a way this page cannot read');
    return { reader, result: null };
  }
}

/** Opens a file for redaction, or says plainly why it can't be. */
async function open(bytes: Uint8Array): Promise<PDFDocument> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
  } catch (e) {
    if (e instanceof Error && /encrypted/i.test(e.message)) throw new Error('This PDF is encrypted. Save a copy without the password or restrictions first; nothing was changed.');
    throw new Error('This file is damaged or not a PDF, so it cannot be redacted safely');
  }
  const form = doc.catalog.get(N('AcroForm')) && doc.context.lookup(doc.catalog.get(N('AcroForm'))!);
  if (form instanceof PDFDict && form.has(N('XFA'))) throw new Error('This PDF is an XFA form, which keeps its text outside the pages. Print it to a new PDF first; nothing was changed.');
  return doc;
}

/** Characters as lines of text, in drawing order. */
export function linesOf(glyphs: Glyph[]): string[] {
  const lines: string[] = [];
  let current = -1;
  for (const g of glyphs) {
    if (g.line !== current) lines.push('');
    current = g.line;
    const i = lines.length - 1;
    lines[i] += (g.gap && lines[i] && !/\s$/.test(lines[i]!) && g.text !== ' ' ? ' ' : '') + (g.text || '\ufffd');
  }
  return lines.map((l) => l.trim()).filter(Boolean);
}

// ── Annotations ──────────────────────────────────────────────

interface Annotation {
  ref: PDFObject;
  dict: PDFDict;
  kind: string;
  box: Box | null;
}

function annotations(doc: PDFDocument, index: number): Annotation[] {
  const list = doc.getPage(index).node.Annots();
  return (list?.asArray() ?? []).flatMap((ref) => {
    const dict = doc.context.lookup(ref);
    if (!(dict instanceof PDFDict)) return [];
    const rect = dict.get(N('Rect')) && doc.context.lookup(dict.get(N('Rect'))!);
    const r = rect instanceof PDFArray ? rect.asArray().map((v) => (doc.context.lookup(v) as PDFNumber).asNumber()) : [];
    const box = r.length === 4 ? bounds([[r[0]!, r[1]!], [r[2]!, r[3]!]]) : null;
    return [{ ref, dict, kind: (dict.get(N('Subtype')) as PDFName | undefined)?.decodeText() ?? '', box }];
  });
}

// ── The plan ─────────────────────────────────────────────────

function planPage(doc: PDFDocument, page: number, boxes: Box[]): PagePlan & { result: Rewritten | null; reader: PageReader } {
  const { reader, result } = readPage(doc, page, boxes);
  const reasons = [...reader.problems];
  const notes = annotations(doc, page);
  for (const a of notes) {
    if (a.kind === 'Link' || a.kind === 'Popup' || !a.box || !boxes.some((b) => meets(b, a.box!))) continue;
    reasons.push(a.kind === 'Widget' ? 'A form field lies under a box' : 'A comment or stamp lies under a box');
  }
  const gone = reader.glyphs.filter((g) => g.removed);
  const removed = linesOf(gone);
  if (!reasons.length && !reader.glyphs.length) reasons.push('It has no text layer, which usually means it is a scan');
  // A form field keeps its value outside the page, so turning the page into a picture would leave it in the file
  const blocked = reasons.length > 0 && notes.some((a) => a.kind === 'Widget');
  if (blocked) reasons.push('It has form fields, which keep their text outside the page. Flatten the PDF first');
  return { page, mode: blocked ? 'blocked' : reasons.length ? 'picture' : 'text', reasons: [...new Set(reasons)], removed, letters: gone.map((g) => g.box), result, reader };
}

const byPage = (boxes: PageBox[]) => {
  const map = new Map<number, Box[]>();
  for (const b of boxes) if (b.width > 0 && b.height > 0) map.set(b.page, [...(map.get(b.page) ?? []), b]);
  return [...map].sort((a, b) => a[0] - b[0]);
};

/** What would happen to each page with a box on it, without changing anything. */
export async function planRedaction(bytes: Uint8Array, boxes: PageBox[]): Promise<PagePlan[]> {
  const doc = await open(bytes);
  return byPage(boxes).map(([page, list]) => {
    const { mode, reasons, removed, letters } = planPage(doc, page, list);
    return { page, mode, reasons, removed, letters };
  });
}

/** Every character of every page, for finding words. Pages that can't be read come back empty. */
export async function readGlyphs(bytes: Uint8Array): Promise<Glyph[][]> {
  const doc = await open(bytes);
  return doc.getPageIndices().map((i) => {
    const { reader, result } = readPage(doc, i, []);
    return result ? reader.glyphs : [];
  });
}

/** Boxes around every place a phrase appears, ignoring case and how the spaces are drawn. */
export function findText(pages: Glyph[][], phrase: string): PageBox[] {
  const wanted = phrase.toLowerCase().replace(/\s+/g, '');
  if (!wanted) return [];
  const found: PageBox[] = [];
  pages.forEach((glyphs, page) => {
    let text = '';
    const owner: number[] = [];
    glyphs.forEach((g, i) => {
      for (const c of g.text.toLowerCase()) {
        if (/\s/.test(c)) continue;
        text += c;
        for (let k = 0; k < c.length; k++) owner.push(i);
      }
    });
    for (let at = text.indexOf(wanted); at >= 0; at = text.indexOf(wanted, at + wanted.length)) {
      const hit = glyphs.slice(owner[at]!, owner[at + wanted.length - 1]! + 1);
      for (const line of new Set(hit.map((g) => g.line))) {
        const part = hit.filter((g) => g.line === line).map((g) => g.box);
        const b = bounds(part.flatMap((p): [number, number][] => [[p.x, p.y], [p.x + p.width, p.y + p.height]]));
        // Just inside the letters' own boxes, so the neighbours on either side are not touched
        const { sideways, box } = hit.find((g) => g.line === line)!;
        const [dx, dy] = sideways ? [box.width * 0.1, Math.min(box.height * 0.1, 0.3)] : [Math.min(box.width * 0.1, 0.3), box.height * 0.1];
        found.push({ page, x: b.x + dx, y: b.y + dy, width: b.width - 2 * dx, height: b.height - 2 * dy });
      }
    }
  });
  return found;
}

// ── Doing it ─────────────────────────────────────────────────

/** A page drawn as a picture with the boxes already burnt in. */
export interface PagePicture {
  jpeg: Uint8Array;
  /** The page's size as shown, in points. */
  width: number;
  height: number;
}

export interface RedactedPage extends PagePlan {
  /** What is painted black on a page redacted as text: the boxes, and the rest of any character they cut into. */
  painted: Box[];
}

export interface Redaction {
  bytes: Uint8Array;
  pages: RedactedPage[];
  /** What was taken out of the rest of the file. */
  cleaned: string[];
}

/** Compares two pieces of text the way a person would, without case or spacing. */
export const squash = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\s\ufffd]+/g, '');

/** Every object still reachable from the document, in one walk. */
function reachable(doc: PDFDocument): { refs: Set<PDFRef>; objects: PDFObject[] } {
  const refs = new Set<PDFRef>();
  const objects: PDFObject[] = [];
  const queue: PDFObject[] = [doc.context.trailerInfo.Root!];
  while (queue.length) {
    const item = queue.pop()!;
    if (item instanceof PDFRef) {
      if (refs.has(item)) continue;
      refs.add(item);
      const target = doc.context.lookup(item);
      if (target) queue.push(target);
      continue;
    }
    objects.push(item);
    if (item instanceof PDFArray) queue.push(...item.asArray());
    const dict = item instanceof PDFDict ? item : item instanceof PDFStream ? item.dict : null;
    if (dict) queue.push(...dict.values());
  }
  return { refs, objects };
}

/** Takes out the places a PDF keeps another copy of its text, and anything no longer part of the document. */
function clean(doc: PDFDocument, touched: number[]): string[] {
  const done: string[] = [];
  const drop = (dict: PDFDict | undefined, key: string, label: string) => {
    if (dict?.delete(N(key)) && !done.includes(label)) done.push(label);
  };
  const { catalog, context } = doc;
  if (context.trailerInfo.Info) done.push('title, author and other metadata');
  context.trailerInfo.Info = undefined;
  drop(catalog, 'Metadata', 'title, author and other metadata');
  drop(catalog, 'StructTreeRoot', 'accessibility tags');
  drop(catalog, 'MarkInfo', 'accessibility tags');
  drop(catalog, 'PieceInfo', 'data left by the program that made it');
  drop(catalog, 'SpiderInfo', 'data left by the program that made it');
  drop(catalog, 'AF', 'attached files');
  const names = catalog.get(N('Names')) && context.lookup(catalog.get(N('Names'))!);
  if (names instanceof PDFDict) {
    drop(names, 'EmbeddedFiles', 'attached files');
    drop(names, 'JavaScript', 'scripts');
  }
  for (const page of doc.getPages()) {
    drop(page.node, 'Thumb', 'page thumbnails');
    drop(page.node, 'PieceInfo', 'data left by the program that made it');
    drop(page.node, 'Metadata', 'title, author and other metadata');
    drop(page.node, 'AF', 'attached files');
  }
  for (const i of touched) for (const key of ['StructParents', 'B']) doc.getPage(i).node.delete(N(key));
  return done;
}

/** Text kept outside the pages: bookmarks are rewritten, anything else that repeats a removed line stops the save. */
function repeats(doc: PDFDocument, removed: string[]): string[] {
  const needles = removed.map(squash).filter((s) => s.length >= 4);
  const hit = (text: string) => {
    const t = squash(text);
    return t.length >= 4 && needles.some((n) => t.includes(n) || n.includes(t));
  };
  const places = new Set<string>();
  const labels: Record<string, string> = { V: 'a form field', DV: 'a form field', TU: 'a form field', Contents: 'a comment', RC: 'a comment', Subj: 'a comment', URI: 'a link address' };
  for (const object of reachable(doc).objects) {
    const dict = object instanceof PDFDict ? object : object instanceof PDFStream ? object.dict : null;
    const entries: [string, PDFObject][] = dict
      ? dict.entries().map(([k, v]) => [k.decodeText(), v])
      : object instanceof PDFArray
        ? object.asArray().map((v) => ['', v])
        : [];
    // Every CID font names its character collection, "Adobe" and "Identity" among them
    if (dict?.has(N('Registry'))) continue;
    for (const [key, value] of entries) {
      const text = value instanceof PDFRef ? doc.context.lookup(value) : value;
      if (!(text instanceof PDFString || text instanceof PDFHexString) || !hit(text.decodeText())) continue;
      if (key === 'Title' && dict && (dict.has(N('Parent')) || dict.has(N('Dest')) || dict.has(N('A')))) dict.set(N('Title'), PDFString.of('Redacted'));
      else places.add(labels[key] ?? 'data outside the pages');
    }
  }
  return [...places];
}

/**
 * The document with everything under the boxes removed. `picture` draws a page that can only be saved as an
 * image; without it such a page stops the save. Nothing is ever half done: any page that can't be handled
 * throws, and the caller has no file to offer.
 */
export async function redactPdf(bytes: Uint8Array, boxes: PageBox[], picture?: (page: number, boxes: Box[]) => Promise<PagePicture>): Promise<Redaction> {
  const doc = await open(bytes);
  const pages: RedactedPage[] = [];
  for (const [index, list] of byPage(boxes)) {
    const plan = planPage(doc, index, list);
    if (plan.mode === 'blocked' || (plan.mode === 'picture' && !picture)) throw new Error(`Page ${index + 1} cannot be redacted: ${plan.reasons.join('. ')}. Nothing was changed.`);
    const node = doc.getPage(index).node;
    let painted: Box[] = list;
    if (plan.mode === 'text') {
      // A character half under a box went whole, so the black runs on to its far edge: along its own line only,
      // and never over a letter that stays. Black over text that is still there is what this tool exists to avoid.
      const kept = plan.reader.glyphs.filter((g) => !g.removed);
      const reach = plan.reader.glyphs.flatMap((g) =>
        list
          .filter((box) => g.removed && covers([box], g))
          .map((box) => {
            const inset = 0.1 * (g.sideways ? g.box.width : g.box.height);
            const top = { x: Math.max(box.x, g.box.x), y: Math.max(box.y, g.box.y) };
            const [w, h] = overlap(box, g.box);
            return g.sideways
              ? { x: top.x, y: g.box.y + inset, width: w, height: g.box.height - 2 * inset }
              : { x: g.box.x + inset, y: top.y, width: g.box.width - 2 * inset, height: h };
          })
          .filter((r) => r.width > 0 && r.height > 0 && !list.some((box) => inside(r, box)) && !kept.some((k) => covers([r], k))),
      );
      painted = [...list, ...reach];
      const bars = painted.map((b) => `${num(b.x)} ${num(b.y)} ${num(b.width)} ${num(b.height)} re`).join('\n');
      node.set(N('Contents'), doc.context.register(doc.context.flateStream(bytesOf(`q\n${plan.result!.content}\nQ\nq\n0 g\n${bars}\nf\nQ\n`))));
      node.set(N('Resources'), pruned(doc, node.Resources(), plan.result!));
      // A link's address can say what its text said
      const notes = annotations(doc, index);
      const links = new Set(notes.filter((a) => a.kind === 'Link' && a.box && list.some((b) => meets(b, a.box!))).map((a) => a.ref));
      if (links.size) node.set(N('Annots'), doc.context.obj(notes.filter((a) => !links.has(a.ref)).map((a) => a.ref)));
    } else {
      const image = await picture!(index, list);
      const embedded = await doc.embedJpg(image.jpeg);
      node.set(N('Resources'), doc.context.obj({ XObject: { Page: embedded.ref } }));
      node.set(N('Contents'), doc.context.register(doc.context.flateStream(`q ${num(image.width)} 0 0 ${num(image.height)} 0 0 cm /Page Do Q`)));
      node.set(N('MediaBox'), doc.context.obj([0, 0, image.width, image.height]));
      node.set(N('Rotate'), PDFNumber.of(0));
      for (const key of ['CropBox', 'BleedBox', 'TrimBox', 'ArtBox', 'Annots', 'Group', 'UserUnit']) node.delete(N(key));
      node.set(N('CropBox'), doc.context.obj([0, 0, image.width, image.height]));
    }
    pages.push({ page: index, mode: plan.mode, reasons: plan.reasons, removed: plan.removed, letters: plan.letters, painted });
  }
  if (!pages.length) throw new Error('Draw a box over what should go first');

  const cleaned = clean(doc, pages.map((p) => p.page));
  const places = repeats(doc, pages.flatMap((p) => p.removed));
  if (places.length) throw new Error(`The same words are also stored in ${places.join(' and ')}, where a box on the page does not reach. Flatten the PDF or remove them there first; nothing was changed.`);
  await doc.flush();
  const { refs } = reachable(doc);
  for (const [ref] of doc.context.enumerateIndirectObjects()) if (!refs.has(ref)) doc.context.delete(ref);
  return { bytes: await doc.save({ updateFieldAppearances: false }), pages, cleaned };
}
