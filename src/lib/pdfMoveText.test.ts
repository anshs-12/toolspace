import { describe, expect, it } from 'vitest';
import { PDFArray, PDFDocument, PDFName, PDFRawStream, StandardFonts } from 'pdf-lib';
import { inflateSync } from 'node:zlib';
import { moveTextInPdf, readTextRuns, runAt } from './pdfMoveText';

/** Each page's own content stream, decoded. */
function pageStreams(doc: PDFDocument): string[] {
  return doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const refs = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    return refs
      .map((ref) => doc.context.lookup(ref))
      .map((stream) => {
        if (!(stream instanceof PDFRawStream)) return '';
        const raw = Buffer.from(stream.getContents());
        try {
          return (raw[0] === 0x78 ? inflateSync(raw) : raw).toString('latin1');
        } catch {
          return raw.toString('latin1');
        }
      })
      .join('\n');
  });
}

/** Three lines, one above the other, so a move has neighbours to leave alone. */
async function threeLines(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  page.drawText('Top line', { x: 72, y: 700, size: 18, font });
  page.drawText('Middle line', { x: 72, y: 640, size: 14, font });
  page.drawText('Bottom line', { x: 72, y: 600, size: 14, font });
  return doc.save();
}

describe('moving a line of text that is already on the page', () => {
  it('reads every run with the place it lands on the page', async () => {
    const doc = await PDFDocument.load(await threeLines());
    const runs = readTextRuns(pageStreams(doc)[0]!);
    expect(runs).toHaveLength(3);
    expect(runs.map((run) => [run.x, run.y])).toEqual([
      [72, 700],
      [72, 640],
      [72, 600],
    ]);
    expect(runAt(runs, 73, 641)?.y).toBe(640);
    expect(runAt(runs, 300, 300)).toBeNull();
  });

  it('moves one line and leaves the others exactly where they were', async () => {
    const out = await moveTextInPdf(await threeLines(), [{ page: 0, x: 72, y: 640, width: 80, height: 14, dx: 100, dy: -50 }]);
    const doc = await PDFDocument.load(out);
    const runs = readTextRuns(pageStreams(doc)[0]!);
    expect(runs).toHaveLength(3);
    expect(runs.map((run) => [run.x, run.y])).toEqual([
      [72, 700],
      [172, 590],
      [72, 600],
    ]);
  });

  it('leaves curly quotes and dashes elsewhere on the page as they were', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([612, 792]);
    page.node.setFontDictionary(PDFName.of('F1'), (await doc.embedFont(StandardFonts.Helvetica)).ref);
    // Written as raw bytes 0x93, 0x94 and 0x97, the way most PDF writers store them
    const drawn = Uint8Array.from('BT /F1 14 Tf 72 700 Td (\x93quoted\x94 \x97 dash) Tj 0 -60 Td (Move me) Tj ET', (c) => c.charCodeAt(0));
    page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(drawn)));
    const out = await PDFDocument.load(await moveTextInPdf(await doc.save(), [{ page: 0, x: 72, y: 640, width: 60, height: 14, dx: 0, dy: -50 }]));
    expect(pageStreams(out)[0]).toContain('(\x93quoted\x94 \x97 dash) Tj');
  });

  it('moves the line on the page it was picked on, and only that page', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    doc.addPage([612, 792]).drawText('Page one', { x: 72, y: 700, size: 14, font });
    doc.addPage([612, 792]).drawText('Page two', { x: 72, y: 700, size: 14, font });
    const out = await moveTextInPdf(await doc.save(), [{ page: 1, x: 72, y: 700, width: 60, height: 14, dx: 40, dy: 20 }]);
    const moved = await PDFDocument.load(out);
    const streams = pageStreams(moved);
    expect(readTextRuns(streams[0]!).map((run) => [run.x, run.y])).toEqual([[72, 700]]);
    expect(readTextRuns(streams[1]!).map((run) => [run.x, run.y])).toEqual([[112, 720]]);
  });

  it('refuses rather than half-moving a page when the line is not there', async () => {
    await expect(moveTextInPdf(await threeLines(), [{ page: 0, x: 300, y: 300, width: 60, height: 14, dx: 40, dy: 20 }])).rejects.toThrow(/could not be found/);
  });

  it('moves every run of a line, not just the first, when a line is split into two', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([612, 792]);
    page.drawText('Bold', { x: 72, y: 500, size: 14, font });
    page.drawText('tail', { x: 110, y: 500, size: 14, font });
    page.drawText('Neighbour', { x: 72, y: 470, size: 14, font });
    const out = await moveTextInPdf(await doc.save(), [{ page: 0, x: 72, y: 500, width: 62, height: 14, dx: 30, dy: 40 }]);
    const runs = readTextRuns(pageStreams(await PDFDocument.load(out))[0]!);
    expect(runs.map((run) => [run.x, run.y])).toEqual([
      [102, 540],
      [140, 540],
      [72, 470],
    ]);
  });

  it('keeps the text as text: the words are still in the stream, once', async () => {
    const out = await moveTextInPdf(await threeLines(), [{ page: 0, x: 72, y: 700, width: 70, height: 18, dx: 20, dy: -300 }]);
    const stream = pageStreams(await PDFDocument.load(out))[0]!;
    const hex = (text: string) => Buffer.from(text, 'latin1').toString('hex').toUpperCase();
    const shows = stream.match(/Tj/g) ?? [];
    expect(shows).toHaveLength(3);
    expect(stream.toUpperCase().split(hex('Top line')).length - 1).toBe(1);
  });
});
