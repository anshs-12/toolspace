import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1270, height: 760 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const pages = [
  ['https://toolspace.tech/', 'ph-01-landing.png'],
  ['https://toolspace.tech/json-diff/', 'ph-02-json-diff.png'],
  ['https://toolspace.tech/http-status-codes/', 'ph-03-status-codes.png'],
  ['https://toolspace.tech/pdf-tools/', 'ph-04-pdf-tools.png'],
];
for (const [url, name] of pages) {
  await p.goto(url, { waitUntil: 'load', timeout: 60000 });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `/downloads/${name}` });
  console.log('saved', name);
}
await b.close();
