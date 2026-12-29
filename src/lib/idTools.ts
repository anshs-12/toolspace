/**
 * India ID jobs: masking Aadhaar/PAN numbers, passport photos and ID cards
 * front-and-back. Pure geometry and pattern finding; the tools draw on canvas.
 * Everything happens in the tab: an identity document is the last file that
 * should be uploaded to a stranger's server to be made safer.
 */

/** A mask box in fractions of the page/image it sits on (0-1, from top-left). */
export interface MaskBox {
  x: number;
  y: number;
  w: number;
  h: number;
  /** What it hides, for the checklist: 'Aadhaar', 'PAN', 'VID' or 'Manual'. */
  kind: string;
}

export interface IdMatch {
  kind: 'Aadhaar' | 'PAN' | 'VID';
  /** Character range in the text item that should be covered. */
  from: number;
  to: number;
  /** The whole match, for length checks; never shown to anyone. */
  text: string;
}

/**
 * Find Aadhaar (12 digits, first 8 to hide), VID (16 digits, first 12 to hide)
 * and PAN (ABCDE1234F, all but last 4 to hide) in one line of text.
 * Digit groups may be spaced or hyphenated the way cards print them.
 */
export function findIdMatches(text: string): IdMatch[] {
  const out: IdMatch[] = [];
  const claimed: [number, number][] = [];
  const free = (from: number, to: number) => !claimed.some(([a, b]) => from < b && to > a);

  // VID first: 16 digits would otherwise look like a 12-digit number plus 4.
  for (const m of text.matchAll(/(?<!\d)(?:\d[ -]?){15}\d(?!\d)/g)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length !== 16) continue;
    const from = m.index;
    const to = from + m[0].length;
    // Hide the first 12 digits: cover up to just before the last group of 4.
    let seen = 0;
    let cut = to;
    for (let i = from; i < to; i++) {
      if (/\d/.test(text[i]!)) seen++;
      if (seen === 12) {
        cut = i + 1;
        break;
      }
    }
    if (free(from, to)) {
      claimed.push([from, to]);
      out.push({ kind: 'VID', from, to: cut, text: m[0] });
    }
  }

  for (const m of text.matchAll(/(?<!\d)[2-9](?:[ -]?\d){11}(?!\d)/g)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length !== 12) continue;
    const from = m.index;
    const to = from + m[0].length;
    let seen = 0;
    let cut = to;
    for (let i = from; i < to; i++) {
      if (/\d/.test(text[i]!)) seen++;
      if (seen === 8) {
        cut = i + 1;
        break;
      }
    }
    if (free(from, to)) {
      claimed.push([from, to]);
      out.push({ kind: 'Aadhaar', from, to: cut, text: m[0] });
    }
  }

  for (const m of text.matchAll(/(?<![A-Za-z0-9])[A-Za-z]{5}\d{4}[A-Za-z](?![A-Za-z0-9])/g)) {
    const from = m.index;
    const to = from + m[0].length;
    if (free(from, to)) {
      claimed.push([from, to]);
      // Hide all but the last 4 characters.
      out.push({ kind: 'PAN', from, to: to - 4, text: m[0] });
    }
  }

  return out.sort((a, b) => a.from - b.from);
}

/** Passport photo: 35 x 45 mm. At 300 dpi that is 413 x 531 px. */
export const PASSPORT = { widthMm: 35, heightMm: 45, widthPx: 413, heightPx: 531, minBytes: 20_000, maxBytes: 50_000 };

export interface SheetLayout {
  cols: number;
  rows: number;
  /** Top-left of each photo, in mm from the sheet's top-left. */
  cells: { x: number; y: number }[];
}

/** Grid of 35x45mm photos centred on a sheet, with a small cutting gap. */
export function passportSheet(sheetWidthMm: number, sheetHeightMm: number, gapMm = 3): SheetLayout {
  const cols = Math.max(1, Math.floor((sheetWidthMm + gapMm) / (PASSPORT.widthMm + gapMm)));
  const rows = Math.max(1, Math.floor((sheetHeightMm + gapMm) / (PASSPORT.heightMm + gapMm)));
  const gridW = cols * PASSPORT.widthMm + (cols - 1) * gapMm;
  const gridH = rows * PASSPORT.heightMm + (rows - 1) * gapMm;
  const startX = (sheetWidthMm - gridW) / 2;
  const startY = (sheetHeightMm - gridH) / 2;
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ x: startX + c * (PASSPORT.widthMm + gapMm), y: startY + r * (PASSPORT.heightMm + gapMm) });
    }
  }
  return { cols, rows, cells };
}

/** A standard ID card (Aadhaar/PAN/licence) is 85.6 x 54 mm. */
export const ID_CARD = { widthMm: 85.6, heightMm: 54 };
export const A4 = { widthMm: 210, heightMm: 297 };
export const MM_TO_PT = 72 / 25.4;

/** Where the two card sides sit on an A4 page, in mm, stacked with room to sign below. */
export function idPageLayout(): { front: { x: number; y: number }; back: { x: number; y: number }; cardW: number; cardH: number } {
  const cardW = ID_CARD.widthMm * 1.6; // enlarged for photocopy legibility, still true to shape
  const cardH = ID_CARD.heightMm * 1.6;
  const x = (A4.widthMm - cardW) / 2;
  return { front: { x, y: 30 }, back: { x, y: 30 + cardH + 14 }, cardW, cardH };
}
