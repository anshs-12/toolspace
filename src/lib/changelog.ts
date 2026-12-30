/**
 * The changelog: what changed on the site, newest first. One plain line each, and
 * only work a visitor would notice. Read from the repository's own history, so the
 * dates are the days those changes shipped.
 *
 * Kept free of React so the build can read it: the page renders these entries and
 * /changelog/feed.xml is generated from the same list.
 */
import { SITE_URL } from '../site';

export interface Change {
  /** ISO date, YYYY-MM-DD: the day the change shipped. */
  date: string;
  /** The heading the page shows for that day. */
  label: string;
  /** What changed, one line each. */
  items: string[];
}

export const CHANGES: Change[] = [
  {
    date: '2026-12-30',
    label: '30 December 2026',
    items: [
      'GST invoice generator: CGST, SGST and IGST worked out, amount in words, print or PDF.',
      'Bcrypt generator and verifier: hash a password or check one against an existing hash, in the browser.',
      'The MCP convert tool now speaks TOML as well as JSON, CSV and YAML.',
      'Hindi answers added to the Aadhaar, exam photo, passport and compress-to-size pages.',
    ],
  },
  {
    date: '2026-12-29',
    label: '29 December 2026',
    items: [
      'Mask Aadhaar and PAN: hide the first 8 digits with boxes burnt into the picture, in the browser, plus passport photo maker with print sheet and ID front-and-back on one A4 page.',
      'Two more fair comparisons: Sejda alternative and PDF24 alternative, with limits read from their own pages.',
      'The coffee prompt waits 15 seconds before asking, and "Later" puts it away for the next 5 visits.',
      'Video to audio: the sound track of an MP4, WebM or MOV saved as a WAV.',
      'TOML converter: TOML to JSON and back, tables and arrays of tables included.',
      'Exam photo and signature resizer: exact pixels and a file size inside the range the form asks for, too small included.',
      'Pages already aimed at common form caps: compress a PDF to 100 KB or 200 KB, compress an image to 20 KB or 50 KB.',
      'A pricing page that says plainly what is free and what an optional Pro pass will add, and a refund policy published before anything can be bought.',
      'The MCP server lists its tools with titles and read-only hints, and the full-content files for agents are split by section.',
    ],
  },
  {
    date: '2026-12-25',
    label: '25 December 2026',
    items: [
      'Image to a size limit: type 50 KB, or any size, and get the best-looking JPG or WebP that fits.',
      'Pages show their text much sooner on a phone, and the home page no longer keeps the processor busy.',
      'Fit a size limit, for PDFs, has buttons for the common limits and says when the file is already small enough.',
      'Three guides: what each JSON.parse error means, getting a file under a form’s size limit, and a fair comparison with Diffchecker.',
      'Redact PDF: draw a box, or type a name to box every match, and the text under it is taken out of the file rather than covered. The new file is read back by a second PDF reader before it can be downloaded, and a page that can only be made safe as a picture is called a picture.',
      'JSON to CSV asks which list to use when a file has several, lets you leave out and reorder columns, and shows the first rows as they will be written.',
      'Generate has its own page, and every section page now says what its tools are for and answers the usual questions.',
      'The tic tac toe page explains who you are playing, how a match goes and what is kept.',
      'Moving a line on a PDF page no longer damages curly quotes and dashes elsewhere on that page.',
      'Two guides: how to tell whether an online tool keeps what you paste, and how to redact a PDF so the text cannot be recovered.',
      'Worked examples on the tool pages that had none.',
    ],
  },
  {
    date: '2026-12-16',
    label: '16 December 2026',
    items: [
      'The white cover is described as what it is: paint over the page, not redaction. It hides the page on screen and on paper, and the text underneath stays in the file and can still be extracted. Every page that offers the cover says so, and so does the row you see while a cover is selected.',
    ],
  },
  {
    date: '2026-12-15',
    label: '15 December 2026',
    items: [
      'The PDF pages open one workspace: type on the page, draw freehand, highlight a band, cover an area with white, or drag a line of text that is already there to a new place. A moved line is moved inside the page, so it stays text and still searches, and Put it back returns it.',
      'Every PDF page now says the file can be edited there, and the pages that redraw the file say plainly that the text stops being selectable.',
      'A link can be pasted instead of a file, in the PDF, image, audio, video and text tools.',
      'The sidebar shows one section at a time, drawn as a tree, with a collapse control that stays in reach.',
      'Tool pages keep their questions behind dropdowns, and the page opens with its own tool loading alongside it rather than after it.',
    ],
  },
  {
    date: '2026-12-14',
    label: '14 December 2026',
    items: [
      'Every page has its own link-preview card, so a shared link shows that page rather than one picture for the whole site.',
      'Tic tac toe has a practice partner for when nobody else is around, a 30 second clock on each move, and a count of who is in the room.',
      'On a phone the tool list moves into the header menu, where the header already carries the tools.',
    ],
  },
  {
    date: '2026-12-13',
    label: '13 December 2026',
    items: [
      'The rest of the PDF tools: compress, greyscale, sign, header and footer, flatten, pages per sheet, extract pictures, fill a form, extract pages, watermark a picture, text on a page, OCR, compare, drop blank pages, trim margins, to Markdown, add a field, split by bookmarks, fit a size limit, and turn a single page.',
      'A PDF hub at /pdf-tools/ that lists them by the job you have.',
      'Audio: fade, normalise, speed, and a WAV converter.',
      'Video: GIF, frames, trim, compress, and a frame saved as a sticker.',
      'Tic tac toe, played live against whoever else is on the site.',
    ],
  },
  {
    date: '2026-12-11',
    label: '11 December 2026',
    items: [
      'PDF to image, page numbers, watermark, crop, resize, and reading or clearing what a PDF says about itself.',
      'Image to PDF: several pictures to a page, with columns, rows, and fit or fill.',
      'Trim audio, and an audio file drawn as a picture.',
    ],
  },
  {
    date: '2026-12-10',
    label: '10 December 2026',
    items: [
      'The first PDF tools: page counter, merge, split, organise, rotate, and delete pages.',
      'Image to PDF: pictures into one file.',
      'An MCP endpoint at /mcp, so an assistant can call the JSON, Base64, URL, text and timestamp tools directly, and /stats for the calls it made.',
    ],
  },];

/** RFC 822 date for a feed item, from an ISO day: midnight UTC on that day. */
const rfc822 = (iso: string): string => new Date(`${iso}T00:00:00Z`).toUTCString();

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * RSS 2.0 for the changelog, one item per day, newest first. Each item links to
 * that day's heading on /changelog/ and carries the day's lines as an HTML list.
 */
export function changelogFeed(changes: Change[] = CHANGES, siteUrl: string = SITE_URL): string {
  const page = `${siteUrl}/changelog/`;
  const items = changes
    .map((day) => {
      const list = `<ul>${day.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      return [
        '    <item>',
        `      <title>${esc(day.label)}</title>`,
        `      <link>${esc(`${page}#${day.date}`)}</link>`,
        `      <guid isPermaLink="false">toolspace-changelog-${day.date}</guid>`,
        `      <pubDate>${rfc822(day.date)}</pubDate>`,
        `      <description>${esc(list)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>toolspace changelog</title>',
    `    <link>${page}</link>`,
    `    <atom:link href="${page}feed.xml" rel="self" type="application/rss+xml" />`,
    '    <description>What changed on toolspace, newest first: the tools added, the controls that changed how a page behaves, and the fixes a visitor would notice.</description>',
    '    <language>en</language>',
    `    <lastBuildDate>${changes[0] ? rfc822(changes[0].date) : rfc822('1970-01-01')}</lastBuildDate>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
