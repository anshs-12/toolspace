import React from 'react';
import { COFFEE_URL, CONTACT_EMAIL, REPO_URL, pageById, type PageId } from '@/site';
import ToolLink from './ToolLink';
import ContactCard from './ContactCard';
import { CHANGES } from '@/lib/changelog';
import { GUIDE_META, type GuideId } from './meta';

export type { GuideId } from './meta';

export interface Guide {
  h1: string;
  lede: string;
  published: string;
  body: React.ReactNode;
}

const Code: React.FC<{ children: string }> = ({ children }) => <pre>{children}</pre>;


/** Broken text, then what Chrome 159 and Safari 27.2 really say about it (a test checks the Chrome wording against V8). */
export const JSON_MESSAGES: [wrote: string, chrome: string, safari: string, fix: string][] = [
  ['{"a": 1,}', 'Expected double-quoted property name in JSON at position 8', 'Property name must be a string literal', 'Remove the comma before }.'],
  ['[1, 2,]', 'Unexpected token \']\', "[1, 2,]" is not valid JSON', 'Unexpected comma at the end of array expression', 'Remove the comma before ].'],
  ["{'a': 1}", "Expected property name or '}' in JSON at position 1", "Single quotes (') are not allowed in JSON", 'Use double quotes.'],
  ['{a: 1}', "Expected property name or '}' in JSON at position 1", "Expected '}'", 'Put the key in double quotes.'],
  ['{"a": 1 "b": 2}', "Expected ',' or '}' after property value in JSON at position 8", "Expected '}'", 'Add the missing comma.'],
  ['{"a":1}{"b":2}', 'Unexpected non-whitespace character after JSON at position 7', 'Unable to parse JSON string', 'Two documents in one. Parse each line on its own, or put them in an array.'],
  ['{"p": "C:\\dir"}', 'Bad escaped character in JSON at position 10', 'Invalid escape character d', 'Double the backslash.'],
  ['{"a": "hel', 'Unterminated string in JSON at position 10', 'Unterminated string', 'A closing quote is missing, or the text was cut off.'],
  ['{"a": NaN}', 'Unexpected token \'N\', "{"a": NaN}" is not valid JSON', 'Unexpected identifier "NaN"', 'Use null. JSON has no NaN.'],
  ['{"a": 01}', 'Unexpected number in JSON at position 7', "Expected '}'", 'Drop the leading zero, or make it a string.'],
];

/** From diffchecker.com/pricing on 29 December 2026, beside what the diff checker here does. */
const DIFF_FEATURES: [feature: string, theirs: string, ours: string][] = [
  ['Side-by-side view', 'Included', 'Included'],
  ['Unified view', '5 tries a month', 'Included'],
  ['Character-level differences', '10 tries a month', 'Included'],
  ['Hide whitespace changes', '5 tries a month', 'Included'],
  ['Ignore lines by your own rules', '5 tries a month', 'Included'],
  ['Syntax highlighting', '5 tries a month', 'Included'],
  ['Hide unchanged lines', '5 tries a month', 'Included'],
  ['Merge changes', '10 tries a month', 'Included'],
  ['Export as PDF', '5 tries a month', 'Included, through the print dialog'],
  ['AI summary of changes', '5 full summaries a month', 'Not available'],
];

/**
 * IT-Tools' own tool list against this site's, by category, from it-tools.tech and
 * github.com/CorentinTh/it-tools on 29 December 2026. Only what both sites publish.
 */
const IT_TOOLS_COMPARISON: [category: string, theirs: string, ours: string][] = [
  ['Hash, HMAC, bcrypt, RSA keys', 'Yes, several', 'Hash generator only'],
  ['UUID, ULID, tokens, passwords', 'Yes', 'UUID and password generator'],
  ['IPv4/IPv6, MAC, IBAN, phone', 'Yes', 'Subnet calculator only'],
  ['Encoders and converters', 'YAML, TOML, XML, JSON both ways', 'JSON, YAML, CSV, XML, Base64, URL'],
  ['Text and JSON diff', 'A quick comparison', 'Full diff checker with merge and .patch'],
  ['PDF tools', 'One: a signature checker', 'More than thirty'],
  ['Image tools', 'SVG placeholders, camera recorder', 'Compress, resize, crop, convert, EXIF, favicon'],
  ['Audio tools', 'None', 'Trim, fade, normalise, speed, WAV, waveform'],
  ['Video tools', 'Camera recorder', 'GIF, sticker, frames, trim, compress'],
  ['Runs on your own server', 'Yes, one Docker container', 'Build it from source and serve it anywhere'],
  ['Licence', 'GPL-3.0', 'MIT'],
  ['Account needed', 'No', 'No'],
];

/** The rows that decide it, from both sites' own pages on 29 December 2026. */
const VS_ROWS: [what: string, ours: string, theirs: string][] = [
  ['Where the comparison runs', 'In your browser tab, works offline', 'On their servers; offline only in the paid desktop app'],
  ['Unified view', 'Included', '5 tries a month on the free plan'],
  ['Character-level differences', 'Included', '10 tries a month on the free plan'],
  ['Merge changes', 'Included', '10 tries a month on the free plan'],
  ['Hide whitespace, custom ignore rules, syntax colours', 'Included', '5 tries a month each on the free plan'],
  ['.patch export for git apply', 'Included', 'Not listed'],
  ['Word, PowerPoint, Excel, PDF as documents', 'Not offered', 'Included'],
  ['Folders, images, saved comparisons, AI summary', 'Not offered', 'Pro + Desktop, $15 per user a month'],
  ['Account needed', 'No', 'No, to compare'],
  ['Licence', 'MIT, source public', 'Proprietary'],
];

/**
 * iLovePDF and Smallpdf free plans against the PDF tools here, from their own
 * pricing and security pages on 29 December 2026 (ilovepdf.com/pricing,
 * ilovepdf.com/help/security, smallpdf.com/blog/smallpdf-free-vs-pro-plan-comparison,
 * smallpdf.com/blog/is-smallpdf-safe). Only what all three publish.
 */
const PDF_COMPARISON: [job: string, ilove: string, small: string, ours: string][] = [
  ['Where the file is processed', 'Uploaded to their servers; deleted within 2 hours', 'Uploaded to their servers; free-tool files deleted after 1 hour', 'In your browser tab; never uploaded'],
  ['Merge PDFs', '25 files, 100 MB per task', 'Limited document downloads on Free', 'Included, no counter'],
  ['Compress a PDF', '2 files, 200 MB per task', 'Basic compression; strong compression is Pro', 'Included, including fit-to-a-size-limit'],
  ['Split, organize, rotate', 'Split 1 file / 100 MB; organize 5 files / 100 MB', 'Limited downloads', 'Included, no counter'],
  ['OCR a scan', '1 file, 15 MB; advanced OCR is Premium', 'Pro', 'Included, in the tab'],
  ['Redact, sign, watermark, page numbers', 'Per-task file and size limits', 'Limited downloads; signing capped monthly', 'Included, no counter'],
  ['PDF to Word / Excel / PowerPoint', '1 file, 15 MB per task', 'Limited; OCR conversion is Pro', 'Not offered'],
  ['Word / Excel / PowerPoint to PDF', '1 file, 15 MB per task', 'Limited downloads', 'Not offered'],
  ['Edit the text already in a PDF', 'Edit PDF, 1 file / 100 MB', 'Pro only', 'Not offered'],
  ['Protect or unlock with a password', '2 files, 100 MB per task', 'Included, with limits', 'Not offered'],
  ['Ads', 'Free plan is not ad-free; Premium removes ads', 'Not stated on the pages read', 'No ads'],
  ['Paid plan', 'Premium $5 a month billed annually', 'Pro $12 a month, or $9 billed yearly', 'No paid plan'],
];

/**
 * Every tool the MCP endpoint publishes, as the /mcp/ page lists them. Written out
 * here instead of imported from src/mcp/tools.ts so the guide bundle stays small;
 * a test (src/lib/guideFacts.test.ts) checks these names against the server's own
 * registry, so the page cannot quietly drift from what tools/list returns.
 */
export const MCP_TOOL_LIST: [name: string, what: string][] = [
  ['json_validate', 'Check whether text is valid JSON, with the error’s line and column'],
  ['json_format', 'Pretty-print JSON, optionally sorting keys'],
  ['json_convert', 'Convert between JSON, CSV and YAML'],
  ['json_to_typescript', 'Turn a JSON sample into TypeScript types or a Zod schema'],
  ['jsonpath_query', 'Run a JSONPath expression and list every match with its path'],
  ['json_diff', 'Compare two JSON documents by path, ignoring key order'],
  ['text_diff', 'Compare two texts line by line, as a unified-style diff'],
  ['yaml_validate', 'Check YAML syntax and return the parsed JSON'],
  ['base64_encode', 'Encode UTF-8 text as Base64, standard or URL-safe'],
  ['base64_decode', 'Decode Base64 back to text'],
  ['url_encode', 'Percent-encode text for a URL'],
  ['url_decode', 'Decode percent-encoded text'],
  ['text_cleanup', 'Trim, de-duplicate and sort a list of lines'],
  ['word_count', 'Count words, characters, sentences and reading time'],
  ['case_convert', 'Convert text between upper, camel, snake, kebab and other cases'],
  ['title_case', 'Capitalize a title in AP, Chicago, APA, MLA or NYT style'],
  ['slug_generate', 'Turn titles into clean URL slugs'],
  ['list_to_sql_in', 'Turn lines of values into a SQL IN (...) list'],
  ['email_extract', 'Pull email addresses out of any text'],
  ['lorem_ipsum', 'Generate placeholder text'],
  ['timestamp_convert', 'Convert between Unix timestamps, ISO 8601, RFC 2822 and relative time'],
  ['regex_test', 'Test a regular expression: matches, positions, groups, replace'],
  ['cron_explain', 'Explain a cron expression and list its next runs in UTC'],
  ['chmod_calc', 'Explain a chmod mode such as 755'],
  ['http_status', 'Look up an HTTP status code by number or name'],
  ['user_agent_parse', 'Parse a User-Agent string into browser, OS and device'],
  ['markdown_to_html', 'Render Markdown to HTML'],
  ['subnet_calc', 'Work out network, broadcast and host range for an IPv4 CIDR block'],
  ['ab_test', 'Check whether an A/B test difference is significant'],
  ['startup_metrics', 'Runway, MRR, churn, LTV and break-even from your numbers'],
  ['uuid_generate', 'Generate random (v4) or time-ordered (v7) UUIDs'],
  ['mock_json', 'Generate fake JSON rows for testing'],
  ['password_generate', 'Hands back the password generator page; never makes a password on the server'],
  ['jwt_verify', 'Hands back the JWT decoder page; never takes your key'],
];

/**
 * The PDF hub page: every PDF tool in one place, grouped by the job the reader
 * has. Entries are page ids so names, paths and one-line blurbs stay the ones
 * the tool pages already publish; nothing here restates a tool's behaviour.
 */
const PDF_HUB: { h: string; note: string; ids: PageId[] }[] = [
  {
    h: 'Combine several PDFs, or cut one apart',
    note: 'Merging puts files in the order you drag them; splitting cuts by page range, and the bookmark splitter follows the document outline when the file has one.',
    ids: ['merge-pdf', 'split-pdf', 'split-pdf-bookmarks', 'extract-pages', 'n-up-pdf', 'pdf-page-counter'],
  },
  {
    h: 'Rearrange, delete or turn pages',
    note: 'Organize PDF is the page to open when you need several changes at once: reorder, delete, duplicate and turn in a single pass. The single-purpose pages are quicker when you know exactly what you want.',
    ids: ['organize-pdf', 'delete-pdf-pages', 'remove-blank-pages', 'rotate-pdf', 'rotate-pages'],
  },
  {
    h: 'Change the page size or the file size',
    note: 'Crop trims a margin you set by hand; Auto-crop works the white border out on its own, page by page. Resize sets a paper size such as A4 or Letter; Fit a size limit works towards a number in KB or MB instead.',
    ids: ['crop-pdf', 'autocrop-pdf', 'resize-pdf', 'resize-pdf-to-size'],
  },
  {
    h: 'Take something out for good',
    note: 'Redact PDF removes the words under a box from the file itself, opens the result to check they are gone, and says so page by page. A white cover, a crop or a black rectangle drawn in an editor only hides them.',
    ids: ['redact-pdf'],
  },
  {
    h: 'Get the content out',
    note: 'Text and pictures leave a PDF in different ways. If the page is a scan rather than a digital PDF, none of these has text to take until OCR has run over it.',
    ids: ['pdf-to-text', 'pdf-to-markdown', 'pdf-to-image', 'extract-images-pdf', 'ocr-pdf'],
  },
  {
    h: 'Build a PDF from other files',
    note: 'Pictures in, one PDF out, with the page size and the order chosen on the page.',
    ids: ['image-to-pdf'],
  },
  {
    h: 'Number it, stamp it, sign it, fill it',
    note: 'These add to the page rather than replacing what is there. Flatten is the last step: it makes form fields and annotations part of the page, so a reader can no longer type in them or move them.',
    ids: ['add-page-numbers', 'header-footer-pdf', 'watermark-pdf', 'image-watermark', 'sign-pdf', 'annotate-pdf', 'fill-pdf-form', 'add-form-field', 'flatten-pdf'],
  },
  {
    h: 'Make it smaller, plainer, or check it',
    note: 'Compressing a PDF redraws the pages as pictures, so it shrinks the file and can soften the text; that trade is stated on the page. Metadata shows and edits what the file says about itself, and Compare shows what changed between two versions.',
    ids: ['compress-pdf', 'grayscale-pdf', 'pdf-metadata', 'compare-pdf'],
  },
];


/**
 * The changelog: what changed on the site, newest first. One plain line each, and
 * only work a visitor would notice. Read from the repository's own history, so the
 * dates are the days those changes shipped.
 */
export const GUIDES: Record<GuideId, Guide> = {
  'guide-pdf-tools': {
    ...GUIDE_META['guide-pdf-tools'],
    body: (
      <>
        <p>
          A PDF problem is usually one of a dozen jobs: two files that should be one, one file that should be four, a scan that
          needs to be searchable, a page that came out sideways. Everything this site can do to a PDF is on this page, sorted by
          the job, with a line on each so you can pick the right page without opening five of them.
        </p>
        <p>
          All of them work the same way: the file is opened, changed and saved inside your browser tab, using a PDF library
          shipped as part of the page. Nothing is uploaded, there is no account, and nothing is kept once the tab is closed.
        </p>
        <p>
          The PDF pages also open the file in one workspace, so the job you came for is not the only thing you can do there.
          Pages open ready to edit: type anywhere, draw freehand, drag a band to highlight, cover an area with white, or drag a
          line of text that is already on the page. A moved line is moved inside the page, so it stays text and still searches,
          and Put it back returns it. A white cover is paint over the page, not redaction: it covers what is underneath on
          screen and on paper, and the text underneath stays in the file and can still be extracted. On the pages that redraw
          the file, like compress and grayscale, whatever you change is redrawn with the rest of the page, so the saved file is
          a picture and its text cannot be selected.
        </p>
        {PDF_HUB.map((group) => (
          <React.Fragment key={group.h}>
            <h2>{group.h}</h2>
            <p>{group.note}</p>
            <ul>
              {group.ids.map((id) => {
                const page = pageById(id);
                return (
                  <li key={id}>
                    <a href={page.path}>{page.name}</a> - {page.blurb}
                  </li>
                );
              })}
            </ul>
          </React.Fragment>
        ))}

        <h2>The pairs people mix up</h2>
        <ul>
          <li>
            <strong>Split against Extract pages.</strong> Splitting gives you a file per range or per bookmark. Extracting keeps
            one file and puts the pages you chose into it, which is what you want when the answer is a single smaller document.
          </li>
          <li>
            <strong>Rotate against Organize.</strong> Rotate PDF turns every page, which fixes a scan that came out sideways.
            Rotate pages turns only the ones you name, which fixes the two pages somebody photographed the wrong way up in a
            document that is otherwise fine.
          </li>
          <li>
            <strong>Crop against Auto-crop.</strong> Crop takes a margin you type. Auto-crop measures the content on each page
            and cuts the white border to fit, which suits scans where every page sits differently.
          </li>
          <li>
            <strong>Resize against Fit a size limit.</strong> Resizing changes the paper: A4, Letter, a scale. Fitting a size
            limit keeps the paper and aims at a number of kilobytes, for the upload box that will not take the file as it is.
          </li>
          <li>
            <strong>Compress against Fit a size limit.</strong> Compress redraws pages as pictures to make a big file small.
            Fit a size limit tries lighter settings first and stops as soon as the file is under your number, so it keeps more
            of the text when it can.
          </li>
          <li>
            <strong>PDF to image against Extract images.</strong> The first renders each page as a picture of that page. The
            second pulls out the photographs and logos that were embedded in the file, at the size they were stored.
          </li>
        </ul>

        <h2>What is not on this list</h2>
        <p>
          Password protect and unlock are missing on purpose. Encrypting a PDF properly needs a PDF engine that cannot run in a
          browser tab without cross-origin isolation, and a page that fails halfway through a file is worse than no page. Every
          tool above works on an unprotected file, and each one says so where it matters.
        </p>
        <p>
          If you arrived here from a free-plan limit elsewhere, <a href="/guides/ilovepdf-alternative/">the iLovePDF and Smallpdf comparison</a>,{' '}
          <a href="/guides/sejda-alternative/">the Sejda comparison</a> and <a href="/guides/pdf24-alternative/">the PDF24 comparison</a>{' '}
          set out what those limits are and which jobs this site does not do.
        </p>
        <p>
          Nothing here edits the text that is already on a page either: these tools add to pages, move them, turn them, or take
          the text out. Rewriting a sentence in the middle of a paragraph is a job for a word processor or a full PDF editor.
        </p>
      </>
    ),
  },
  'guide-compare-json': {
    ...GUIDE_META['guide-compare-json'],
    body: (
      <>
        <p>
          You have two versions of a JSON file: an API response before and after a deploy, two config files, or a translation
          file from two branches. You want to know what changed. Pasting both into a text diff seems obvious, but it usually
          shows far more “changes” than there really are.
        </p>

        <p>
          This guide is about JSON. If the two files are not JSON — a text file, a stylesheet, a script, a config — the
          same normalising trick does not apply, and the job is closer to{' '}
          <a href="/guides/compare-two-files-online/">comparing two files online</a>.
        </p>

        <h2>The short answer</h2>
        <p>
          To compare two JSON files while ignoring key order, normalize both sides first, then diff the text:
        </p>
        <ol>
          <li>Parse both files.</li>
          <li>Sort the keys of every object, at every depth. Array order stays as it is, because arrays are ordered in JSON.</li>
          <li>Serialise both with the same indentation and compare the two strings, or run a line diff on them.</li>
        </ol>
        <p>
          The <ToolLink id="json-diff">JSON diff</ToolLink> does those three steps with one click on “Format JSON &amp; sort keys”, in your browser and
          without an upload. If you would rather do it in code, the <code>jq</code>, Python and Node snippets below are the same three steps.
        </p>

        <h2>Why a plain diff of JSON misleads</h2>
        <p>JSON has two kinds of differences that don’t change the data at all:</p>
        <ul>
          <li>
            <strong>Key order.</strong> <code>{'{"a":1,"b":2}'}</code> and <code>{'{"b":2,"a":1}'}</code> are the same object.
            Serializers, databases and languages reorder keys freely, so two equal objects can look completely different line by
            line.
          </li>
          <li>
            <strong>Formatting.</strong> Minified JSON is one long line; pretty-printed JSON spreads the same data over hundreds.
            Indentation (2 spaces, 4 spaces, tabs) and spacing differ between tools.
          </li>
        </ul>
        <p>
          A line diff treats both as changes. Compare a minified response with a pretty-printed one and every line differs, which
          hides the one value you were looking for.
        </p>

        <h2>The fix: normalize first, then diff</h2>
        <p>Make both sides look the same wherever the data is the same, then compare:</p>
        <ol>
          <li>
            <strong>Pretty-print both</strong> with the same indentation, so each key and value sits on its own line.
          </li>
          <li>
            <strong>Sort keys</strong> alphabetically, recursively, in every object. Equal objects now have identical lines.
          </li>
          <li>
            <strong>Keep array order by default.</strong> Arrays are ordered in JSON: <code>[1,2]</code> and <code>[2,1]</code>{' '}
            really are different, so sorting them is a choice you make, not a default (see the next section).
          </li>
          <li>
            <strong>Diff the result</strong> line by line, with changed values marked word by word.
          </li>
        </ol>
        <p>The JSON diff does all four with one click on “Format JSON &amp; sort keys”, in your browser:</p>
        <ToolLink id="json-diff" />

        <h2>When array order doesn't matter</h2>
        <p>
          Some arrays are really sets: a list of tags, or records an API returns in no promised order. For those, turn on{' '}
          <strong>Ignore array order</strong> in the JSON diff and click the format button again. Every array, at any depth, is
          put in a fixed order before the diff, and the text in both editors is rewritten (undo is available).
        </p>
        <ul>
          <li>
            Items are not merged: <code>[1,1,2]</code> and <code>[1,2]</code> still differ, because the duplicate is kept.
          </li>
          <li>
            Types stay distinct: <code>1</code>, <code>"1"</code>, <code>null</code> and <code>true</code> are four different
            items.
          </li>
          <li>
            Objects inside an array are ordered by their content with keys sorted, so <code>{`{"id":1,"n":"a"}`}</code> matches
            the same object with its keys in another order.
          </li>
          <li>
            Nested arrays are sorted too, then the outer array is ordered by the sorted result.
          </li>
        </ul>
        <p>
          Because the order is lost on both sides, it also hides a real change in order. Leave it off when the order carries
          meaning, such as steps, rankings or coordinates.
        </p>

        <h2>Reading the changes as a list of paths</h2>
        <p>
          Under the format button, <strong>Changes by path</strong> lists what differs in the parsed JSON, one line per change:{' '}
          <code>$.items[1].name</code> changed, <code>$.id</code> added, <code>$.tags[*]</code> removed. It never edits the
          editors. Object keys are matched by name, and a changed type (a number that became a string) is flagged. Arrays are
          compared by position unless <strong>Ignore array order</strong> is on; then items are compared as an unordered list
          with duplicates counted, and shown as <code>[*]</code> because their position no longer means anything. Numbers are
          compared as JavaScript numbers, so integers with 16 or more digits can look equal when they are not.
        </p>

        <h2>Doing it on the command line</h2>
        <p>
          With <code>jq</code> installed, <code>-S</code> sorts keys and the output is pretty-printed, so this gives the same
          normalized comparison:
        </p>
        <Code>{`diff <(jq -S . old.json) <(jq -S . new.json)`}</Code>
        <p>In Python, the same idea:</p>
        <Code>{`import json

def normalize(path):
    with open(path) as f:
        return json.dumps(json.load(f), indent=2, sort_keys=True).splitlines()

import difflib
print("\\n".join(difflib.unified_diff(normalize("old.json"), normalize("new.json"), lineterm="")))`}</Code>
        <p>
          In Node, or in a browser console, sort the keys with a recursive function before stringifying. This is the same normalisation the tool does:
        </p>
        <Code>{`import fs from 'node:fs';

const sort = (value) =>
  Array.isArray(value)
    ? value.map(sort)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, sort(value[k])]))
      : value;

const read = (file) => JSON.stringify(sort(JSON.parse(fs.readFileSync(file, 'utf8'))), null, 2);

const same = read('old.json') === read('new.json');
console.log(same ? 'same data' : 'different');`}</Code>
        <p>
          Both snippets parse numbers as the language's own number type, so an ID longer than 15 digits can be rounded and then look equal when it is not.
          The tool keeps numbers as written, which is why it can flag that case.
        </p>

        <h2>Reading the result</h2>
        <ul>
          <li>
            <strong>A changed value</strong> shows as a modified line, with the old and new value highlighted inside it.
          </li>
          <li>
            <strong>An added key</strong> is a green line on the right only; <strong>a removed key</strong> is a red line on the
            left only.
          </li>
          <li>
            <strong>A moved array item</strong> shows as removed in one place and added in another, because arrays are ordered.
          </li>
          <li>
            <strong>Type changes</strong> are real changes: <code>"42"</code> (a string) is not <code>42</code> (a number).
          </li>
        </ul>

        <h2>Common problems</h2>
        <h3>One file isn’t valid JSON</h3>
        <p>
          Trailing commas, comments and single quotes are allowed in JavaScript but not in JSON, and they stop any JSON-aware
          comparison. The validator shows the exact line and column:
        </p>
        <ToolLink id="json-validator" />
        <h3>Big numbers change</h3>
        <p>
          IDs like <code>12345678901234567890</code> are larger than JavaScript numbers can hold exactly, so many tools quietly
          round them, and the rounding then shows up as a change, or worse, hides one. toolspace keeps numbers exactly as written.
        </p>
        <h3>Duplicate keys</h3>
        <p>
          <code>{'{"id":1,"id":2}'}</code> is technically allowed, but parsers keep only the last value, so a duplicate can hide
          data. The formatter and validator warn about them.
        </p>
        <h3>Private data</h3>
        <p>
          API responses often hold tokens or customer data. Online tools that upload your JSON to a server put that data at risk.
          Every toolspace tool runs in your browser, and what you paste is never sent anywhere.
        </p>
      </>
    ),
  },

  'guide-json-to-csv': {
    ...GUIDE_META['guide-json-to-csv'],
    body: (
      <>
        <p>
          CSV is a table: rows and columns of plain values. JSON is a tree: objects inside objects, lists inside lists. Converting
          one to the other means deciding how the tree becomes a table, and then getting past a few Excel quirks. This guide
          covers both.
        </p>

        <h2>1. Start from an array of objects</h2>
        <p>The natural shape is an array where each object becomes a row and each key a column:</p>
        <Code>{`[
  { "id": 1, "name": "Ada",   "city": "London" },
  { "id": 2, "name": "Grace", "city": "Arlington" }
]`}</Code>
        <Code>{`id,name,city
1,Ada,London
2,Grace,Arlington`}</Code>
        <p>
          API responses often wrap the array, as in <code>{'{"data": [...], "total": 2}'}</code>. Use the inner array. The
          converter does this automatically when an object holds exactly one array of objects.
        </p>
        <p>
          If objects have different keys, the columns are the union of all keys, in the order first seen, and missing values are
          left empty.
        </p>

        <h2>2. Flatten nested objects into dotted columns</h2>
        <p>
          A nested object becomes several columns named by their path. <code>{'{"address": {"city": "London", "zip": "N1"}}'}</code>{' '}
          becomes the columns <code>address.city</code> and <code>address.zip</code>. This keeps every value in its own cell, so
          you can sort and filter by it.
        </p>
        <p>
          Watch for collisions: a key that already contains a dot, like <code>{'"address.city"'}</code>, would land in the same
          column as the nested path. A careful converter keeps both, naming the second <code>address.city (2)</code>.
        </p>

        <h2>3. Decide what to do with arrays</h2>
        <p>Lists inside a row don’t fit one cell. There are three common choices:</p>
        <ul>
          <li>
            <strong>Keep them as JSON text in one cell</strong>, like <code>["admin","editor"]</code>. No data is lost and the row
            count stays the same. This is the default here.
          </li>
          <li>
            <strong>Spread them over columns</strong> (<code>roles.0</code>, <code>roles.1</code>). Works for short, fixed-length
            lists; awkward when lengths vary.
          </li>
          <li>
            <strong>One row per item</strong>, repeating the parent’s values. Good for analysis (each order line as a row), but
            the table gets longer and totals double-count.
          </li>
        </ul>

        <h2>4. Make Excel read it correctly</h2>
        <h3>Accents and emoji: UTF-8 with a BOM</h3>
        <p>
          Excel opens a plain UTF-8 CSV as if it were in an old Windows encoding, so <code>Zürich</code> turns into{' '}
          <code>ZÃ¼rich</code>. Starting the file with a byte order mark (the bytes <code>EF BB BF</code>) tells Excel it’s
          UTF-8. Google Sheets and Numbers handle either.
        </p>
        <h3>Commas or semicolons</h3>
        <p>
          In countries that write decimals with a comma (much of Europe and South America), Excel expects semicolons between
          columns. If everything lands in column A, export with a semicolon delimiter, or tab-separated.
        </p>
        <h3>Quoting</h3>
        <p>
          Cells that contain the delimiter, quotes or line breaks must be wrapped in double quotes, with inner quotes doubled
          (RFC 4180): <code>"She said ""hi"""</code>.
        </p>
        <h3>Long numbers and leading zeros</h3>
        <p>
          Excel turns <code>12345678901234567890</code> into <code>1.23457E+19</code> and drops leading zeros from postcodes and
          phone numbers. Import through Data → From Text/CSV and set those columns to Text to keep them.
        </p>

        <h2>5. Don’t let a cell run as a formula</h2>
        <p>
          A cell starting with <code>=</code>, <code>+</code>, <code>-</code> or <code>@</code> can run as a formula when the CSV
          is opened, and a formula like <code>=HYPERLINK(...)</code> from untrusted data can mislead whoever opens the file (CSV
          injection). Prefixing such cells with a single quote makes Excel show them as text. The converter does this by default
          (“Escape formulas”); turn it off if you need the raw values.
        </p>

        <h2>Do it in one step</h2>
        <p>
          The JSON to CSV converter flattens nested objects, keeps arrays as JSON, unwraps API responses, adds the BOM and escapes
          formulas, all in your browser:
        </p>
        <ToolLink id="json-to-csv" />
        <p>
          Check the JSON is valid first if the converter reports an error, or explore its structure to decide what should become
          rows:
        </p>
        <div className="flex flex-wrap gap-2">
          <ToolLink id="json-validator" />
          <ToolLink id="json-viewer" />
        </div>

        <h2>On the command line</h2>
        <p>
          For a flat array, <code>jq</code> can write CSV directly (you choose the columns):
        </p>
        <Code>{`jq -r '(.[0] | keys_unsorted) as $k | $k, (.[] | [.[$k[]]]) | @csv' data.json > data.csv`}</Code>
        <p>
          With pandas, <code>json_normalize</code> flattens nested objects into dotted columns, and <code>utf-8-sig</code> adds
          the BOM for Excel:
        </p>
        <Code>{`import json, pandas as pd

with open("data.json") as f:
    df = pd.json_normalize(json.load(f))
df.to_csv("data.csv", index=False, encoding="utf-8-sig")`}</Code>
      </>
    ),
  },
  'guide-compare-files': {
    ...GUIDE_META['guide-compare-files'],
    body: (
      <>
        <p>
          You have two versions of something: a config file before and after an edit, two drafts of a document, or a function
          before and after a refactor. You want to see what is different without reading both top to bottom. That is what a
          diff does, and reading one well takes only a few ideas.
        </p>

        <h2>What a diff shows</h2>
        <p>
          A diff is the shortest list of lines to remove and add to turn the first text into the second. Lines that are the same
          on both sides are left alone, so what you see is only what changed. A good comparison also marks which words changed
          inside a changed line, so a one-character edit does not look like a whole new line.
        </p>

        <h2>Compare two files step by step</h2>
        <ol>
          <li>
            <strong>Put the older version on the left</strong> and the newer one on the right. Swapped, every addition shows as a
            removal.
          </li>
          <li>
            <strong>Paste the text or drop the files</strong> in. In the diff checker the files are read on your machine and
            never uploaded.
          </li>
          <li>
            <strong>Read red and green.</strong> Red lines were removed, green lines were added, and changed words inside a line
            are marked.
          </li>
          <li>
            <strong>Move through the changes</strong> with the arrows instead of scrolling a long file.
          </li>
        </ol>
        <ToolLink id="diff-checker" />

        <h2>When everything looks changed</h2>
        <p>A comparison that lights up the whole file usually has one of three causes:</p>
        <ul>
          <li>
            <strong>Line endings.</strong> A file saved on Windows ends each line with CRLF, one saved on Linux or macOS with LF.
            Turn on ignore whitespace to compare only the text.
          </li>
          <li>
            <strong>Indentation.</strong> Tabs versus spaces, or a different indent width, changes the start of every line.
          </li>
          <li>
            <strong>Case.</strong> If capitalisation does not matter for your comparison, ignore case so it does not hide the real
            edits.
          </li>
        </ul>
        <p>
          For code, run both versions through the <a href="/code-beautifier/">code beautifier</a> first so formatting differences
          disappear and only real changes remain. For JSON, use the <a href="/json-diff/">JSON diff</a>, which also sorts keys.
        </p>

        <h2>Reading a unified diff</h2>
        <p>
          Git and the <code>diff -u</code> command write changes in unified format. A small example, a config file where two lines
          changed and one was added:
        </p>
        <Code>{`--- a/config.old.yml
+++ b/config.yml
@@ -1,4 +1,5 @@
 host: localhost
-port: 8080
-debug: true
+port: 9090
+debug: false
 retries: 3
+timeout: 30`}</Code>
        <ul>
          <li>
            Lines starting with <code>-</code> were removed and lines starting with <code>+</code> were added. Lines starting with a
            space are unchanged context.
          </li>
          <li>
            The <code>@@ -1,4 +1,5 @@</code> line says where the change sits: the old file’s lines 1 to 4 became the new
            file’s lines 1 to 5.
          </li>
          <li>
            The first two lines name the old file (<code>---</code>) and the new file (<code>+++</code>).
          </li>
        </ul>
        <p>
          The diff checker can download exactly this as a <code>.patch</code> file, which tools like <code>git apply</code> and{' '}
          <code>patch</code> can apply to the original.
        </p>

        <h2>Common problems</h2>
        <ul>
          <li>
            <strong>Sharing a link with private text.</strong> A share link carries both texts inside it, so anyone with the link
            can read them. Do not share links that contain passwords, keys or private data.
          </li>
          <li>
            <strong>Comparing minified or reordered data as plain text.</strong> One long line hides the real change. Format the
            data first, or use a tool made for that format.
          </li>
          <li>
            <strong>Expecting a diff to understand meaning.</strong> A diff compares characters and lines. Moving a block of code
            shows as a removal in one place and an addition in another.
          </li>
        </ul>
        <ToolLink id="line-cleaner" />
        <p>
          The line cleaner removes duplicate and blank lines and sorts lines, which helps when only the order or the blank lines
          differ.
        </p>
      </>
    ),
  },
  'guide-json-errors': {
    ...GUIDE_META['guide-json-errors'],
    body: (
      <>
        <p>
          You edited a config file, saved an API response, or pasted JSON from somewhere, and the parser refuses it:
          “Unexpected token”, “Unexpected end of JSON input”, or just a red squiggle in the editor. JSON’s rules are few
          but absolute, and one stray character breaks the whole document. These are the errors behind almost every
          failure, and the fix for each one.
        </p>

        <h2>Why JSON is so strict</h2>
        <p>
          JSON looks like JavaScript object syntax because that is where it came from, but it is a data format, not a
          programming language. It allows a small, fixed grammar: double-quoted strings, one number format, no comments,
          no conveniences. That strictness is the point: a file that parses to the same data in every language. The cost
          is that things JavaScript forgives, JSON rejects outright.
        </p>

        <h2>Trailing commas</h2>
        <p>
          The classic JSON error. A comma after the last item is fine in JavaScript and Python, but JSON expects a value
          after every comma:
        </p>
        <Code>{'{\n  "name": "app",\n  "version": "1.0.0",\n}'}</Code>
        <p>
          Remove the comma after <code>"1.0.0"</code>. Parsers often point at the <code>{'}'}</code> or <code>{']'}</code> on
          the next line, which sends people hunting in the wrong place: the real problem is the comma just before it.
        </p>

        <h2>Single quotes</h2>
        <p>
          JSON strings must be double-quoted. Single quotes, and backticks from template literals, are not valid JSON:
        </p>
        <Code>{"{'name': 'app'}"}</Code>
        <p>
          Swap the outer quotes for double quotes: <code>{'{"name": "app"}'}</code>. Apostrophes inside a string
          (<code>"it's"</code>) are content, not syntax, and can stay as they are.
        </p>

        <h2>Unquoted keys</h2>
        <p>
          JavaScript lets object keys go bare; JSON requires every key to be a double-quoted string. This shows up
          whenever an object literal is copied out of JavaScript source:
        </p>
        <Code>{'{name: "app", version: "1.0.0"}'}</Code>
        <p>
          Quote every key: <code>{'{"name": "app", "version": "1.0.0"}'}</code>.
        </p>

        <h2>Comments</h2>
        <p>
          JSON has no comments: not <code>//</code>, not <code>/* */</code>, not <code>#</code>. If a config file needs
          them, use a format that allows them, such as JSONC (what VS Code parses), JSON5 or YAML, and strip the
          comments before the file goes to a strict JSON parser.
        </p>

        <h2>Text before or after the JSON</h2>
        <p>A JSON document is exactly one value, with nothing before or after it. Three frequent offenders:</p>
        <ul>
          <li>
            <strong>Anti-hijacking prefixes.</strong> Some APIs start a response with a short prefix such as{' '}
            <code>{")]}'"}</code>. Strip the prefix before parsing.
          </li>
          <li>
            <strong>One object per line.</strong> A log file with a JSON object on every line is NDJSON
            (newline-delimited JSON), not one JSON document. Parse each line separately.
          </li>
          <li>
            <strong>Two values pasted together.</strong> Split them, or wrap them in an array.
          </li>
        </ul>

        <h2>Unescaped characters in strings</h2>
        <p>
          A literal line break cannot appear inside a JSON string; write it as <code>\n</code>. And a backslash starts
          an escape sequence, so a lone backslash followed by the wrong letter is an error. Windows paths hit this
          constantly:
        </p>
        <Code>{'"path": "C:\\users\\new"'}</Code>
        <p>
          Here <code>\n</code> reads as a newline and <code>\u</code> expects four hex digits, so the path breaks.
          Double every backslash:
        </p>
        <Code>{'"path": "C:\\\\users\\\\new"'}</Code>

        <h2>Numbers: leading zeros, NaN and Infinity</h2>
        <p>
          JSON numbers follow one strict format: no leading zeros (<code>01</code> is invalid), no hex
          (<code>0x1F</code>), no plus sign, and no <code>NaN</code> or <code>Infinity</code>, which exist in JavaScript
          but not in JSON. Where a value is genuinely missing or unlimited, use <code>null</code>.
        </p>

        <h2>Duplicate keys</h2>
        <p>
          Not a syntax error, but a quiet data bug: the specification says keys should be unique, yet most parsers
          accept duplicates and silently keep the last value. The file parses, the data is wrong. Worth checking when
          valid JSON behaves oddly.
        </p>

        <h2>Find the exact error fast</h2>
        <p>
          Hunting one bad character in a large file is slow. A validator that reports the exact line and column, and
          says in plain words what it expected, turns that hunt into one edit:
        </p>
        <ToolLink id="json-validator" />
        <p>
          Paste the file, jump to the reported position, fix it, check again. Once the file parses, the{' '}
          <ToolLink id="json-formatter">JSON formatter</ToolLink> pretty-prints it, which makes structural mistakes,
          like a closing brace one level too early, visible at a glance.
        </p>
      </>
    ),
  },
  'guide-safe-paste': {
    ...GUIDE_META['guide-safe-paste'],
    body: (
      <>
        <p>
          Safe if the tool does the work in your browser and keeps nothing. Risky if it sends the text to a server, and worse
          if it saves it behind a link. Most pages look the same from the outside, so here is how to find out which kind you
          have in front of you.
        </p>

        <h2>What went wrong at two popular formatters</h2>
        <p>
          In November 2025 the security company watchTowr{' '}
          <a href="https://labs.watchtowr.com/stop-putting-your-passwords-into-random-websites-yes-seriously-you-are-the-problem/" target="_blank" rel="noopener noreferrer">
            published what it had collected
          </a>{' '}
          from the save feature of JSONFormatter and CodeBeautify: more than 80,000 saved pieces of text, going back five
          years on the first and one year on the second. Among them were passwords, cloud keys, private keys and personal
          details. Nobody broke in. Saving a snippet made a link, the links were listed on a public “Recent Links” page, and
          anyone could walk through them.
        </p>
        <p>
          The researchers also saved a fake cloud key that was set to expire after 24 hours. Someone tried to use it 48 hours
          after it was saved, so somebody was already collecting.{' '}
          <a href="https://thehackernews.com/2025/11/years-of-jsonformatter-and-codebeautify.html" target="_blank" rel="noopener noreferrer">
            The Hacker News
          </a>{' '}
          reported at the time that both sites had switched saving off.
        </p>

        <h2>Check a tool in one minute</h2>
        <ol>
          <li>
            <strong>Open the network panel first.</strong> Press F12, choose Network, and clear the list.
          </li>
          <li>
            <strong>Paste something harmless and recognisable</strong>, such as <code>{'{"test": "purple-giraffe"}'}</code>, and
            use the tool.
          </li>
          <li>
            <strong>Look at the new requests.</strong> Open any POST and read its payload. If your giraffe is in it, the text
            left your computer.
          </li>
          <li>
            <strong>Go offline and try again.</strong> A tool that still works with the network off does its work on your
            machine.
          </li>
        </ol>
        <p>
          A request that does not contain your text can still be there: page counts and fonts are common. What matters is
          whether the text you typed is inside one.
        </p>

        <h2>Signs that a tool keeps what you paste</h2>
        <ul>
          <li>A Save button that gives you a short link. A short link cannot hold your text, so a server does.</li>
          <li>A list of recent or popular snippets from other people.</li>
          <li>An expiry setting. Something has to be stored before it can expire.</li>
          <li>A file size limit or a queue, which usually means an upload.</li>
        </ul>

        <h2>If you already pasted a secret</h2>
        <ol>
          <li>Change or revoke it now. Deleting the snippet does not undo a copy somebody made.</li>
          <li>Look at the access log of whatever it opens, from the moment you pasted it.</li>
          <li>Delete the saved snippet if the site lets you, and tell your security team if it was a work key.</li>
        </ol>
        <p>
          A JSON Web Token counts as a secret until it expires: whoever has it can use it. The same goes for a session cookie or
          a signed URL.
        </p>

        <h2>How toolspace handles it</h2>
        <p>
          The tools here run in the page. Format a file with the network panel open and you will not find your text in any
          request. Two things are worth knowing. Most pages keep your last input in your own browser so it is there when you come
          back, and “Forget input” clears it; the pages for tokens, passwords and redaction never keep it. And a share link
          holds your text inside the link itself, after the #, a part browsers do not send to the server. Anyone you give the
          link to can read it, so do not share one that contains a secret.
        </p>
        <p>
          The one exception is the <a href="/mcp/">MCP endpoint</a> for AI clients: text an agent sends there is processed
          on a server for that request and not stored. The code for all of it is{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            open source
          </a>
          .
        </p>
        <ToolLink id="json-formatter" />
        <ToolLink id="jwt-decoder" />
      </>
    ),
  },
  'guide-redact-pdf': {
    ...GUIDE_META['guide-redact-pdf'],
    body: (
      <>
        <p>
          To redact a PDF, the characters have to be deleted from the file. Drawing a black rectangle over them does not do
          that: the page then has the words and a rectangle on top, and anyone can select the words, copy them and paste them
          somewhere else.
        </p>

        <h2>Why a black box is not enough</h2>
        <p>
          A PDF page is a list of drawing instructions: put this text here, draw this line there. An editor’s rectangle,
          highlighter or white box adds one more instruction to the end of the list. The text instruction before it is
          untouched, and copying, searching and screen readers all use the text, not the picture on your screen.
        </p>

        <h2>Check any redacted file yourself</h2>
        <ol>
          <li>Open the PDF, press Ctrl+A or Cmd+A, copy, and paste into a plain text editor. Read what comes out.</li>
          <li>Search the PDF for a word you removed.</li>
          <li>Look at the document properties: the title and author often carry a name.</li>
          <li>Open the bookmarks, comments and attachments, if there are any.</li>
        </ol>
        <p>If a removed word shows up in any of these, the file is not redacted, whatever it looks like.</p>

        <h2>Places a name hides besides the page</h2>
        <ul>
          <li>
            <strong>Metadata.</strong> Title, author, subject and keywords, sometimes twice.
          </li>
          <li>
            <strong>Earlier versions.</strong> Many editors save by adding to the end of the file, so the old page is still in
            there.
          </li>
          <li>
            <strong>Accessibility tags.</strong> They can hold the text of a line in words, separate from the page.
          </li>
          <li>
            <strong>Comments, form fields and bookmarks.</strong> A bookmark repeats a heading; a field keeps its value.
          </li>
          <li>
            <strong>Attachments and thumbnails.</strong> Some files carry the document they were made from.
          </li>
        </ul>

        <h2>Three ways that work</h2>
        <p>
          <strong>Use a tool that removes the text.</strong> It should delete the characters, clean the places above, and tell
          you when it cannot. Redact PDF on this site does that in your browser, so the document is not uploaded to anyone in
          order to protect it. It then opens the result with a second PDF reader and offers the download only if the words are
          gone.
        </p>
        <ToolLink id="redact-pdf" />
        <p>
          <strong>Turn the page into a picture with the boxes in it.</strong> A picture holds no text, so nothing can be copied
          out. The cost is that nobody can search or select the rest of the page either. This is the right way for scans.
        </p>
        <p>
          <strong>Remove it in the original document</strong> and export a new PDF. If you have the Word file, this is the
          cleanest of the three. Replace the words, do not just colour them.
        </p>

        <h2>What a black bar still tells people</h2>
        <p>
          The length of the bar hints at the length of the word, and the sentence around it can give away the rest: “the CEO,
          ████, said” hides nothing. Cover a little more than the word itself, take out titles and dates that point to one
          person, and check that the same name is not still on another page.
        </p>
      </>
    ),
  },
  'guide-json-errors-list': {
    ...GUIDE_META['guide-json-errors-list'],
    body: (
      <>
        <p>
          Every message below was produced by giving the same broken text to <code>JSON.parse</code> in Chrome 159 and Safari
          27.2. Node, Edge and other Chromium browsers use the same engine as Chrome, so they word it the same way, though
          older versions say less.
        </p>

        <h2>Unexpected token '&lt;', "&lt;!DOCTYPE "... is not valid JSON</h2>
        <p>
          <strong>You asked for JSON and got a web page.</strong> The <code>&lt;</code> is the first character of an HTML
          document. Your JSON is not broken; the wrong thing came back. Usually it is one of these:
        </p>
        <ul>
          <li>The address is wrong, and the server answered with its “not found” page or the app’s own start page.</li>
          <li>You are signed out, and the request was sent on to a login page.</li>
          <li>The server crashed and sent its error page.</li>
          <li>In development, the request went to the front-end server instead of the API.</li>
        </ul>
        <p>Look at what came back before parsing it:</p>
        <Code>{`const res = await fetch('/api/user');
const body = await res.text();
if (!res.ok || !res.headers.get('content-type')?.includes('json')) {
  throw new Error(\`Expected JSON, got \${res.status}: \${body.slice(0, 200)}\`);
}
const user = JSON.parse(body);`}</Code>
        <p>The first 200 characters nearly always name the culprit. Safari says “Unrecognized token '&lt;'” for the same thing.</p>

        <h2>Unexpected end of JSON input</h2>
        <p>
          <strong>The text stopped too early, or there was none.</strong> An empty response is the most common cause: a 204
          answer, a request that failed, or an empty file. If the text is only cut off, the download or the copy was
          incomplete. Safari says “Unexpected EOF”.
        </p>

        <h2>"[object Object]" is not valid JSON</h2>
        <p>
          <strong>It was already an object.</strong> <code>JSON.parse</code> turned it into the words “[object Object]” and
          tried to read those. Remove the extra <code>JSON.parse</code>: <code>await res.json()</code> has already done it. The
          same happens when an object is put into <code>localStorage</code> without <code>JSON.stringify</code>.
        </p>

        <h2>"undefined" is not valid JSON</h2>
        <p>
          <strong>The variable was empty.</strong> A misspelt property, or a value that had not arrived yet. A missing{' '}
          <code>localStorage</code> key gives <code>null</code>, which parses without an error, so look elsewhere.
        </p>

        <h2>The rest, side by side</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="JSON error messages by browser">
          <table>
            <thead>
              <tr>
                <th>What you wrote</th>
                <th>Chrome, Edge, Node</th>
                <th>Safari</th>
                <th>Fix</th>
              </tr>
            </thead>
            <tbody>
              {JSON_MESSAGES.map(([wrote, chrome, safari, fix]) => (
                <tr key={wrote}>
                  <td>
                    <code>{wrote}</code>
                  </td>
                  <td>{chrome}</td>
                  <td>{safari}</td>
                  <td>{fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>What “position 8” means</h2>
        <p>
          It counts characters from the start, and the first one is 0. Newer versions add the line and column, which start at 1.
          The position is where the parser gave up, not where the mistake is: for a trailing comma it points at the bracket after
          the comma. Look just before it.
        </p>
        <p>
          For a long file, let a validator take you there. This one shows the line, says what it expected and works on your own
          machine, so an API response with customer data in it stays with you:
        </p>
        <ToolLink id="json-validator" />
        <p>
          For what JSON allows and why, see <a href={pageById('guide-json-errors').path}>how to fix invalid JSON</a>.
        </p>
      </>
    ),
  },
  'guide-upload-limits': {
    ...GUIDE_META['guide-upload-limits'],
    body: (
      <>
        <p>
          For a photo or a signature, use a tool that aims at a size and saves a JPG. For a scanned PDF, lower the resolution of
          its pages. For a PDF made from a document, export it again instead of compressing it. Which one you have decides
          everything, so start there.
        </p>

        <h2>A photo or a signature</h2>
        <ol>
          <li>Crop to what the form asks for. A face against a wall needs far fewer kilobytes than the whole room.</li>
          <li>If the form gives exact pixels, resize to them.</li>
          <li>Set the limit and save as JPG.</li>
        </ol>
        <ToolLink id="image-to-size" />
        <p>
          Common caps have their own pages, already aimed: <ToolLink id="compress-image-to-20kb">compress an image to 20 KB</ToolLink> for
          signatures and <ToolLink id="compress-image-to-50kb">compress an image to 50 KB</ToolLink> for photos. When the form also fixes the
          pixels and a minimum size, the <ToolLink id="exam-photo-resizer">exam photo resizer</ToolLink> and{' '}
          <ToolLink id="signature-resizer">signature resizer</ToolLink> do pixels and the size range in one step.
        </p>
        <p>
          As a guide, in Chrome our detailed 2400 × 1600 test photo came out at 1653 × 1102 pixels for 100 KB, 1169 × 779 for 50 KB and 739
          × 493 for 20 KB, which is still plenty for a passport-style photo. Safari’s JPG files are bigger, so if a small limit costs too much detail there, try Chrome.
        </p>

        <h2>A scanned PDF</h2>
        <p>
          A scan is a photo of each page, usually at a far higher resolution than anyone needs to read it. Drawing the pages
          again at a lower one is what makes it small. In Chrome, a two-page test scan of 1.3 MB became:
        </p>
        <div className="table-box" tabIndex={0} role="region" aria-label="A scan at different limits">
          <table>
            <thead>
              <tr>
                <th>Limit</th>
                <th>Result</th>
                <th>Page resolution</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1 MB</td>
                <td>909 KB</td>
                <td>200 dpi, close to the original</td>
              </tr>
              <tr>
                <td>500 KB</td>
                <td>464 KB</td>
                <td>150 dpi, fine for reading and printing</td>
              </tr>
              <tr>
                <td>200 KB</td>
                <td>116 KB</td>
                <td>120 dpi, softer, normal print still readable</td>
              </tr>
              <tr>
                <td>100 KB</td>
                <td>61 KB</td>
                <td>100 dpi, check the small print</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ToolLink id="resize-pdf-to-size" />
        <p>
          The two caps forms use most have their own pages, already aimed:{' '}
          <ToolLink id="compress-pdf-to-100kb">compress a PDF to 100 KB</ToolLink> and{' '}
          <ToolLink id="compress-pdf-to-200kb">compress a PDF to 200 KB</ToolLink>.
        </p>
        <p>
          More pages mean fewer kilobytes for each. If ten pages will not fit under 200 KB, send only the ones the form asks for:{' '}
          <ToolLink id="extract-pages">extract the pages</ToolLink> first.
        </p>

        <h2>A PDF made from a document</h2>
        <p>
          If you can select the text, the page is already compact, and turning it into a picture often makes the file bigger. When
          such a file is heavy, pictures inside it are the reason. Go back to the document, make the pictures smaller and export it
          again. In Word, “Minimum size” in the PDF save options does this for you.
        </p>

        <h2>Before you upload</h2>
        <ul>
          <li>Open the file and read the smallest print on it. If you cannot, neither can the person checking it.</li>
          <li>Check the type. A form that wants JPG refuses a PNG, whatever its name says.</li>
          <li>Keep the original. You will need it for the next form with a different limit.</li>
          <li>
            Many online compressors upload your file to do the work. For an ID card, a bank statement or a medical report, use one
            that does not. <a href={pageById('guide-safe-paste').path}>Here is how to tell</a>.
          </li>
        </ul>
      </>
    ),
  },
  'guide-diffchecker': {
    ...GUIDE_META['guide-diffchecker'],
    body: (
      <>
        <p>
          We make toolspace, so read this knowing that. The Diffchecker details come from its own{' '}
          <a href="https://www.diffchecker.com/pricing/" target="_blank" rel="noopener noreferrer">
            pricing page
          </a>{' '}
          on 29 December 2026, and may have changed since.
        </p>
        <p>
          In short: to compare text, code or JSON, toolspace gives you without a limit what Diffchecker's free plan gives you a few times a month,
          and nothing you paste leaves the tab. To compare Word files, spreadsheets, images or whole folders, to get an AI summary of the changes, or
          to keep a saved comparison a colleague can open, use Diffchecker.
        </p>

        <h2>Text comparison, free plan against free tool</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="Diffchecker free plan and toolspace">
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Diffchecker, free plan</th>
                <th>toolspace</th>
              </tr>
            </thead>
            <tbody>
              {DIFF_FEATURES.map(([feature, theirs, ours]) => (
                <tr key={feature}>
                  <td>{feature}</td>
                  <td>{theirs}</td>
                  <td>{ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Diffchecker’s Pro + Desktop plan removes those limits for $15 per user a month. toolspace has no account, and its core tools are free; an optional Pro pass is planned (see pricing).
        </p>

        <h2>What “no upload” means on this site</h2>
        <p>
          The comparison runs in your browser tab, against the text you pasted, and it keeps working with the network off. A share link carries both
          texts inside the link itself, after the <code>#</code>, a part browsers do not send anywhere. You can check that rather than take it: open the
          page, switch your connection off, and compare two texts.
        </p>
        <p>
          Diffchecker’s own pricing page lists “Your files never leave your device” as a Desktop feature of the paid plan, which tells you where the web
          version does its work. Its free plan needs no sign-up either, so the difference between the two is not “account or no account”.
        </p>

        <h2>Where Diffchecker is better</h2>
        <ul>
          <li>Word, PowerPoint or Excel files compared as documents, or a redline with tracked changes.</li>
          <li>Two folders compared at once.</li>
          <li>Two images compared.</li>
          <li>A saved comparison that a colleague can comment on.</li>
          <li>An AI summary of the changes, or support and single sign-on for a company.</li>
        </ul>

        <h2>Where toolspace is the better fit</h2>
        <ul>
          <li>Text, code or config files compared often, with every option on.</li>
          <li>
            JSON compared by meaning, with keys sorted first: the <ToolLink id="json-diff">JSON diff</ToolLink>.
          </li>
          <li>
            A <code>.patch</code> file that <code>git apply</code> accepts.
          </li>
          <li>
            Code you can read:{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              it is open source
            </a>
            .
          </li>
        </ul>
        <ToolLink id="diff-checker" />

        <p>
          If the question is not which tool keeps the text in the browser but which of the two to use, the short answer with the table that
          decides it is on <a href="/guides/toolspace-vs-diffchecker/">toolspace vs Diffchecker</a>.
        </p>

        <h2>How to check any comparison tool, including this one</h2>
        <p>
          Open the tool, open your browser’s developer tools, and watch the Network panel while you compare two texts. A tool that uploads shows a
          request carrying your text; one that does not shows nothing but analytics. The same test works on Diffchecker, and it is written out step by
          step in <a href="/guides/safe-to-paste-online/">how to tell whether an online tool sends your data away</a>.
        </p>

        <h2>If you would rather install something</h2>
        <p>
          <a href="https://winmerge.org/" target="_blank" rel="noopener noreferrer">
            WinMerge
          </a>{' '}
          on Windows and{' '}
          <a href="https://meldmerge.org/" target="_blank" rel="noopener noreferrer">
            Meld
          </a>{' '}
          on Linux are free, open source, work offline and compare folders. If the files are in git, <code>git diff</code> is already
          on your machine.
        </p>
      </>
    ),
  },
  'guide-it-tools': {
    ...GUIDE_META['guide-it-tools'],
    body: (
      <>
        <p>
          IT-Tools is a well-made, open source collection of developer utilities, and it is the first thing many people install when they want a toolbox
          they host themselves. This page is the comparison for the case where the job is not a hash or a UUID but a file: a PDF to shrink, an audio clip
          to trim, a video to turn into a GIF. We make toolspace, so read it knowing that; every IT-Tools detail below comes from its own{' '}
          <a href="https://it-tools.tech/" target="_blank" rel="noopener noreferrer">
            tool list
          </a>{' '}
          and{' '}
          <a href="https://github.com/CorentinTh/it-tools" target="_blank" rel="noopener noreferrer">
            repository
          </a>{' '}
          as they read on 29 December 2026.
        </p>

        <h2>The difference in one line</h2>
        <p>
          IT-Tools is broader on cryptography, networking and encoding, and you can run it on your own server. toolspace is narrower on those and much
          wider on files: the PDF, audio and video tools work in the browser here, while IT-Tools has one PDF tool (a signature checker) and a camera
          recorder.
        </p>

        <h2>Side by side</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="IT-Tools and toolspace, by category">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>IT-Tools</th>
                <th>toolspace</th>
              </tr>
            </thead>
            <tbody>
              {IT_TOOLS_COMPARISON.map(([category, theirs, ours]) => (
                <tr key={category}>
                  <td>{category}</td>
                  <td>{theirs}</td>
                  <td>{ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Where IT-Tools is better</h2>
        <ul>
          <li>
            Self-hosting. It runs as a Docker container behind your own domain, so the tools sit inside your network and under your logs. toolspace is a
            public site you cannot run privately, though its{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              source
            </a>{' '}
            is open and can be built and served anywhere.
          </li>
          <li>
            Cryptography and networking depth: BIP39 passphrases, HMAC, RSA key pairs, bcrypt, ULID, IPv4 range expansion, MAC address lookup, IBAN and
            phone number parsing. None of that is here.
          </li>
          <li>
            Its own text diff and JSON diff for a quick comparison, and converters between YAML, TOML, XML and JSON in both directions.
          </li>
          <li>One project, one licence (GPL-3.0), and about 41,600 stars on GitHub when this was written.</li>
        </ul>

        <h2>Where toolspace is the better fit</h2>
        <ul>
          <li>
            Files. More than thirty <a href="/pdf-tools/">PDF tools</a>: merge, split, organise, compress, crop, redact, sign, fill a form, OCR, convert
            to text or Markdown. IT-Tools' one PDF tool checks signatures.
          </li>
          <li>
            <a href="/audio-tools/">Audio</a> and <a href="/video-tools/">Video</a>: trim, fade, normalise, change speed, convert to WAV, draw a
            waveform, and turn a clip into a GIF, a sticker or a set of frames. IT-Tools records from a camera and does nothing else with media.
          </li>
          <li>
            A full <ToolLink id="diff-checker">diff checker</ToolLink> rather than a quick text diff: side by side or unified, character level, ignore
            whitespace, merge changes, and a <code>.patch</code> export.
          </li>
          <li>
            The file tools never upload. Each one does the work in your tab, so the PDF, image, audio and video pages still work on a work laptop that
            blocks file uploads.
          </li>
        </ul>

        <h2>The honest bottom line</h2>
        <p>
          If you want a toolbox on your own server for hashing, encoding and network work, install IT-Tools; it is good at that, and you keep the
          traffic. If the job is a PDF, an image, an audio clip or a video in the browser without an upload, that is what this site is for. Plenty of
          people will want both, and nothing here is meant to talk you out of the other one.
        </p>
        <ToolLink id="pdf-tools" />
      </>
    ),
  },
  'guide-vs-diffchecker': {
    ...GUIDE_META['guide-vs-diffchecker'],
    body: (
      <>
        <p>
          toolspace and Diffchecker both compare two versions of a text, both let you start without an account, and both are free to try. They are built on
          different bets, so the choice is less about features than about what you are comparing and where you are willing to put it. We make toolspace,
          so read this knowing that; what is said about Diffchecker below comes from its own{' '}
          <a href="https://www.diffchecker.com/pricing/" target="_blank" rel="noopener noreferrer">
            pricing page
          </a>{' '}
          and{' '}
          <a href="https://www.diffchecker.com/" target="_blank" rel="noopener noreferrer">
            text comparison page
          </a>{' '}
          as they read on 29 December 2026.
        </p>

        <h2>The short version</h2>
        <ul>
          <li>Comparing code, config, logs or JSON, often, and you would rather the text never left your machine: toolspace.</li>
          <li>Comparing Word, PowerPoint or Excel files, whole folders or images, or you want a saved comparison a colleague can comment on: Diffchecker.</li>
        </ul>

        <h2>What separates them</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="toolspace and Diffchecker, the differences that decide it">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>toolspace</th>
                <th>Diffchecker</th>
              </tr>
            </thead>
            <tbody>
              {VS_ROWS.map(([what, ours, theirs]) => (
                <tr key={what}>
                  <td>{what}</td>
                  <td>{ours}</td>
                  <td>{theirs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Pick Diffchecker if</h2>
        <ul>
          <li>The files are documents rather than text: .docx, .pptx, .xlsx, PDFs as documents, or two folders at once.</li>
          <li>You need a redline with tracked changes, or an AI summary of what changed.</li>
          <li>You want the comparison saved on their site so someone else can open it later.</li>
          <li>You would rather run a desktop app offline than a browser tab, and the $15 per user a month is fine.</li>
        </ul>

        <h2>Pick toolspace if</h2>
        <ul>
          <li>The text is code, JSON, YAML, logs or configuration, and the same comparison happens several times a day.</li>
          <li>It should not be uploaded at all: the work runs in the tab, and it still runs with the network off.</li>
          <li>
            You want character-level differences, unified view, merge and a <code>.patch</code> export without a monthly counter, which on Diffchecker's
            free plan are limited to 5 or 10 tries a month.
          </li>
          <li>
            You want to read the code that does it: this site is{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              open source, MIT
            </a>
            .
          </li>
        </ul>

        <h2>The honest summary</h2>
        <p>
          Diffchecker is the more complete product and has been for years: it compares document formats and folders that this site does not touch, and it
          sells support, single sign-on and an offline desktop app. toolspace is the narrower tool that never uploads your text and never counts your
          tries. If your work is code, the narrower one is usually enough.
        </p>
        <p>
          The feature-by-feature detail, including the free-plan limits and where Diffchecker wins, is on{' '}
          <a href="/guides/diffchecker-alternative/">the Diffchecker alternative page</a>.
        </p>
        <ToolLink id="diff-checker" />
      </>
    ),
  },
  'guide-ilovepdf': {
    ...GUIDE_META['guide-ilovepdf'],
    body: (
      <>
        <p>
          We make toolspace, so read this knowing that. The iLovePDF details come from its own{' '}
          <a href="https://www.ilovepdf.com/pricing" target="_blank" rel="noopener noreferrer">
            pricing page
          </a>{' '}
          and{' '}
          <a href="https://www.ilovepdf.com/help/security" target="_blank" rel="noopener noreferrer">
            security page
          </a>
          , and the Smallpdf details from its own{' '}
          <a href="https://smallpdf.com/blog/smallpdf-free-vs-pro-plan-comparison" target="_blank" rel="noopener noreferrer">
            Free vs Pro comparison
          </a>{' '}
          and{' '}
          <a href="https://smallpdf.com/blog/is-smallpdf-safe" target="_blank" rel="noopener noreferrer">
            safety page
          </a>
          , all read on 29 December 2026. Plans and prices change, and Smallpdf prices vary by country, so theirs is the final word.
        </p>
        <p>
          In short: for merging, splitting, compressing, rotating, redacting, signing and the other page-level jobs, the 35 PDF tools here do the work
          in your tab with no account and no daily counter. For converting between PDF and Word, Excel or PowerPoint, editing the text inside a PDF,
          password protection, AI summaries or a desktop app, use iLovePDF or Smallpdf; this site does not do those.
        </p>

        <h2>Free plan against free tool</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="iLovePDF and Smallpdf free plans and toolspace">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>iLovePDF, free</th>
                <th>Smallpdf, free</th>
                <th>toolspace</th>
              </tr>
            </thead>
            <tbody>
              {PDF_COMPARISON.map(([job, ilove, small, ours]) => (
                <tr key={job}>
                  <td>{job}</td>
                  <td>{ilove}</td>
                  <td>{small}</td>
                  <td>{ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The limits are different in shape. iLovePDF meters each task: how many files, and how large. Smallpdf caps the free plan at "limited document
          downloads" without publishing a number on its pricing page. Here there is no meter; the practical limit is your browser's memory, which a
          very large scan can still exhaust.
        </p>

        <h2>What "no upload" means here</h2>
        <p>
          Both big tools are open about the upload: iLovePDF says the file travels encrypted to its servers and is deleted within two hours; Smallpdf
          says free-tool files are deleted after one hour. For an ordinary document that is a reasonable arrangement, and both hold ISO 27001
          certification. It is still a copy of your file on someone else's machine for that hour or two.
        </p>
        <p>
          Here the file is opened, changed and saved inside the tab, and the tools keep working with the network off. That matters when the document is a
          contract, a payslip, an identity scan or anything a policy says must not be uploaded at all. You do not have to take it on trust: load a tool,
          switch your connection off, and run the job. The same check is written out in{' '}
          <a href="/guides/safe-to-paste-online/">how to tell whether an online tool sends your data away</a>.
        </p>

        <h2>Where iLovePDF and Smallpdf are better</h2>
        <ul>
          <li>Converting between PDF and Word, Excel or PowerPoint, in either direction.</li>
          <li>Editing the text that is already on a page, rather than adding to the page.</li>
          <li>Password-protecting or unlocking a PDF, and converting to PDF/A.</li>
          <li>AI summaries, chat with a PDF, and translation.</li>
          <li>Desktop and mobile apps, signature requests with an audit trail, workflows, support and single sign-on for a company.</li>
          <li>Very large batches: their paid plans take files up to gigabytes, which a browser tab will not.</li>
        </ul>

        <h2>Where toolspace is the better fit</h2>
        <ul>
          <li>
            The everyday page jobs, as often as you need them: <ToolLink id="merge-pdf">merge</ToolLink>,{' '}
            <ToolLink id="split-pdf">split</ToolLink>, <ToolLink id="compress-pdf">compress</ToolLink>,{' '}
            <ToolLink id="organize-pdf">organize</ToolLink>, <ToolLink id="rotate-pdf">rotate</ToolLink>.
          </li>
          <li>
            Getting a file under an upload limit, <ToolLink id="resize-pdf-to-size">by target size</ToolLink> rather than by guesswork; the{' '}
            <a href="/guides/file-under-size-limit/">size-limit guide</a> covers the form-upload cases.
          </li>
          <li>
            <ToolLink id="redact-pdf">Redaction that removes the text</ToolLink>, not a black box over it, and{' '}
            <ToolLink id="ocr-pdf">OCR</ToolLink> on a scan, both without an account.
          </li>
          <li>
            The whole list, grouped by job, is on <a href="/guides/pdf-tools/">the PDF tools page</a>; the code is{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              open source, MIT
            </a>
            .
          </li>
        </ul>
        <ToolLink id="merge-pdf" />

        <h2>Questions</h2>
        {GUIDE_META['guide-ilovepdf'].faq?.map(({ q, a }) => (
          <React.Fragment key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </React.Fragment>
        ))}
        <p>
          The same comparison for the other big PDF sites is on <a href="/guides/sejda-alternative/">the Sejda alternative page</a> and{' '}
          <a href="/guides/pdf24-alternative/">the PDF24 alternative page</a>; for text instead of PDFs,{' '}
          <a href="/guides/diffchecker-alternative/">the Diffchecker alternative page</a>.
        </p>
      </>
    ),
  },
  'guide-sejda': {
    ...GUIDE_META['guide-sejda'],
    body: (
      <>
        <p>
          We make toolspace, so read this knowing that. The Sejda details come from its own{' '}
          <a href="https://www.sejda.com/upgrade" target="_blank" rel="noopener noreferrer">
            pricing page
          </a>
          , its tool pages, its{' '}
          <a href="https://www.sejda.com/privacy" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>{' '}
          and{' '}
          <a href="https://www.sejda.com/security" target="_blank" rel="noopener noreferrer">
            security page
          </a>
          , all read on 29 December 2026. Prices are the US dollar figures its page showed; taxes can change the checkout total.
        </p>
        <p>
          In short: Sejda Web is free with no sign-up, but metered at 3 tasks per hour with page and size caps that differ per tool, and the work happens
          on Sejda's servers. Here there is no meter and no upload. Sejda's real edge is editing the text already inside a PDF and converting to Word or
          Excel, which this site does not do.
        </p>

        <h2>Free plan against free tool</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="Sejda free plan and toolspace compared">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Sejda Web, free</th>
                <th>toolspace</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Tasks', '3 per hour', 'No counter'],
                ['Edit PDF', 'Up to 200 pages or 50 MB', 'Add text and sign; cannot retype existing text'],
                ['Compress', 'Up to 200 pages or 100 MB', 'No page cap; browser memory is the limit'],
                ['Merge', 'Up to 50 pages or 50 MB', 'No page cap'],
                ['PDF to Excel', 'Up to 10 pages or 50 MB', 'Not available; CSV from JSON, not PDF'],
                ['Where the file goes', 'Uploaded to Sejda servers; tool pages say deleted after 2 hours', 'Nowhere: opened, changed and saved in the tab'],
                ['Paid relief', '$5 week pass, $7.50/month, $63/year with desktop', 'Free; optional Pro pass planned for batch features'],
              ].map(([job, theirs, ours]) => (
                <tr key={job}>
                  <td>{job}</td>
                  <td>{theirs}</td>
                  <td>{ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The caps are per tool, printed on each Sejda tool page, and the hourly meter is the one people meet first: the fourth job in an hour waits, or
          costs a week pass. Sejda Desktop is a separate installed app with a daily meter instead, 3 tasks a day free, processing files on your own
          computer.
        </p>

        <h2>What "no upload" means here</h2>
        <p>
          Sejda is plain about the upload: its pricing page describes Sejda Web as the service where you upload documents and process them on its servers,
          encrypted in transit and at rest, with tool pages stating files are automatically deleted after 2 hours and its privacy policy adding that no
          backups are made. For an ordinary document that is a reasonable arrangement. Its terms also tell users not to submit sensitive personal
          information, including government ID numbers, to the hosted products.
        </p>
        <p>
          Here the file is opened, changed and saved inside the tab, and the tools keep working with the network off. That matters when the document is a
          contract, a payslip or an identity scan. You do not have to take it on trust: load a tool, switch your connection off, and run the job. The same
          check is written out in <a href="/guides/safe-to-paste-online/">how to tell whether an online tool sends your data away</a>.
        </p>

        <h2>Where Sejda is better</h2>
        <ul>
          <li>Editing the text already on a page: click a sentence and retype it, with fonts, find-and-replace and whiteout. Not on scans, even paid.</li>
          <li>Converting between PDF and Word, Excel or PowerPoint. This site extracts text, Markdown and images, and builds PDFs from images, only.</li>
          <li>OCR to a searchable PDF with a language selector; here OCR is English only.</li>
          <li>A desktop app for Windows, macOS and Linux that processes locally, plus cloud pickers for Drive and Dropbox and share links.</li>
          <li>Paid capacity: 500 MB uploads and 21-minute tasks, beyond what a browser tab on a small device will hold.</li>
        </ul>

        <h2>Where toolspace is the better fit</h2>
        <ul>
          <li>
            The everyday page jobs, as often as you need them, with no hourly meter: <ToolLink id="merge-pdf">merge</ToolLink>,{' '}
            <ToolLink id="split-pdf">split</ToolLink>, <ToolLink id="compress-pdf">compress</ToolLink>,{' '}
            <ToolLink id="organize-pdf">organize</ToolLink>, <ToolLink id="rotate-pdf">rotate</ToolLink>.
          </li>
          <li>
            Identity documents that should not be uploaded at all: <ToolLink id="mask-aadhaar">mask an Aadhaar</ToolLink>,{' '}
            <ToolLink id="redact-pdf">redact a PDF</ToolLink>, or put <ToolLink id="id-card-front-back">both sides of a card on one page</ToolLink>.
          </li>
          <li>
            Getting a file under an upload limit <ToolLink id="resize-pdf-to-size">by target size</ToolLink>, and the whole list grouped by job on{' '}
            <a href="/guides/pdf-tools/">the PDF tools page</a>. The code is{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              open source, MIT
            </a>
            .
          </li>
        </ul>
        <ToolLink id="merge-pdf" />

        <h2>Questions</h2>
        {GUIDE_META['guide-sejda'].faq?.map(({ q, a }) => (
          <React.Fragment key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </React.Fragment>
        ))}
        <p>
          The same comparison for the other big PDF sites is on <a href="/guides/ilovepdf-alternative/">the iLovePDF alternative page</a> and{' '}
          <a href="/guides/pdf24-alternative/">the PDF24 alternative page</a>.
        </p>
      </>
    ),
  },
  'guide-pdf24': {
    ...GUIDE_META['guide-pdf24'],
    body: (
      <>
        <p>
          We make toolspace, so read this knowing that. The PDF24 details come from its own{' '}
          <a href="https://tools.pdf24.org" target="_blank" rel="noopener noreferrer">
            tools homepage
          </a>
          , its{' '}
          <a href="https://help.pdf24.org/en/edit-pdf-without-uploading/" target="_blank" rel="noopener noreferrer">
            guide to editing without uploading
          </a>
          , its{' '}
          <a href="https://tools.pdf24.org/en/creator" target="_blank" rel="noopener noreferrer">
            Creator page
          </a>{' '}
          and its{' '}
          <a href="https://www.pdf24.org/en/privacy.html" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>
          , all read on 29 December 2026. PDF24 is unusually open about how it works, which makes this comparison easy to check.
        </p>
        <p>
          In short: PDF24 is genuinely free, with no Premium tier for its PDF tools that its pages mention, paid for by advertising online. The catch is
          the upload. Most of its online tools send your file to its servers in Germany, and transfer starts when you add the file. Here, every tool runs
          in your tab, with no advertising and no upload, on any operating system.
        </p>

        <h2>Free against free</h2>
        <div className="table-box" tabIndex={0} role="region" aria-label="PDF24 and toolspace compared">
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>PDF24 online</th>
                <th>toolspace</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Price', 'Free, no sign-up, advertising on the pages', 'Free, no sign-up, no advertising'],
                ['Daily or task limits', 'None found; technical caps such as 1,000 MB per file', 'None; your browser memory is the limit'],
                ['Where the file goes', 'Most tools upload to servers in Germany; deleted about an hour after use', 'Nowhere: opened, changed and saved in the tab'],
                ['Works offline', 'A minority of tools; the Windows desktop app does', 'Yes, once the page has loaded'],
                ['Desktop app', 'Free Windows suite with a virtual PDF printer', 'None; the browser is the app'],
                ['OCR', 'Yes, more than 100 languages, online and offline', 'English only, in the browser'],
                ['PDF to Word and back', 'Yes, on its servers', 'No'],
                ['Editing existing PDF text', 'Not yet, by its own guide', 'No'],
              ].map(([job, theirs, ours]) => (
                <tr key={job}>
                  <td>{job}</td>
                  <td>{theirs}</td>
                  <td>{ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The upload numbers are PDF24's own: in its December 2026 test of its tool pages, 85 uploaded as soon as a file was added, 12 uploaded on save,
          and 14 worked in the browser only. Merge, compress, split, OCR and conversions are in the upload group. Its privacy policy says files are
          usually deleted an hour after uploading, are not looked at, and are processed within the EU.
        </p>

        <h2>Where PDF24 is better</h2>
        <ul>
          <li>OCR in more than 100 languages, including offline batch OCR with hot folders and a command line.</li>
          <li>A free Windows desktop suite: virtual PDF printer, Explorer right-click tools, scanner import, screen capture, company deployment.</li>
          <li>Converting between PDF and Word, Excel or PowerPoint, and files up to 1,000 MB that a browser tab may not hold.</li>
          <li>EU e-invoice tools (ZUGFeRD, XRechnung, Peppol) and internet fax, if you are in that world.</li>
        </ul>

        <h2>Where toolspace is the better fit</h2>
        <ul>
          <li>
            Documents that must not be uploaded at all: contracts, payslips, identity scans. <ToolLink id="mask-aadhaar">Mask an Aadhaar</ToolLink>,{' '}
            <ToolLink id="redact-pdf">redact a PDF</ToolLink> or <ToolLink id="merge-pdf">merge</ToolLink> with the network switched off.
          </li>
          <li>Mac, Linux, Chromebook or phone, where PDF24's desktop app does not run and its online tools upload.</li>
          <li>No advertising, and the code is open source (MIT) if you want to check the no-upload claim rather than trust it.</li>
          <li>
            The everyday page jobs as often as you need them; the whole list is on <a href="/guides/pdf-tools/">the PDF tools page</a>.
          </li>
        </ul>
        <ToolLink id="merge-pdf" />

        <h2>Questions</h2>
        {GUIDE_META['guide-pdf24'].faq?.map(({ q, a }) => (
          <React.Fragment key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </React.Fragment>
        ))}
        <p>
          The same comparison for the other big PDF sites is on <a href="/guides/ilovepdf-alternative/">the iLovePDF alternative page</a> and{' '}
          <a href="/guides/sejda-alternative/">the Sejda alternative page</a>.
        </p>
      </>
    ),
  },
  'changelog': {
    ...GUIDE_META['changelog'],
    body: (
      <>
        <p>
          Follow the same list as a feed: <a href="/changelog/feed.xml">RSS</a>. It carries one item per day, newest first.
        </p>
        {CHANGES.map((day) => (
          <React.Fragment key={day.date}>
            <h2>{day.label}</h2>
            <ul>
              {day.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </React.Fragment>
        ))}
      </>
    ),
  },
  'about': {
    ...GUIDE_META['about'],
    body: (
      <>
        <p>
          toolspace is a set of everyday developer tools: a diff checker, JSON tools, encoders and decoders, text and code
          tools, generators and more. They are free to use, with no account and no usage limits, and the code is open source.
        </p>

        <details open>
          <summary>Your input stays on your device</summary>
          <p>
            Every tool does its work in your browser. The text you paste, the files you open, and the tokens, passwords and
            colors you work with are processed in the tab and never sent to a server.
          </p>
          <p>
            So you don’t have to paste it again, most tools keep your last input in this browser’s storage, on your device
            only. The “Forget input” button on a tool removes it. The password generator and JWT decoder never keep anything.
          </p>
          <p>
            Files are read locally and never uploaded. Share links keep the input in the part of the address after #, which
            browsers don’t send to servers. Anyone you give a link to can read what’s in it, and it stays in your browser
            history, so don’t share links that contain secrets.
          </p>
          <p>
            The separate MCP endpoint at <code>/mcp</code>, which lets an AI agent run
            the same conversions the pages do, runs on the server. Text sent there is processed on Cloudflare for that one request; toolspace
            does not store it, log it or show it to anyone. Tools that need a key, a password or a file are listed there
            too, but they only hand back the page that does the work on your device.
          </p>
        </details>

        <details>
          <summary>Check the claim yourself</summary>
          <p>
            “Nothing is uploaded” is the kind of claim a page can make and not mean, so here are two ways to check it in a
            minute, without trusting this text.
          </p>
          <ol>
            <li>
              Open your browser’s developer tools (F12), go to the Network tab, then use any tool on this site. No request
              carries what you typed or the file you opened. What you will see is a page view count to Umami and, on
              pages where it is loaded, Clarity’s recording, both described under Analytics above.
            </li>
            <li>
              Turn off your connection, or set the browser offline in the same Network tab, and use the tool again. It
              still works, because the work happens in the tab.
            </li>
          </ol>
          <p>
            The code is open source too: <a href="https://github.com/Anshs-12/toolspace" target="_blank" rel="noopener noreferrer">github.com/Anshs-12/toolspace</a>{' '}
            is the same code this site is built from, including the analytics calls named above and the one server-side
            path, <code>/mcp</code>.
          </p>
        </details>

        <details id="analytics">
          <summary>Analytics and cookies</summary>
          <p>
            The <a href="/tic-tac-toe/">online tic tac toe game</a> does not run Clarity. Its page views are counted by Umami,
            as described below, and nothing about a match is. It needs a live connection to match players and keep moves in
            sync. Cloudflare supplies a country code from the request, if available. The
            other player sees only the corresponding flag. The game does not use accounts, cookies, chat or saved game history.
            Cloudflare, like any site host, receives normal network request metadata.
          </p>
          <p>
            To see which tools get used, the site sends usage counts to Umami, an analytics service that sets no cookies. A
            count is sent when a page opens and when a tool produces a new result. Each one contains the page’s address
            (without anything after # or ?), its title, the site you came from (its domain only), your screen size and
            language, and for a tool result, which tool it was. Like any web request, a count reaches Umami with your IP
            address and browser details, which Umami uses to tell browsers, devices and approximate locations apart. If your
            browser sends Do Not Track, nothing is counted.
          </p>
          <p>
            The site also uses Microsoft Clarity, which records clicks, scrolling and mouse movement as heatmaps and
            session replays, so we can see where pages are confusing. The tool areas are hidden in its recordings, so it
            sees the page’s layout and fixed text but not what you type or what a tool shows. When you use a tool, only
            the tool’s name is recorded. Clarity may set cookies (_clck and _clsk), and Microsoft receives your IP address
            and browser and device information. See the{' '}
            <a href="https://www.microsoft.com/privacy/privacystatement" target="_blank" rel="noopener noreferrer">
              Microsoft Privacy Statement
            </a>
            .
          </p>
          <p>
            What you type, paste, open or produce in a tool is excluded from analytics. Clarity doesn’t run on a page whose
            address has a # in it, such as a share link, and stops as soon as a page puts one there, because that part is
            where share links keep their contents. Sharing a link is up to you: anyone you give it to can read what’s in
            it.
          </p>
          <p>
            The MCP endpoint counts each tool call too: which tool, whether it worked, how long it took in broad buckets,
            and when. It does not record the text sent to it, the result, or anything about the caller such as an IP
            address, browser or device. Those counts are kept by Cloudflare for three months and are only ever read as
            totals.
          </p>
          <p>If your browser sends Do Not Track, neither Umami nor Clarity runs.</p>
          <p>
            The GitHub star count in the header is read from GitHub’s public API by your browser and kept for an hour on your
            device. Like any web request, it reaches GitHub with your IP address and browser details, and nothing you enter in a tool.
          </p>
        </details>

        <details>
          <summary>Works offline</summary>
          <p>
            After your first visit, the site keeps a copy of itself in your browser, so the developer tools work without a connection. The multiplayer game needs internet.
            The code beautifier’s larger language engines are saved the first time you use each one. You can also install
            toolspace as an app from your browser’s menu.
          </p>
        </details>

        <details>
          <summary>How can it be free?</summary>
          <p>
            Because the work happens on your device, there are no servers doing it and no per-use cost to recover. The site is
            a set of static files, so running it costs very little. Every core tool stays free; an optional Pro pass for batch and power features is planned, and nothing free today moves behind it. See the pricing page.
          </p>
        </details>

        <details>
          <summary>Open source</summary>
          <p>
            The code is MIT licensed. You can read it, run your own copy, or contribute a fix or a new tool{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              on GitHub
            </a>
            .
          </p>
        </details>

        <details>
          <summary>Get in touch</summary>
          <p>
            Questions, bugs or ideas for a new tool are welcome on the <a href="/contact/">contact page</a>.
          </p>
        </details>
      </>
    ),
  },
  privacy: {
    ...GUIDE_META.privacy,
    body: (
      <>
        <p>
          This page says what toolspace collects and what it doesn’t. The short version: the text, files and data you use in
          a tool stay on your device. The site counts page views and tool use, without what you typed.
        </p>

        <h2>What stays on your device</h2>
        <ul>
          <li>Everything you type, paste or open in a tool. The work happens in your browser tab and is never uploaded.</li>
          <li>
            Your last input on most tools, kept in this browser’s storage so you don’t have to paste it again. The “Forget
            input” button on a tool removes it. The password generator and JWT decoder never keep anything.
          </li>
          <li>Settings such as the theme and the sidebar’s layout, kept in this browser’s storage.</li>
          <li>
            Share links keep their contents in the part of the address after #, which browsers don’t send to servers.
            Anyone you give a link to can read what’s in it, so don’t share links that contain secrets.
          </li>
        </ul>

        <h2>What is counted</h2>
        <p>
          Umami, an analytics service that sets no cookies, receives a count when a page opens and when a tool produces a
          new result: the page’s address (without anything after # or ?), its title, the referring domain, your screen size
          and language, and for a tool result, which tool it was. Microsoft Clarity records clicks, scrolling and mouse
          movement with the tool areas hidden, and may set the cookies _clck and _clsk. Neither runs if your browser sends
          Do Not Track. The full detail is on the <a href="/about/#analytics">about page</a>.
        </p>

        <h2>The MCP endpoint</h2>
        <p>
          Text an AI agent sends to <code>/mcp</code> is processed on Cloudflare for that one request and is not stored or
          logged. Each call is counted as the tool’s name, whether it worked and a duration bucket, with no input, output or
          caller details. Those counts are kept for three months.
        </p>

        <h2>Other requests your browser makes</h2>
        <p>
          The GitHub star count in the header is read from GitHub’s public API by your browser. The online tic tac toe game
          connects to the site to match players; Cloudflare supplies a country code from the request so the other player
          sees a flag. Like any web request, these reach the service with your IP address and browser details.
        </p>

        <h2>Questions</h2>
        <p>
          Ask on the <a href="/contact/">contact page</a>. The code that does all of this is open source{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            on GitHub
          </a>
          , so you can check it.
        </p>
      </>
    ),
  },
  terms: {
    ...GUIDE_META.terms,
    body: (
      <>
        <p>
          toolspace is free to use, with no account and no usage limits on the core tools. An optional paid Pro pass is planned; if you buy it, the pricing and refund pages apply as well. Using the site means you accept these
          terms.
        </p>

        <h2>Using the tools</h2>
        <ul>
          <li>Use the tools for anything lawful. There is nothing to sign up for; the core tools cost nothing.</li>
          <li>
            What you put into a tool and what it produces are yours. toolspace does not receive them, so it claims nothing
            over them.
          </li>
          <li>
            Check results that matter. The tools are built with care and tested, but a converter, formatter or generator can
            still be wrong in a case nobody tried.
          </li>
          <li>Don’t try to disrupt the site or the MCP endpoint, for example by flooding it with requests.</li>
        </ul>

        <h2>Open source, as it is</h2>
        <p>
          The code is MIT licensed. As that license says, the software is provided “as is”, without warranty of any kind,
          and the authors are not liable for any claim or damages arising from its use. You can read the license and the
          code{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            on GitHub
          </a>
          .
        </p>

        <h2>Links to other sites</h2>
        <p>
          Some pages link to other sites, such as standards, GitHub or Buy Me a Coffee. Those sites have their own terms and
          privacy policies.
        </p>

        <h2>Changes</h2>
        <p>
          These terms can change as the site does; the date of the last change is on this page. Your privacy is covered on
          the <a href="/privacy/">privacy policy</a>, and questions go to the <a href="/contact/">contact page</a>.
        </p>
      </>
    ),
  },
  mcp: {
    ...GUIDE_META.mcp,
    body: (
      <>
        <p>
          toolspace is a free MCP server for developer tools. An AI client that speaks the Model Context Protocol can list
          34 tools and call them without opening the site: validate and format JSON, diff two texts, decode Base64, test a
          regex, explain a cron expression and more. The work happens on the server for that one request and nothing is
          stored. The same tools run in your browser on this site, with nothing uploaded, if you would rather do it by hand.
        </p>

        <h2>The endpoint</h2>
        <p>
          <code>https://toolspace.tech/mcp</code>, over Streamable HTTP. There is no key, no account and no session: POST one
          JSON-RPC 2.0 message with <code>Content-Type: application/json</code> and read the answer from the same response. GET
          is refused, there is no event stream to keep open, and every response is <code>Cache-Control: no-store</code>. One
          call takes at most 200,000 characters of input and returns at most 400,000.
        </p>

        <h2>Add it to Claude Code</h2>
        <p>One command, then run <code>/mcp</code> inside Claude Code to check it connected:</p>
        <Code>{'claude mcp add --transport http toolspace https://toolspace.tech/mcp'}</Code>

        <h2>Add it to Cursor</h2>
        <p>
          Put this in <code>~/.cursor/mcp.json</code> for every project, or <code>.cursor/mcp.json</code> in one project, then
          check the server is switched on under Customize, then MCPs:
        </p>
        <Code>{`{
  "mcpServers": {
    "toolspace": {
      "url": "https://toolspace.tech/mcp"
    }
  }
}`}</Code>

        <h2>Add it to VS Code</h2>
        <p>
          Run <strong>MCP: Add Server</strong> from the Command Palette, choose HTTP, and paste{' '}
          <code>https://toolspace.tech/mcp</code>. Or write it into <code>.vscode/mcp.json</code> in your workspace:
        </p>
        <Code>{`{
  "servers": {
    "toolspace": {
      "type": "http",
      "url": "https://toolspace.tech/mcp"
    }
  }
}`}</Code>

        <h2>Claude Desktop and other local-command clients</h2>
        <p>
          A client that only launches a local command reaches the same endpoint through a small bridge. In Claude
          Desktop's config file, that is:
        </p>
        <Code>{`{
  "mcpServers": {
    "toolspace": {
      "command": "npx",
      "args": ["mcp-remote", "https://toolspace.tech/mcp"]
    }
  }
}`}</Code>
        <p>
          Any other client that accepts a remote MCP URL, including MCP Inspector and connector screens that take a server
          URL, needs three things and nothing else: the URL above, transport Streamable HTTP, authentication none.
        </p>

        <h2>The 34 tools</h2>
        <p>
          Every tool below is callable today. The machine-readable list, with each tool's arguments, is in{' '}
          <a href="/mcp.txt">mcp.txt</a>; your client also gets it from <code>tools/list</code>.
        </p>
        <ul>
          {MCP_TOOL_LIST.map(([name, what]) => (
            <li key={name}>
              <code>{name}</code>: {what}
            </li>
          ))}
        </ul>

        <h2>Listed on Glama</h2>
        <p>
          This server is listed in the{' '}
          <a href="https://glama.ai/mcp/connectors/tech.toolspace/toolspace" target="_blank" rel="noopener noreferrer">
            Glama MCP directory
          </a>{' '}
          and the official MCP registry as <code>tech.toolspace/toolspace</code>.
        </p>
        <h2>One example call</h2>
        <p>Counting the words in a sentence, straight from a shell:</p>
        <Code>{`curl -s https://toolspace.tech/mcp \\
  -H 'content-type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"word_count","arguments":{"text":"hello world"}}}'`}</Code>
        <p>The answer carries the tool's own output:</p>
        <Code>{`Words: 2
Characters: 11 (10 without spaces)
Letters: 10
Sentences: 1
Paragraphs: 1
Lines: 1
Average word length: 5
Reading time: 1 sec
Speaking time: 1 sec
Longest word: hello
Most frequent: hello (1), world (1)`}</Code>

        <h2>Tools that need a secret</h2>
        <p>
          Some pages need something an endpoint should never receive: a password, an API key or a file. Those are registered
          as handoff tools (<code>password_generate</code> and <code>jwt_verify</code>). They take no arguments, they process
          nothing, and calling one returns a line pointing at the page that does the work on the visitor's device. Nothing
          sent with such a call is read, used or stored.
        </p>

        <h2>Questions</h2>
        <h3>Is the MCP server free?</h3>
        <p>
          Yes. There is no key, account, paid plan or sign-up. The code is MIT licensed and public{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            on GitHub
          </a>
          , so you can also read it or run your own copy.
        </p>
        <h3>What is recorded when my client calls a tool?</h3>
        <p>
          Each call is counted as the tool name, whether it worked and how long it took. The input, the output and anything
          about the caller, such as an IP address, are not recorded. The endpoint is the one place where text leaves the
          visitor's browser: it is processed for that request only. The <a href="/privacy/">privacy policy</a> says the same
          in full.
        </p>
        <h3>Why did a call come back as an error?</h3>
        <p>
          Usually the input broke the tool's own rules, such as invalid JSON, or it was over the size limits above. The
          error message says which, with a line and column where the tool knows them, so your client can fix the input and
          retry.
        </p>
        <h3>Can an agent read the site without MCP?</h3>
        <p>
          Yes. <a href="/llms.txt">llms.txt</a> maps the whole site, every page is available as markdown by adding{' '}
          <code>.md</code> to its URL, and <a href="/mcp.txt">mcp.txt</a> describes this endpoint and every tool's arguments
          in one file.
        </p>
      </>
    ),
  },
  pricing: {
    ...GUIDE_META.pricing,
    body: (
      <>
        <h2>Free, for every tool</h2>
        <p>
          Every tool on toolspace is free to use: no account, no ads, no daily counter, and nothing uploaded. That is not a
          trial. The core tools stay free, and nothing that is free today will move behind a paywall later.
        </p>
        <h2>Pro pass, coming</h2>
        <p>
          An optional Pro pass is being built for capacity and convenience: batch processing across the PDF, image, audio
          and video tools, saved presets and chained pipelines, and higher limits with an API key on the MCP endpoint. It
          will work with a licence key sent by email, still with no account.
        </p>
        <p>Planned launch pricing, shown now so there are no surprises. There is no checkout yet and nothing to buy today:</p>
        <ul>
          <li>7-day pass: $2.99 one-time, no renewal (India: ₹149)</li>
          <li>Pro monthly: $4.99 a month (India: ₹299 a month)</li>
          <li>Pro annual: $39 a year (India: ₹1,499 a year)</li>
          <li>MCP Pro: $9 a month for higher MCP limits and an API key (India: ₹599 a month)</li>
        </ul>
        <p>
          Prices may vary by country, and the final price, including taxes where they apply, will be shown at checkout
          before anyone is charged. Refunds and cancellation are covered by the <a href="/refund/">refund policy</a>.
        </p>
        <h2>Support the site today</h2>
        <p>
          If a tool saved you time, you can{' '}
          <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
            buy the maker a coffee
          </a>
          . That is optional, it unlocks nothing, and the tools work the same either way.
        </p>
        <h2>Questions</h2>
        {GUIDE_META.pricing.faq?.map(({ q, a }) => (
          <div key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </>
    ),
  },
  refund: {
    ...GUIDE_META.refund,
    body: (
      <>
        <p>
          Nothing on toolspace can be bought yet, so there is nothing to refund today. This policy is published ahead of
          the planned Pro pass (see <a href="/pricing/">pricing</a>) so the terms are clear before anyone pays.
        </p>
        <h2>Refunds</h2>
        <ul>
          <li>
            If Pro does not work for you, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> within 14 days of
            purchase for a full refund, no questions asked.
          </li>
          <li>Refunds go back to the original payment method through the payment provider, and can take several business days to appear depending on your bank.</li>
          <li>A refunded licence key stops working once the refund is processed.</li>
        </ul>
        <h2>Cancellation</h2>
        <ul>
          <li>The 7-day pass is one-time and never renews, so there is nothing to cancel.</li>
          <li>Monthly and annual plans can be cancelled at any time; access continues until the end of the paid period and no further charge is made.</li>
          <li>Cancelling does not by itself refund the current period; ask within 14 days of purchase for that, as above.</li>
        </ul>
        <h2>Support purchases</h2>
        <p>
          Optional support through Buy Me a Coffee is a gift, not a purchase of features, and is handled under that
          service's own terms.
        </p>
        <h2>Questions</h2>
        <p>
          Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the <a href="/contact/">contact page</a>.
        </p>
      </>
    ),
  },
  contact: {
    ...GUIDE_META.contact,
    body: (
      <>
        <ContactCard />
        <h2>Report a bug or suggest a tool</h2>
        <p>
          For bugs and tool ideas, a GitHub issue is best: others can see it, add details and follow along. Please include what
          you did, what you expected and what happened instead.
        </p>
        <p>
          <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
            Open an issue on GitHub
          </a>
        </p>
        <h2>No forms</h2>
        <p>
          There is no contact form: email goes from your own mail app. What you paste into the tools always stays in your
          browser; see <a href="/about/">about toolspace</a>.
        </p>
      </>
    ),
  },
};
