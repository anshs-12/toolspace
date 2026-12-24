import { describe, expect, it } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFString, StandardFonts, decodePDFRawStream, degrees, rgb } from 'pdf-lib';
import { rng } from '@/test/random';
import { bytesOf, latin1 } from './pdfContent';
import { covers, findText, planRedaction, readGlyphs, redactPdf, squash, type PageBox } from './pdfRedact';
import { checkRedaction, everyString, pictureOf, type Reader } from './pdfRedactCheck';

const SECRET = 'Zebulon Quarkmeister';

async function reader(): Promise<Reader> {
  return {
    lib: (await import('pdfjs-dist/legacy/build/pdf.mjs')) as unknown as Reader['lib'],
    options: { standardFontDataUrl: `${process.cwd()}/node_modules/pdfjs-dist/standard_fonts/`, isEvalSupported: false, verbosity: 0 },
    canvas(width, height) {
      const canvas = createCanvas(width, height);
      return { canvas, context: canvas.getContext('2d') } as unknown as ReturnType<Reader['canvas']>;
    },
  };
}
const encode = async (canvas: HTMLCanvasElement) => new Uint8Array((canvas as unknown as { toBuffer(kind: string, quality: number): Buffer }).toBuffer('image/jpeg', 92));

/** The whole proof: redact, read it back with pdf.js, draw it, and look through every byte for the words. */
async function prove(bytes: Uint8Array, boxes: PageBox[], secret = SECRET) {
  const r = await reader();
  const result = await redactPdf(bytes, boxes, pictureOf(r, bytes, encode));
  const check = await checkRedaction(r, bytes, result);
  expect(check.problems).toEqual([]);
  const wanted = [secret, ...secret.split(' ')].map(squash);
  for (const text of await everyString(result.bytes)) {
    const plain = squash(text);
    // Two bytes to a character, as metadata and some fonts write it
    const wide = squash(text.split('\0').join(''));
    for (const w of wanted) expect(plain.includes(w) || wide.includes(w), `found "${w}"`).toBe(false);
  }
  return { result, check };
}

const find = async (bytes: Uint8Array, phrase = SECRET) => findText(await readGlyphs(bytes), phrase);

/** A page with its content stream written by hand. */
async function page(content: string, { resources = {}, setup }: { resources?: Record<string, string>; setup?: (doc: PDFDocument) => void | Promise<void> } = {}) {
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([612, 792]);
  sheet.node.setFontDictionary(PDFName.of('F1'), (await doc.embedFont(StandardFonts.Helvetica)).ref);
  sheet.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(bytesOf(content))));
  for (const [key, form] of Object.entries(resources)) {
    const ref = doc.context.register(
      doc.context.flateStream(bytesOf(form), { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 612, 792], Resources: { Font: { F1: (await doc.embedFont(StandardFonts.Helvetica)).ref } } }),
    );
    sheet.node.setXObject(PDFName.of(key), ref);
  }
  await setup?.(doc);
  return doc.save();
}
const contentOf = async (bytes: Uint8Array, index = 0) => {
  const doc = await PDFDocument.load(bytes);
  return latin1(decodePDFRawStream(doc.context.lookup(doc.getPage(index).node.get(PDFName.of('Contents'))) as PDFRawStream).decode());
};

describe('redacting text', () => {
  it('takes a name out of the middle of a line and leaves the rest exactly where it was', async () => {
    const bytes = await page(`BT /F1 14 Tf 72 700 Td (Paid to ${SECRET} on Friday) Tj 0 -20 Td (The next line stays) Tj ET`);
    const { result } = await prove(bytes, await find(bytes));
    expect(result.pages).toMatchObject([{ page: 0, mode: 'text', removed: [SECRET] }]);
    const glyphs = (await readGlyphs(result.bytes))[0]!;
    const before = (await readGlyphs(bytes))[0]!;
    expect(glyphs.map((g) => g.text).join('')).toBe('Paid to  on FridayThe next line stays');
    const kept = before.filter((g) => !covers(result.pages[0]!.painted, g));
    glyphs.forEach((g, i) => expect(g.box.x).toBeCloseTo(kept[i]!.box.x, 2));
  });

  it('does not write down the widths or places of what it removed', async () => {
    // One operator per letter, each at its own spot: the pattern of gaps alone can give a name away
    const letters = [...SECRET.replace(' ', '')].map((c, i) => `1 0 0 1 ${72 + i * 11.37} 700 Tm (${c}) Tj`).join('\n');
    const bytes = await page(`BT /F1 14 Tf 1 0 0 1 72 740 Tm (Before) Tj ${letters} 1 0 0 1 72 660 Tm (After) Tj ET`);
    const { result } = await prove(bytes, [{ page: 0, x: 60, y: 696, width: 300, height: 16 }]);
    const content = await contentOf(result.bytes);
    expect(content.match(/Tm/g)).toHaveLength(2);
    expect(content).not.toMatch(/\.37|94\.74/);
  });

  it('handles kerned text, word spacing, scaling, rise and the quote operators', async () => {
    const bytes = await page(
      `BT /F1 12 Tf 14 TL 2 Tw 0.5 Tc 90 Tz 72 700 Td [(Pay ) -120 (Zebu) 40 (lon Quark) -30 (meister now)] TJ (second ${SECRET} line) ' 1 0.2 (third ${SECRET} line) " 3 Ts T* (raised ${SECRET} line) Tj ET`,
    );
    const boxes = await find(bytes);
    expect(boxes).toHaveLength(4);
    const { result } = await prove(bytes, boxes);
    expect(squash((await readGlyphs(result.bytes))[0]!.map((g) => g.text).join(''))).toBe('paynowsecondlinethirdlineraisedline');
  });

  it('finds escaped, octal and hex strings', async () => {
    const hex = Buffer.from(SECRET, 'latin1').toString('hex');
    const bytes = await page(`BT /F1 14 Tf 72 700 Td (\\132ebulon Quark\\\nmeister \\(x\\)) Tj 0 -30 Td <${hex}> Tj ET`);
    const boxes = await find(bytes);
    expect(boxes).toHaveLength(2);
    await prove(bytes, boxes);
  });

  it('cuts text inside a form, for this page only, and nested two deep', async () => {
    const bytes = await page('BT /F1 12 Tf 72 740 Td (Top) Tj ET q 1 0 0 1 0 -50 cm /Fm0 Do Q /Fm0 Do', { resources: { Fm0: `BT /F1 14 Tf 72 700 Td (For ${SECRET} only) Tj ET` } });
    const boxes = await find(bytes);
    expect(boxes).toHaveLength(2);
    const { result } = await prove(bytes, boxes);
    expect((await readGlyphs(result.bytes))[0]!.map((g) => g.text).join('')).toBe('TopFor  onlyFor  only');
  });

  it('reads two-byte fonts and their real widths', async () => {
    const doc = await PDFDocument.create();
    const sheet = doc.addPage([612, 792]);
    // CIDs are the characters shifted by one, so nothing here is readable without the ToUnicode table
    const cids = (t: string) => [...t].map((c) => (c.charCodeAt(0) + 1).toString(16).padStart(4, '0')).join('');
    const cmap = doc.context.register(doc.context.flateStream('1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfrange <0021> <007f> <0020> endbfrange'));
    const font = doc.context.register(
      doc.context.obj({
        Type: 'Font', Subtype: 'Type0', BaseFont: 'Test', Encoding: 'Identity-H', ToUnicode: cmap,
        DescendantFonts: [{ Type: 'Font', Subtype: 'CIDFontType2', BaseFont: 'Test', DW: 600, W: [0x21, [300], 0x40, 0x50, 650], CIDSystemInfo: { Registry: PDFString.of('Adobe'), Ordering: PDFString.of('Identity'), Supplement: 0 } }],
      }),
    );
    sheet.node.setFontDictionary(PDFName.of('F2'), font);
    sheet.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(`BT /F2 14 Tf 72 700 Td <${cids(`Dear ${SECRET}, hello`)}> Tj ET`)));
    const bytes = await doc.save();
    const result = await redactPdf(bytes, await find(bytes));
    expect((await readGlyphs(result.bytes))[0]!.map((g) => g.text).join('')).toBe('Dear , hello');
    expect((await everyString(result.bytes)).join('').includes(cids('Quark'))).toBe(false);
    expect(await contentOf(result.bytes)).not.toContain(cids('Quark'));
  });

  it('works on a turned page and on turned text', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.TimesRoman);
    const sheet = doc.addPage([612, 792]);
    sheet.setRotation(degrees(90));
    sheet.drawText(`Up ${SECRET} up`, { x: 300, y: 100, size: 16, font, rotate: degrees(90) });
    sheet.drawText('Level', { x: 72, y: 72, size: 16, font });
    const bytes = await doc.save();
    const { result } = await prove(bytes, await find(bytes));
    expect((await readGlyphs(result.bytes))[0]!.map((g) => g.text).join('')).toBe('Up  upLevel');
  });

  it('finds every letter of a phrase, whatever the size, the direction or the neighbours', async () => {
    for (const size of [4, 9, 30]) {
      for (const turn of [0, 90, 180, 270, 30]) {
        const doc = await PDFDocument.create();
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        doc.addPage([900, 900]).drawText(`AV${SECRET}AW`, { x: 450, y: 450, size, font, rotate: degrees(turn) });
        const bytes = await doc.save();
        const { pages } = await redactPdf(bytes, await find(bytes));
        expect(squash(pages[0]!.removed.join('')), `${size}pt at ${turn}`).toContain(squash(SECRET));
        // Straight text loses nothing else
        if (turn % 90 === 0) expect(pages[0]!.removed, `${size}pt at ${turn}`).toEqual([SECRET]);
      }
    }
  });

  it('holds for random pages and random boxes', async () => {
    const rand = rng(12);
    const pick = (n: number) => Math.floor(rand() * n);
    const r = await reader();
    for (let round = 0; round < 40; round++) {
      let body = '';
      for (let i = 0; i < 12; i++) {
        const text = Array.from({ length: 3 + pick(25) }, () => 'abcdefgh IJKLMN.,-019'[pick(21)]).join('');
        const turn = [[1, 0, 0, 1], [0, 1, -1, 0], [1.4, 0, 0, 1.4], [1, 0, 0.2, 1]][pick(4)]!;
        body += `q ${pick(2) ? '1 0 0 1 5 7' : '0.8 0 0 0.8 20 9'} cm BT ${pick(4) / 4} Tc ${pick(5)} Tw ${80 + pick(50)} Tz ${pick(3)} Ts ${10 + pick(6)} TL /F1 ${6 + pick(14)} Tf ${turn.join(' ')} ${60 + pick(300)} ${80 + pick(550)} Tm (${text}) Tj T* [(${text}) ${pick(900) - 400} (${text.slice(0, 5)})] TJ (${text.slice(3)}) ' ET Q\n`;
      }
      const bytes = await page(body);
      const boxes = Array.from({ length: 1 + pick(3) }, () => ({ page: 0, x: pick(400), y: pick(650), width: 5 + pick(200), height: 4 + pick(60) }));
      const before = (await readGlyphs(bytes))[0]!;
      const result = await redactPdf(bytes, boxes);
      const after = (await readGlyphs(result.bytes))[0]!;
      const stays = before.filter((g) => !covers(boxes, g));
      expect(after.length, `round ${round}`).toBe(stays.length);
      after.forEach((g, i) => {
        expect(g.text).toBe(stays[i]!.text);
        expect(Math.hypot(g.box.x - stays[i]!.box.x, g.box.y - stays[i]!.box.y)).toBeLessThan(0.02);
      });
      expect((await checkRedaction(r, bytes, result)).problems, `round ${round}`).toEqual([]);
    }
  }, 60_000);

  it('takes invisible text too, the kind a scanner lays over a picture', async () => {
    const bytes = await page(`BT 3 Tr /F1 14 Tf 72 700 Td (${SECRET}) Tj ET`);
    await prove(bytes, await find(bytes));
  });

  it('removes a character that is only half under the box, and keeps the line above', async () => {
    const bytes = await page('BT /F1 14 Tf 72 716 Td (Line above) Tj 0 -16 Td (Line below) Tj ET');
    const glyphs = (await readGlyphs(bytes))[0]!;
    const l = glyphs[10]!.box;
    const result = await redactPdf(bytes, [{ page: 0, x: l.x + l.width / 2, y: 698, width: 30, height: 10 }]);
    expect(result.pages[0]!.removed[0]!.startsWith('L')).toBe(true);
    expect((await readGlyphs(result.bytes))[0]!.map((g) => g.text).join('')).toContain('Line above');
  });
});

describe('the other places a PDF keeps its words', () => {
  it('clears metadata, tags, marks, thumbnails, attachments, old versions, bookmarks and links', async () => {
    const bytes = await page(`/Span <</ActualText (${SECRET})>> BDC BT /F1 14 Tf 72 700 Td (${SECRET}) Tj ET EMC BT /F1 14 Tf 72 600 Td (Other) Tj ET`, {
      async setup(doc) {
        const { context, catalog } = doc;
        doc.setTitle(SECRET);
        doc.setAuthor(SECRET);
        const N = PDFName.of;
        catalog.set(N('Metadata'), context.register(context.stream(`<dc:title>${SECRET}</dc:title>`)));
        catalog.set(N('StructTreeRoot'), context.register(context.obj({ K: [{ ActualText: PDFHexString.fromText(SECRET) }] })));
        const root = context.nextRef();
        const item = context.register(context.obj({ Title: PDFHexString.fromText(`Letter to ${SECRET}`), Parent: root }));
        context.assign(root, context.obj({ First: item, Last: item, Count: 1 }));
        catalog.set(N('Outlines'), root);
        await doc.attach(Buffer.from(SECRET), 'source.txt', { mimeType: 'text/plain' });
        const node = doc.getPage(0).node;
        node.set(N('PieceInfo'), context.obj({ App: { Private: PDFString.of(SECRET) } }));
        node.set(N('Annots'), context.obj([{ Type: 'Annot', Subtype: 'Link', Rect: [72, 695, 220, 715], A: { S: 'URI', URI: PDFString.of('mailto:zebulonquarkmeister@example.com') } }]));
        // An older copy of the page that nothing points at any more
        context.register(context.flateStream(`BT (${SECRET}) Tj ET`));
      },
    });
    const { result } = await prove(bytes, await find(bytes));
    expect(result.cleaned).toEqual(expect.arrayContaining(['title, author and other metadata', 'accessibility tags', 'attached files']));
    expect(latin1(result.bytes)).not.toContain('Quarkmeister');
  });

  it('stops when a comment or field elsewhere repeats the words', async () => {
    const bytes = await page(`BT /F1 14 Tf 72 700 Td (${SECRET}) Tj ET`, {
      setup(doc) {
        doc.getPage(0).node.set(PDFName.of('Annots'), doc.context.obj([{ Type: 'Annot', Subtype: 'Text', Rect: [10, 10, 30, 30], Contents: PDFString.of(`Ask ${SECRET}`) }]));
      },
    });
    await expect(redactPdf(bytes, await find(bytes))).rejects.toThrow(/also stored in a comment/);
  });

  it('says when the same words are still readable on another page', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 0; i < 3; i++) doc.addPage([612, 792]).drawText(i === 1 ? 'Nothing here' : SECRET, { x: 72, y: 700, size: 14, font });
    const bytes = await doc.save();
    const r = await reader();
    const result = await redactPdf(bytes, (await find(bytes)).slice(0, 1));
    const check = await checkRedaction(r, bytes, result);
    expect(check).toEqual({ ok: true, problems: [], alsoOn: [{ text: SECRET, pages: [2] }] });
  });
});

describe('pages that cannot be redacted as text', () => {
  const only = [{ page: 0, x: 60, y: 690, width: 300, height: 30 }];

  it('makes a picture of the page when a drawing or a picture lies under the box, and calls it one', async () => {
    const curve = await page(`BT /F1 14 Tf 72 700 Td (${SECRET}) Tj ET 340 680 m 350 700 380 700 390 730 c S`);
    const { result } = await prove(curve, only);
    expect(result.pages[0]).toMatchObject({ mode: 'picture', reasons: ['A drawing lies partly under a box'] });
    expect((await readGlyphs(result.bytes))[0]).toEqual([]);
    const image = await page('q 100 0 0 50 100 680 cm BI /W 1 /H 1 /CS /RGB /BPC 8 ID \x80(\xff EI Q');
    expect((await planRedaction(image, only))[0]).toMatchObject({ mode: 'picture', reasons: ['A picture lies under a box'] });
  });

  it('leaves table lines and backgrounds alone, and removes a drawing wholly under the box', async () => {
    const bytes = await page(`0.9 g 40 600 500 150 re f 0 G 40 700 m 540 700 l S 100 700 m 110 712 120 712 130 700 c f 0 g BT /F1 14 Tf 72 700 Td (${SECRET}) Tj ET`);
    const { result } = await prove(bytes, only);
    expect(result.pages[0]!.mode).toBe('text');
    expect(await contentOf(result.bytes)).not.toMatch(/ c\b/);
  });

  it('will not read what it is unsure of: shape fonts, vertical text, text in patterns, scans', async () => {
    const odd = (font: Record<string, unknown>) =>
      page('BT /F9 14 Tf 72 700 Td (abc) Tj ET', { setup: (doc) => doc.getPage(0).node.setFontDictionary(PDFName.of('F9'), doc.context.register(doc.context.obj(font as never))) });
    const reason = async (bytes: Uint8Array) => (await planRedaction(bytes, only))[0]!;
    expect((await reason(await odd({ Type: 'Font', Subtype: 'Type3' }))).reasons[0]).toMatch(/drawn as shapes/);
    expect((await reason(await odd({ Type: 'Font', Subtype: 'Type0', Encoding: 'Identity-V' }))).reasons[0]).toMatch(/vertical/);
    expect((await reason(await odd({ Type: 'Font', Subtype: 'TrueType', BaseFont: 'Mystery' }))).reasons[0]).toMatch(/how wide/);
    expect((await reason(await page('0 0 10 10 re f'))).reasons[0]).toMatch(/scan/);
    await expect(redactPdf(await odd({ Type: 'Font', Subtype: 'Type3' }), only)).rejects.toThrow(/Page 1 cannot be redacted.*Nothing was changed/);
  });

  it('refuses a page with form fields it would have to turn into a picture, and an encrypted file', async () => {
    const doc = await PDFDocument.create();
    const sheet = doc.addPage([612, 792]);
    const field = doc.getForm().createTextField('name');
    field.setText(SECRET);
    field.addToPage(sheet, { x: 72, y: 690, width: 200, height: 24, borderColor: rgb(0, 0, 0) });
    const bytes = await doc.save();
    expect((await planRedaction(bytes, only))[0]!.mode).toBe('blocked');
    const locked = await PDFDocument.create();
    locked.addPage();
    locked.context.trailerInfo.Encrypt = locked.context.register(locked.context.obj({ Filter: 'Standard' }));
    await expect(redactPdf(await locked.save(), only)).rejects.toThrow(/encrypted/);
  });
});

describe('the check itself', () => {
  it('fails a file that was only painted over', async () => {
    const bytes = await page(`BT /F1 14 Tf 72 700 Td (${SECRET}) Tj ET`);
    const boxes = await find(bytes);
    const real = await redactPdf(bytes, boxes);
    const doc = await PDFDocument.load(bytes);
    for (const b of real.pages[0]!.painted) doc.getPage(0).drawRectangle({ ...b, color: rgb(0, 0, 0) });
    const fake = { ...real, bytes: await doc.save() };
    const check = await checkRedaction(await reader(), bytes, fake);
    expect(check.ok).toBe(false);
    expect(check.problems).toContain('Page 1 still has text under a box');
  });

  it('fails a file whose words are gone but not covered, or whose page moved', async () => {
    const bytes = await page(`BT /F1 14 Tf 72 700 Td (${SECRET}) Tj 0 -40 Td (A line that should not move at all) Tj ET`);
    const real = await redactPdf(bytes, await find(bytes));
    const blank = await page('BT /F1 14 Tf 72 640 Td (A line that should not move at all) Tj ET');
    const check = await checkRedaction(await reader(), bytes, { ...real, bytes: blank });
    expect(check.problems).toEqual(expect.arrayContaining(['A box on page 1 is not solid black', 'Something outside the boxes changed on page 1']));
  });
});
