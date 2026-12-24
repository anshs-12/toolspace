/**
 * Moving a line that is already on the page. The position is rewritten in the
 * page's own content stream: the words stay the same words, in the same font, at
 * the same size. Nothing is drawn over the old place, and nothing is rasterised,
 * so the text layer survives and the line can still be searched and selected.
 *
 * The rewrite is a translation wrapped around the one show-text operator that
 * draws the line. The text matrix itself is untouched, so every other line on the
 * page keeps its position.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { apply, bytesOf, latin1, multiply, tokenize, type Matrix, type Token } from './pdfContent';

/** One show-text operator in a content stream, and where its text lands on the page. */
export interface TextRun {
  /** The operator that draws it: Tj, TJ, ' or ". */
  op: string;
  /** Where the operator's operands start, and where the operator ends, in the decoded stream. */
  start: number;
  end: number;
  /** The text origin in page points, measured from the bottom left. */
  x: number;
  y: number;
  /** The transform in force when the operator runs. */
  ctm: [number, number, number, number, number, number];
}

/** A line the user dragged: which page, the box it covered, and how far it moved. */
export interface TextMove {
  /** 0-based page in the document being saved. */
  page: number;
  /** The line's box before the drag, in page points from the bottom left. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** How far it moved, in page points. Positive y is up the page. */
  dx: number;
  dy: number;
}

/** How close a run has to be to the picked-up point to be the line the user meant. */
const MATCH_POINTS = 3;

/** Every run of text on a page, with where it sits, in the order the stream draws it. */
export function readTextRuns(source: string): TextRun[] {
  const tokens = tokenize(source);
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  let matrix: Matrix = [1, 0, 0, 1, 0, 0];
  let line: Matrix = [1, 0, 0, 1, 0, 0];
  let leading = 0;
  const saved: { ctm: Matrix; leading: number }[] = [];
  let operands: Token[] = [];
  const runs: TextRun[] = [];

  for (const token of tokens) {
    if (token.t === 'comment') continue;
    if (token.t !== 'op') {
      operands.push(token);
      continue;
    }
    const numbers = operands.filter((o) => o.t === 'num').map((o) => o.v!);
    switch (token.raw) {
      case 'q':
        saved.push({ ctm, leading });
        break;
      case 'Q': {
        const back = saved.pop();
        if (back) {
          ctm = back.ctm;
          leading = back.leading;
        }
        break;
      }
      case 'cm':
        if (numbers.length >= 6) ctm = multiply(numbers.slice(-6) as Matrix, ctm);
        break;
      case 'BT':
        matrix = [1, 0, 0, 1, 0, 0];
        line = matrix;
        break;
      case 'Tm':
        if (numbers.length >= 6) {
          matrix = numbers.slice(-6) as Matrix;
          line = matrix;
        }
        break;
      case 'Td':
      case 'TD':
        if (numbers.length >= 2) {
          const [tx, ty] = numbers.slice(-2) as [number, number];
          if (token.raw === 'TD') leading = -ty;
          line = multiply([1, 0, 0, 1, tx, ty], line);
          matrix = line;
        }
        break;
      case 'TL':
        if (numbers.length) leading = numbers[numbers.length - 1]!;
        break;
      case 'T*':
        line = multiply([1, 0, 0, 1, 0, -leading], line);
        matrix = line;
        break;
      case 'Tj':
      case 'TJ':
      case "'":
      case '"': {
        if (token.raw === "'" || token.raw === '"') {
          line = multiply([1, 0, 0, 1, 0, -leading], line);
          matrix = line;
        }
        const [x, y] = apply(ctm, matrix[4], matrix[5]);
        const first = operands[0];
        const last = operands[operands.length - 1];
        runs.push({ op: token.raw, start: first ? first.s : token.s, end: token.e, x, y, ctm });
        break;
      }
    }
    operands = [];
  }
  return runs;
}

/** The run nearest a point on the page, or null when no run starts near it. */
export function runAt(runs: TextRun[], x: number, y: number): TextRun | null {
  let best: TextRun | null = null;
  let bestDistance = MATCH_POINTS;
  for (const run of runs) {
    const distance = Math.hypot(run.x - x, run.y - y);
    if (distance <= bestDistance) {
      best = run;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Every run inside a line's box. A line is often more than one run - a change of
 * font or a word set in bold splits it - so the whole box moves, not its first run.
 */
export function runsIn(runs: TextRun[], move: TextMove): TextRun[] {
  const width = Math.max(move.width, 1);
  const height = Math.max(move.height, 1);
  const left = move.x - 1;
  const right = move.x + width + 1;
  const low = move.y - height * 0.25;
  const high = move.y + height * 0.9;
  return runs.filter((run) => run.x >= left && run.x <= right && run.y >= low && run.y <= high);
}

/**
 * The stream with one run's translation rewritten. The delta is given in page
 * points; a page whose content is already inside a transform gets it converted,
 * so the line lands where the user dropped it whatever the page's own scale.
 */
export function moveTextRun(source: string, run: TextRun, dx: number, dy: number): string {
  const [a, b, c, d] = run.ctm;
  const det = a * d - b * c || 1;
  const x = (d * dx - c * dy) / det;
  const y = (-b * dx + a * dy) / det;
  const wrap = `q 1 0 0 1 ${x.toFixed(4)} ${y.toFixed(4)} cm `;
  return `${source.slice(0, run.start)}${wrap}${source.slice(run.start, run.end)} Q ${source.slice(run.end)}`;
}

/** zlib-inflates a stream; throws when the bytes are not zlib. */
async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

const filtersOf = (dict: PDFDict): string[] => {
  const filter = dict.get(PDFName.of('Filter'));
  if (!filter) return [];
  const list = filter instanceof PDFArray ? filter.asArray().map((item) => String(item)) : [String(filter)];
  return list.map((item) => item.replace(/^\//, ''));
};

/** Every page's content stream, decoded and joined in the order it is drawn. */
async function pageContent(doc: PDFDocument, index: number): Promise<string> {
  const page = doc.getPage(index);
  const contents = page.node.get(PDFName.of('Contents'));
  const resolved = contents ? doc.context.lookup(contents) : undefined;
  const refs = resolved instanceof PDFArray ? resolved.asArray() : contents ? [contents] : [];
  const parts: string[] = [];
  for (const ref of refs) {
    const stream = doc.context.lookup(ref);
    if (!(stream instanceof PDFRawStream)) continue;
    const filters = filtersOf(stream.dict);
    const raw = stream.getContents();
    if (!filters.length) {
      parts.push(latin1(raw));
      continue;
    }
    if (filters.length !== 1 || (filters[0] !== 'FlateDecode' && filters[0] !== 'Fl')) {
      throw new Error('This page stores its drawing in a form this tool cannot rewrite, so nothing was changed');
    }
    try {
      parts.push(latin1(await inflate(raw)));
    } catch {
      throw new Error('This page stores its drawing in a form this tool cannot rewrite, so nothing was changed');
    }
  }
  return parts.join('\n');
}

/**
 * The document with the lines the user dragged moved. A line that cannot be
 * found where it was picked up stops the whole save: a half-moved page would be
 * worse than none.
 */
export async function moveTextInPdf(bytes: Uint8Array, moves: TextMove[]): Promise<Uint8Array> {
  if (!moves.length) return bytes;
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  const byPage = new Map<number, TextMove[]>();
  for (const move of moves) {
    if (move.page < 0 || move.page >= doc.getPageCount()) continue;
    byPage.set(move.page, [...(byPage.get(move.page) ?? []), move]);
  }

  for (const [index, pageMoves] of byPage) {
    const source = await pageContent(doc, index);
    const runs = readTextRuns(source);
    const chosen: { run: TextRun; move: TextMove }[] = [];
    for (const move of pageMoves) {
      const inside = runsIn(runs, move);
      if (!inside.length) throw new Error(`A line on page ${index + 1} could not be found in the page's content stream, so nothing was changed`);
      for (const run of inside) {
        if (chosen.some((entry) => entry.run === run)) throw new Error(`Two lines on page ${index + 1} landed on the same text, so nothing was changed`);
        chosen.push({ run, move });
      }
    }
    // From the end of the stream backwards, so each insertion leaves the earlier offsets alone.
    chosen.sort((one, two) => two.run.start - one.run.start);
    let next = source;
    for (const { run, move } of chosen) next = moveTextRun(next, run, move.dx, move.dy);
    const page = doc.getPage(index);
    page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(bytesOf(next))));
  }
  return doc.save();
}
