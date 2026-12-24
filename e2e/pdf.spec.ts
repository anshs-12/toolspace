import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { PDFArray, PDFDocument, PDFRawStream, StandardFonts } from 'pdf-lib';
import { trackErrors, trackOutgoing } from './helpers';
import { readPdfInfo } from '../src/lib/pdfInfo';

/**
 * The text drawn into each page, in page order. pdf-lib writes drawn text as a
 * hex string in the page's own content stream, which it Flate-compresses.
 */
async function drawnLabels(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const refs = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    const stream = refs
      .map((ref) => doc.context.lookup(ref))
      .map((drawn) => {
        if (!(drawn instanceof PDFRawStream)) return '';
        const raw = Buffer.from(drawn.getContents());
        try {
          return (raw[0] === 0x78 ? inflateSync(raw) : raw).toString('latin1');
        } catch {
          return raw.toString('latin1');
        }
      })
      .join('\n');
    return [...stream.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map((m) => Buffer.from(m[1]!, 'hex').toString('latin1')).join('');
  });
}

/**
 * Adds pictures through the file input, drawn here so the test needs no files.
 * `format` decides whether they arrive as a JPEG (which can go into the PDF as
 * it is) or as a PNG (which has to be stored as pixels).
 */
async function addPictures(page: Page, count: number, format: 'jpeg' | 'png', input?: string) {
  await page.evaluate(
    async ({ count, format, input: label }) => {
      const files: File[] = [];
      for (let i = 0; i < count; i++) {
        const canvas = document.createElement('canvas');
        canvas.width = 400 + i * 120;
        canvas.height = 300;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = ['#1e3a8a', '#f97316', '#15803d'][i % 3]!;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '40px sans-serif';
        ctx.fillText(`page ${i + 1}`, 20, 80);
        const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b!), format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.9));
        files.push(new File([blob], `picture-${i + 1}.${format === 'jpeg' ? 'jpg' : 'png'}`, { type: blob.type }));
      }
      const input = document.querySelector(label ? `input[aria-label="${label}"]` : 'input[type=file]') as HTMLInputElement;
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    { count, format, input },
  );
}

/** Saves the document as it stands in the workspace. */
async function downloadPdf(page: Page): Promise<{ name: string; bytes: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF', exact: true }).click()]);
  return { name: download.suggestedFilename(), bytes: readFileSync((await download.path())!) };
}

/*
 * The PDF tool pages below all open the same workspace: a toolbar of operations, page
 * thumbnails and a viewer, with the page's own tool already open. "Load example" opens
 * a 3-page sample (pictures only, no text layer): a wide page, a tall one and a square
 * one, so the pages can be told apart by their size.
 */

/** Opens the sample in the workspace and waits for its pages. */
async function loadSample(page: Page) {
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('3 pages');
}

/** A page thumbnail, by its 1-based place in the document. */
function thumb(page: Page, n: number) {
  return page.locator('[aria-label="Pages"]').getByRole('button', { name: new RegExp(`^Page ${n}(,|$)`) });
}

/** Clicks a button and reads the file it downloads. */
async function saveFrom(page: Page, name: string | RegExp): Promise<{ name: string; bytes: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: typeof name === 'string' }).click()]);
  return { name: download.suggestedFilename(), bytes: readFileSync((await download.path())!) };
}

/** A small PDF made here, with pages of the sizes given and an optional line of text on each. */
async function makePdf(sizes: [number, number][], text?: (n: number) => string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  sizes.forEach((size, i) => {
    const added = doc.addPage(size);
    if (text) added.drawText(text(i + 1), { x: 40, y: size[1] - 80, size: 18, font });
  });
  return Buffer.from(await doc.save());
}

const sizesOf = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())]);
const anglesOf = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPages().map((p) => p.getRotation().angle % 360);
const localOnly = (outgoing: string[]) => outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'));

test('image to PDF turns pictures into one PDF, a page each, in the order they were added', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/image-to-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await addPictures(page, 2, 'jpeg');
  await expect(page.getByTestId('workspace-pages')).toHaveText('2 pages');

  const { name, bytes } = await downloadPdf(page);
  expect(name).toBe('pictures-edited.pdf');
  // Each page is the picture's own size at 72 dpi, and a JPEG goes in as a JPEG
  expect(await sizesOf(bytes)).toEqual([[400, 300], [520, 300]]);
  expect(bytes.toString('latin1').match(/\/DCTDecode/g)).toHaveLength(2);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('image to PDF keeps a PNG as pixels, and the list can be reordered before building', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/image-to-pdf/', { waitUntil: 'networkidle' });

  await addPictures(page, 1, 'png');
  await expect(page.getByTestId('workspace-pages')).toHaveText('1 page');
  const png = await downloadPdf(page);
  expect(await sizesOf(png.bytes)).toEqual([[400, 300]]);
  expect(png.bytes.toString('latin1')).toContain('/FlateDecode');
  expect(png.bytes.toString('latin1')).not.toContain('/DCTDecode');

  // The Add pictures row lists the pictures first, so the order can be changed
  await addPictures(page, 2, 'jpeg', 'Add pictures to turn into pages');
  await page.getByRole('button', { name: 'Move picture-1.jpg down' }).click();
  await page.getByRole('button', { name: 'Make a PDF from 2 pictures' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('2 pages');
  expect(await sizesOf((await downloadPdf(page)).bytes)).toEqual([[520, 300], [400, 300]]);
  expect(errors).toEqual([]);
});

test('image to PDF says so when a picture cannot be read', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/image-to-pdf/', { waitUntil: 'networkidle' });
  await page.locator('input[type=file]').first().setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await expect(page.getByRole('alert')).toContainText('couldn’t be read as an image');
  await expect(page.getByText('Open a PDF to work on it here')).toBeVisible();
  expect(errors).toEqual([]);
});

test('merge PDF adds files after the open one, in the order listed', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/merge-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByLabel('Add PDFs and merge').setInputFiles([
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: await makePdf([[300, 300], [300, 300]]) },
    { name: 'third.pdf', mimeType: 'application/pdf', buffer: await makePdf([[200, 400]]) },
  ]);
  await page.getByRole('button', { name: 'Move third.pdf up' }).click();
  await page.getByRole('button', { name: 'Merge 3 files' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('6 pages');

  const { bytes } = await downloadPdf(page);
  expect(await sizesOf(bytes)).toEqual([[842, 595], [595, 842], [595, 842], [200, 400], [300, 300], [300, 300]]);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('split PDF cuts the document where a page is clicked, and each part keeps what is on it', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/split-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);
  await expect(page.getByText('Click the page the first part should end on')).toBeVisible();

  await thumb(page, 1).click();
  await expect(page.getByRole('button', { name: /^Part \d/ })).toHaveText(['Part 1: pages 1-1', 'Part 2: pages 2-3']);
  const first = await saveFrom(page, 'Part 1: pages 1-1');
  expect(first.name).toBe('sample-part-1.pdf');
  expect(await sizesOf(first.bytes)).toEqual([[842, 595]]);

  // A watermark set in the workspace goes into the parts too
  await page.getByRole('button', { name: 'Watermark', exact: true }).click();
  await page.getByLabel('Watermark text').fill('COPY');
  const second = await saveFrom(page, 'Part 2: pages 2-3');
  expect(await sizesOf(second.bytes)).toEqual([[595, 842], [595, 842]]);
  expect(await drawnLabels(second.bytes)).toEqual(['COPY', 'COPY']);

  // Clicking the same page again takes the split away
  await thumb(page, 1).click();
  await expect(page.getByRole('button', { name: /^Part \d/ })).toHaveText(['Part 1: pages 1-3']);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('extract pages saves only the pages picked, in document order', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/extract-pages/', { waitUntil: 'networkidle' });
  await loadSample(page);
  await expect(page.getByText('Click the pages you want to keep, then Extract pages')).toBeVisible();

  await thumb(page, 3).click();
  await thumb(page, 1).click({ modifiers: ['ControlOrMeta'] });
  await expect(page.getByText('2 pages picked')).toBeVisible();
  const { name, bytes } = await saveFrom(page, 'Extract pages');
  expect(name).toBe('sample-pages-1-3.pdf');
  expect(await sizesOf(bytes)).toEqual([[842, 595], [595, 842]]);
  expect(errors).toEqual([]);
});

test('organize PDF moves, deletes and undoes, then saves the pages in the new order', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/organize-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await thumb(page, 1).click();
  await page.getByRole('button', { name: 'Move later' }).click();
  await expect(thumb(page, 2)).toHaveAttribute('aria-pressed', 'true');
  expect(await sizesOf((await downloadPdf(page)).bytes)).toEqual([[595, 842], [842, 595], [595, 842]]);

  await page.getByRole('button', { name: 'Delete pages' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('2 pages');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('3 pages');

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('rotate PDF turns every page, or only the pages selected', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/rotate-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByRole('button', { name: 'Turn right' }).click();
  const all = await downloadPdf(page);
  expect(all.name).toBe('sample-edited.pdf');
  expect(await anglesOf(all.bytes)).toEqual([90, 90, 90]);

  await thumb(page, 2).click();
  await page.getByRole('button', { name: 'Turn left' }).click();
  expect(await anglesOf((await downloadPdf(page)).bytes)).toEqual([90, 0, 90]);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('turn individual pages leaves the other pages alone', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/rotate-pages/', { waitUntil: 'networkidle' });
  await loadSample(page);
  await thumb(page, 2).click();
  await page.getByRole('button', { name: 'Turn right' }).click();
  await page.getByRole('button', { name: 'Turn right' }).click();
  expect(await anglesOf((await downloadPdf(page)).bytes)).toEqual([0, 180, 0]);
  expect(errors).toEqual([]);
});

test('delete PDF pages removes the pages selected, and never all of them', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/delete-pdf-pages/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByRole('button', { name: 'Delete pages' }).click();
  await expect(page.getByText('Pick the pages to delete first')).toBeVisible();

  await thumb(page, 1).click();
  await thumb(page, 3).click({ modifiers: ['Shift'] });
  await page.getByRole('button', { name: 'Delete pages' }).click();
  await expect(page.getByText('That would leave no pages')).toBeVisible();
  await expect(page.getByTestId('workspace-pages')).toHaveText('3 pages');

  await thumb(page, 2).click();
  await page.getByRole('button', { name: 'Delete pages' }).click();
  await expect(page.getByTestId('workspace-pages')).toHaveText('2 pages');
  expect(await sizesOf((await downloadPdf(page)).bytes)).toEqual([[842, 595], [595, 842]]);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('a file that is not a PDF gets a message, not a broken page', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/rotate-pdf/', { waitUntil: 'networkidle' });
  const input = page.locator('input[type=file]').first();
  for (const file of [
    { name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('this is not a pdf at all') },
    { name: 'empty.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(0) },
    { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
  ]) {
    await input.setInputFiles(file);
    await expect(page.getByRole('alert')).toHaveText('That file is password-protected or not a PDF');
  }
  await expect(page.getByText('Open a PDF to work on it here')).toBeVisible();
  expect(errors).toEqual([]);
});

test('PDF to image draws each page as a picture, and nothing leaves the browser', async ({ page }) => {
  const errors = trackErrors(page);
  const requests: string[] = [];
  page.on('request', (r) => requests.push(`${r.method()} ${new URL(r.url()).pathname}`));
  await page.goto('/pdf-to-image/', { waitUntil: 'networkidle' });
  await loadSample(page);

  await page.getByRole('button', { name: 'Draw the pages' }).click();
  await expect(page.getByRole('button', { name: /^sample-page-\d\.png$/ })).toHaveCount(3, { timeout: 30_000 });
  const { name, bytes } = await saveFrom(page, 'sample-page-1.png');
  expect(name).toBe('sample-page-1.png');
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  // the wide A4 page at the default 150 dpi
  expect(bytes.readUInt32BE(16)).toBe(1754);
  expect(bytes.readUInt32BE(20)).toBe(1240);

  await page.getByLabel('Image format').selectOption('jpeg');
  await page.getByRole('button', { name: 'Draw the pages' }).click();
  const jpeg = await saveFrom(page, 'sample-page-2.jpg');
  expect(jpeg.bytes[0]).toBe(0xff);
  expect(jpeg.bytes[1]).toBe(0xd8);

  expect(requests.filter((r) => !r.startsWith('GET '))).toEqual([]);
  expect(errors).toEqual([]);
});

test('add page numbers stamps a number into each page, from the number chosen', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/add-page-numbers/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  // On this page the numbers are on from the start
  await expect(page.getByLabel('Number the pages')).toBeChecked();
  expect(await drawnLabels((await downloadPdf(page)).bytes)).toEqual(['1', '2', '3']);

  await page.getByLabel('First page number').fill('5');
  expect(await drawnLabels((await downloadPdf(page)).bytes)).toEqual(['5', '6', '7']);

  await page.getByLabel('Number the pages').uncheck();
  expect(await drawnLabels((await downloadPdf(page)).bytes)).toEqual(['', '', '']);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('watermark PDF draws the words into every page, and says so when the font cannot write them', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/watermark-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await expect(page.getByLabel('Watermark the pages')).toBeChecked();
  expect(await drawnLabels((await downloadPdf(page)).bytes)).toEqual(['DRAFT', 'DRAFT', 'DRAFT']);

  await page.getByLabel('Watermark text').fill('CONFIDENTIAL');
  expect(await drawnLabels((await downloadPdf(page)).bytes)).toEqual(Array(3).fill('CONFIDENTIAL'));

  await page.getByLabel('Watermark text').fill('机密');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('The PDF font cannot write "机"');

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('header and footer fills in the page numbers and writes them onto every page', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/header-footer-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByLabel('Header text').fill('Quarterly report');
  await page.getByLabel('Footer text').fill('Page {page} of {pages}');
  await expect(page.getByLabel('Header and footer', { exact: true })).toBeChecked();
  const { bytes } = await downloadPdf(page);
  expect(await drawnLabels(bytes)).toEqual(['Quarterly reportPage 1 of 3', 'Quarterly reportPage 2 of 3', 'Quarterly reportPage 3 of 3']);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('crop PDF takes the same margin off every page, as a crop box', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/crop-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  for (const side of ['top', 'right', 'bottom', 'left']) await page.getByLabel(`Crop ${side} in points`).fill('28');
  const { name, bytes } = await saveFrom(page, 'Download cropped PDF');
  expect(name).toBe('sample-cropped.pdf');
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(3);
  for (const each of doc.getPages()) {
    const size = each.getSize();
    const box = each.getCropBox();
    expect(box.width).toBeCloseTo(size.width - 56, 1);
    expect(box.height).toBeCloseTo(size.height - 56, 1);
  }

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('resize PDF puts every page on the paper chosen, each its own way round', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/resize-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByLabel('Paper size').selectOption('letter');
  const { bytes } = await saveFrom(page, 'Download resized PDF');
  expect(await sizesOf(bytes)).toEqual([[792, 612], [612, 792], [612, 792]]);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('PDF to text saves the words of every page, and says so when a scan has none', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/pdf-to-text/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  // The sample is pictures only, so there is no text to save
  await loadSample(page);
  await page.getByRole('button', { name: 'Download the text' }).click();
  await expect(page.getByRole('alert')).toContainText('No text found on these pages');

  await page.locator('input[type=file]').first().setInputFiles({
    name: 'report.pdf',
    mimeType: 'application/pdf',
    buffer: await makePdf([[595, 842], [595, 842]], (n) => (n === 1 ? 'Quarterly report' : 'Page two')),
  });
  await expect(page.getByTestId('workspace-pages')).toHaveText('2 pages');
  const { name, bytes } = await saveFrom(page, 'Download the text');
  expect(name).toBe('report-text.txt');
  expect(bytes.toString('utf8')).toBe('Quarterly report\n\nPage two\n\n');

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('compress PDF redraws every page as a JPEG', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/compress-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  const { name, bytes } = await saveFrom(page, 'Download compressed PDF');
  expect(name).toMatch(/^sample.*\.pdf$/);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(3);
  expect(bytes.toString('latin1')).toContain('DCTDecode');

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('grayscale PDF rebuilds the pages in grey', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/grayscale-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  const { name, bytes } = await saveFrom(page, 'Download greyscale PDF');
  expect(name).toBe('sample-grey.pdf');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(3);
  expect(bytes.toString('latin1')).toContain('DCTDecode');

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('flatten PDF draws the answers into the page, and says so when there are no fields', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/flatten-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await loadSample(page);
  await page.getByRole('button', { name: 'Download flattened PDF' }).click();
  await expect(page.getByText('This PDF has no form fields, so there is nothing to flatten')).toBeVisible();

  const form = await PDFDocument.create();
  const sheet = form.addPage([400, 300]);
  const field = form.getForm().createTextField('name');
  field.setText('Ada');
  field.addToPage(sheet, { x: 40, y: 200, width: 200, height: 24 });
  await page.locator('input[type=file]').first().setInputFiles({ name: 'form.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await form.save()) });
  await expect(page.getByTestId('workspace-pages')).toHaveText('1 page');
  const { name, bytes } = await saveFrom(page, 'Download flattened PDF');
  expect(name).toBe('form-flat.pdf');
  expect((await PDFDocument.load(bytes)).getForm().getFields()).toHaveLength(0);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('pages per sheet puts two or four pages on each sheet', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/n-up-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  const two = await saveFrom(page, 'Download 2-up PDF');
  expect(two.name).toBe('sample-2up.pdf');
  expect((await PDFDocument.load(two.bytes)).getPageCount()).toBe(2);

  await page.getByLabel('Pages a sheet').selectOption('4');
  const four = await saveFrom(page, 'Download 4-up PDF');
  expect((await PDFDocument.load(four.bytes)).getPageCount()).toBe(1);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('extract images lists the JPEGs inside a PDF and saves one untouched', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/extract-images-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);
  await loadSample(page);

  await page.getByRole('button', { name: 'Find the pictures' }).click();
  await expect(page.getByRole('button', { name: /^sample-image-\d\.jpg/ })).toHaveCount(3);
  await expect(page.getByRole('button', { name: /^sample-image-1\.jpg/ })).toContainText('600x400');
  const { name, bytes } = await saveFrom(page, /^sample-image-1\.jpg/);
  expect(name).toBe('sample-image-1.jpg');
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);

  expect(localOnly(outgoing)).toEqual([]);
  expect(errors).toEqual([]);
});

test('the PDF toolbar scrolls inside itself and never widens the page', async ({ page }) => {
  for (const width of [1280, 820, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/merge-pdf/', { waitUntil: 'networkidle' });
    await loadSample(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `at ${width}px`).toBeLessThanOrEqual(width);
  }
});

test('PDF page counter reads a PDF made in the browser', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/pdf-page-counter/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  const file = page.getByTestId('pdf-file');
  await expect(file).toHaveCount(1);
  await expect(file).toContainText('sample.pdf');
  await expect(file).toContainText('3 pages');
  await expect(file).toContainText('PDF 1.4');
  await expect(file).toContainText('Encrypted');
  await expect(file).toContainText('PDF/ANot stated');
  // A4 both ways up, because the sample pictures are wide, tall and square
  await expect(file).toContainText('595.3 × 841.9 pt');
  await expect(file).toContainText('841.9 × 595.3 pt');
  await expect(file.getByRole('row')).toHaveCount(4); // header plus three pages
  await expect(file).toContainText('toolspace.tech');

  expect(outgoing).toEqual([]);
  expect(errors).toEqual([]);
});

test('PDF page counter says so when a file is not a PDF', async ({ page }) => {
  await page.goto('/pdf-page-counter/', { waitUntil: 'networkidle' });
  await page.getByLabel('Choose a PDF').setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('this is not a pdf at all') });
  const file = page.getByTestId('pdf-file');
  await expect(file).toContainText('notes.pdf');
  await expect(file).toContainText('does not start like a PDF');
});

async function downloadMerged(page: Page): Promise<Buffer> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download merged PDF' }).click()]);
  const path = await download.path();
  expect(path).toBeTruthy();
  return readFileSync(path!);
}

test('the pdf.js fallback files are served from this site, not a CDN', async ({ page }) => {
  await page.goto('/pdf-to-image/', { waitUntil: 'domcontentloaded' });
  const files = ['/pdfjs/standard_fonts/LiberationSans-Regular.ttf', '/pdfjs/cmaps/UniJIS-UCS2-H.bcmap', '/pdfjs/wasm/jbig2.wasm'];
  for (const path of files) {
    const res = await page.request.get(path);
    expect(res.status(), path).toBe(200);
    expect((await res.body()).byteLength, path).toBeGreaterThan(100);
  }
});

test('PDF metadata shows what the file says, writes new values and clears them', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/pdf-metadata/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('metadata-source')).toContainText('3 pages');
  await expect(page.getByText(/Nothing changed yet/)).toBeVisible();

  await page.getByLabel('Title', { exact: true }).fill('Q3 report');
  await page.getByLabel('Author', { exact: true }).fill('Ansh S');
  await page.getByLabel('Keywords', { exact: true }).fill('q3, report');
  await expect(page.getByText('3 fields will change: Title, Author, Keywords')).toBeVisible();

  const [saved] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save PDF' }).click()]);
  expect(saved.suggestedFilename()).toBe('report-metadata.pdf');
  const savedPath = await saved.path();
  const written = await readPdfInfo(new Uint8Array(readFileSync(savedPath!)));
  expect(written.pageCount).toBe(3);
  expect(written.metadata.title).toBe('Q3 report');
  expect(written.metadata.author).toBe('Ansh S');
  expect(written.metadata.keywords).toBe('q3, report');

  // Reading it back: the fields come up filled from the file itself
  await page.getByRole('button', { name: 'Choose another PDF' }).click();
  await page.setInputFiles('input[type=file]', savedPath!);
  await expect(page.getByTestId('metadata-source')).toContainText('3 pages');
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Q3 report');
  await expect(page.getByLabel('Author', { exact: true })).toHaveValue('Ansh S');
  await expect(page.getByText(/Nothing changed yet/)).toBeVisible();

  // Remove all: every field is blanked in the file
  await page.getByRole('button', { name: 'Remove all' }).click();
  await expect(page.getByText(/will change: Title/)).toBeVisible();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('');
  const [cleared] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save PDF' }).click()]);
  const blank = await readPdfInfo(new Uint8Array(readFileSync((await cleared.path())!)));
  expect(blank.metadata.title).toBeNull();
  expect(blank.metadata.author).toBeNull();
  expect(blank.metadata.keywords).toBeNull();
  expect(blank.pageCount).toBe(3);

  const sent = outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'));
  expect(sent).toEqual([]);
  expect(errors).toEqual([]);
});

test('sign PDF needs ink and then puts it on the page asked for', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/sign-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('sign-source')).toContainText('3 pages');
  await expect(page.getByText(/goes on page 3 of 3, in the bottom right corner, 45 mm wide/)).toBeVisible();

  // no ink yet: the tool says so rather than saving a blank page
  await page.getByRole('button', { name: 'Save signed PDF' }).click();
  await expect(page.getByText(/Sign in the box first/)).toBeVisible();

  const pad = page.locator('canvas[aria-label="Signature"]');
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 100);
  await page.mouse.down();
  for (let step = 0; step < 12; step++) await page.mouse.move(box.x + 40 + step * 18, box.y + 100 - step * 4);
  await page.mouse.up();

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save signed PDF' }).click()]);
  expect(download.suggestedFilename()).toBe('sample-signed.pdf');
  const bytes = readFileSync((await download.path())!);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(3);
  expect(bytes.toString('latin1')).toContain('/Image');

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('fill a PDF form says so when there are no fields to type into', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/fill-pdf-form/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByText(/has no fillable fields/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save filled PDF' })).toHaveCount(0);

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('text on a page writes the words in as real text', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/annotate-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('annotate-source')).toContainText('2 pages');
  await page.getByLabel('Text to add').fill('PAID');
  await expect(page.getByText(/"PAID" goes on page 1 of 2/)).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save PDF' }).click()]);
  expect(download.suggestedFilename()).toBe('sample-marked.pdf');
  const bytes = readFileSync((await download.path())!);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loaded = await pdfjs.getDocument({ data: new Uint8Array(bytes), isEvalSupported: false, useSystemFonts: true }).promise;
  const content = await (await loaded.getPage(1)).getTextContent();
  expect(content.items.map((item) => ('str' in item ? item.str : '')).join(' ')).toContain('PAID');
  void loaded;

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('compare PDF finds the one line that changed', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/compare-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('region', { name: 'Compare two PDFs' }).getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page.getByText(/1 line added and 1 removed/)).toBeVisible({ timeout: 60_000 });
  const list = page.getByTestId('compare-lines');
  await expect(list).toContainText('Revenue is up 6%');
  await expect(list).toContainText('Revenue is up 4%');
  await expect(list).toContainText('Costs held flat.');

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('remove blank pages reports that the sample has none', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/remove-blank-pages/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('blank-source')).toContainText('3 pages');
  await page.getByRole('button', { name: 'Find blank pages' }).click();
  await expect(page.getByText(/No blank pages found/)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('button', { name: 'Save without them' })).toBeDisabled();

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('trim margins writes a cropped copy of the sample', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/autocrop-pdf/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('crop-source')).toContainText('3 pages');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Trim the margins and save' }).click()]);
  expect(download.suggestedFilename()).toBe('sample-trimmed.pdf');
  const bytes = readFileSync((await download.path())!);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(3);
  const page0 = doc.getPage(0);
  expect(page0.getCropBox().width).toBeLessThanOrEqual(page0.getMediaBox().width);
  await expect(page.getByText(/Trimmed 3 pages to their ink/)).toBeVisible();

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('PDF to Markdown writes the text out as Markdown', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/pdf-to-markdown/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('markdown-source')).toContainText('sample-report.pdf');
  const markdown = await page.locator('textarea[aria-label="The Markdown"]').inputValue();
  expect(markdown.length).toBeGreaterThan(0);
  expect(markdown).toContain('---');

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download sample-report\.md/ }).click()]);
  expect(download.suggestedFilename()).toBe('sample-report.md');

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('add a form field leaves the PDF with one fillable field', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/add-form-field/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('addfield-source')).toContainText('2 pages');
  await page.getByLabel('Field name').fill('Your name');

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save PDF' }).click()]);
  expect(download.suggestedFilename()).toBe('sample-field.pdf');
  const bytes = readFileSync((await download.path())!);
  const doc = await PDFDocument.load(bytes);
  const fields = doc.getForm().getFields();
  expect(fields).toHaveLength(1);
  expect(fields[0]!.getName()).toBe('Your_name');

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('fit a size limit stops at the first setting that fits', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/resize-pdf-to-size/', { waitUntil: 'networkidle' });
  const outgoing = trackOutgoing(page);

  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByTestId('target-source')).toContainText('2 pages');
  await page.getByLabel('Target size').fill('200 KB');
  await page.getByRole('button', { name: 'Try it' }).click();
  await expect(page.getByText(/Fits: .* became .* at \d+ dpi/)).toBeVisible({ timeout: 90_000 });
  // The example is 1.3 MB, so at 2 MB there is nothing to do
  await page.getByRole('radio', { name: '2 MB' }).click();
  await expect(page.getByText(/already under 2 MB/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try it' })).toBeDisabled();

  expect(outgoing.filter((r) => !r.includes('api.github.com') && !r.includes('/node_modules/'))).toEqual([]);
  expect(errors).toEqual([]);
});

test('split by bookmarks says so when a PDF has none', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/split-pdf-bookmarks/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Load example' }).click();
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const plain = Buffer.from(await doc.save());
  await page.locator('input[aria-label="Choose a PDF"]').setInputFiles({ name: 'plain.pdf', mimeType: 'application/pdf', buffer: plain });
  await expect(page.getByTestId('bookmark-source')).toContainText('0 bookmarks');
  await expect(page.getByText(/no bookmarks, so there is nothing to split on/)).toBeVisible();
  expect(errors).toEqual([]);
});
