import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { everyString } from '../src/lib/pdfRedactCheck';
import { linesOf, readGlyphs, squash } from '../src/lib/pdfRedact';

test('redact PDF: box every match, see what goes, and the downloaded file no longer has the words', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
  await page.goto('/redact-pdf/');
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByLabel('Find text to redact').fill('Maya Example');
  await page.getByRole('button', { name: 'Box every match' }).click();
  await expect(page.getByText('3 boxes on 2 pages')).toBeVisible();
  const plan = page.getByRole('region', { name: 'What will happen' });
  await expect(plan.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Redact', exact: true }).click();
  await expect(page.getByText('Done, and checked')).toBeVisible({ timeout: 30_000 });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download redacted PDF' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('reference-redacted.pdf');
  const bytes = new Uint8Array(readFileSync(await file.path()));
  const lines = (await readGlyphs(bytes)).flatMap(linesOf);
  expect(lines).toContain('rented the flat at 14 Sample Street from 2021 to 2025.');
  for (const text of await everyString(bytes)) expect(squash(text)).not.toContain('mayaexample');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  expect(sent.join('\n')).not.toMatch(/Maya/i);
});

test('redact PDF: a box drawn by hand, removed again, and a warning about what is still readable', async ({ page }) => {
  await page.goto('/redact-pdf/');
  await page.getByRole('button', { name: 'Load example' }).click();
  const layer = page.getByTestId('redact-layer');
  await expect(page.getByRole('img', { name: 'Page 1' })).toBeVisible();
  await layer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const area = (await layer.boundingBox())!;
  const at = (x: number, y: number) => [area.x + (x / 595) * area.width, area.y + ((842 - y) / 842) * area.height] as const;
  const drag = async () => {
    await page.mouse.move(...at(62, 680));
    await page.mouse.down();
    await page.mouse.move(...at(137, 663), { steps: 5 });
    await page.mouse.up();
  };
  await drag();
  await expect(page.getByTestId('redact-box')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'What will happen' })).toContainText('Maya Example');
  await page.getByRole('button', { name: 'Remove box 1 on page 1' }).click();
  await expect(page.getByTestId('redact-box')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Redact', exact: true })).toBeDisabled();
  await drag();
  await page.getByRole('button', { name: 'Redact', exact: true }).click();
  await expect(page.getByRole('note').filter({ hasText: 'Still readable elsewhere' })).toContainText('Maya Example', { timeout: 30_000 });
});
