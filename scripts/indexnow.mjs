/**
 * Tells Bing, and the other search engines that share IndexNow, which pages changed. Run it after a deploy:
 *
 *   node scripts/indexnow.mjs 2026-12-25          lists the pages changed on or after that day
 *   node scripts/indexnow.mjs 2026-12-25 --send   sends them
 *
 * Reads the live sitemap, so a page that is not deployed yet is never announced. Google does not take part.
 */
const SITE = 'https://toolspace.tech';
const KEY = '4406408129c51e4d899e19a855755534'; // public by design: it is served at /<key>.txt

const since = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(since ?? '')) {
  console.error('Give the first day to include, like 2026-12-25');
  process.exit(1);
}
const response = await fetch(`${SITE}/sitemap.xml`);
if (!response.ok) throw new Error(`The live sitemap answered ${response.status}`);
const urlList = [...(await response.text()).matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, entry]) => ({ loc: /<loc>(.*?)<\/loc>/.exec(entry)?.[1], day: /<lastmod>(\d{4}-\d{2}-\d{2})/.exec(entry)?.[1] }))
  .filter(({ loc, day }) => loc && day && day >= since)
  .map(({ loc }) => loc);
console.log(urlList.join('\n') || 'No page on the live site has changed since then.');

if (process.argv.includes('--send') && urlList.length) {
  const sent = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  });
  console.log(`IndexNow answered ${sent.status}${sent.ok ? '' : `: ${await sent.text()}`}`);
}
