/**
 * Where the site lives and which pages it has. Each page's <head> (title,
 * description, canonical and social tags), the build inputs, sitemap.xml and the
 * cross-links between tools are all generated from PAGES. Change SITE_URL if the
 * site moves to another domain.
 */
export const SITE_URL = 'https://toolspace.tech';

/** The site's previous address; the worker (src/worker.ts) redirects it here. */
export const OLD_HOST = 'diffdrop.anshx12.workers.dev';

export const REPO_URL = 'https://github.com/Anshs-12/toolspace';
/** The author's GitHub profile, for the "Made by" links. */
export const AUTHOR_URL = 'https://github.com/Anshs-12';
/** Where visitors can support the site; a plain link, nothing is loaded from it. */
export const COFFEE_URL = 'https://buymeacoffee.com/anshx12';

/** The site's name as it writes it (lowercase), used in titles, JSON-LD, llms.txt and ai.txt. */
/**
 * What toolspace is, in one sentence, in the same words everywhere it is stated: the
 * footer of every page, the about page, llms.txt, ai.txt and the JSON-LD. One sentence
 * that a person or an engine can quote back, so the name has one meaning to attach to.
 */
export const SITE_IDENTITY =
  'toolspace is a free, open source collection of developer tools that run entirely in your browser at toolspace.tech: a diff checker, JSON, PDF, image, audio and video tools, with no account and nothing uploaded.';

export const SITE_NAME = 'toolspace';

/** Contact address, shown on the contact page and in llms.txt and ai.txt. */
export const CONTACT_EMAIL = 'anshxcookies@gmail.com';

export type PageId =
  | 'home'
  | 'pdf-tools'
  | 'image-tools'
  | 'tic-tac-toe'
  | 'diff-checker'
  | 'json-diff'
  | 'json-formatter'
  | 'json-validator'
  | 'i18n-json-checker'
  | 'json-to-csv'
  | 'csv-to-json'
  | 'json-to-yaml'
  | 'json-viewer'
  | 'base64'
  | 'unix-timestamp'
  | 'jwt-decoder'
  | 'regex-tester'
  | 'url-encoder'
  | 'guide-compare-json'
  | 'guide-json-to-csv'
  | 'guide-compare-files'
  | 'guide-json-errors'
  | 'guide-pdf-tools'
  | 'guide-safe-paste'
  | 'guide-redact-pdf'
  | 'guide-json-errors-list'
  | 'guide-upload-limits'
  | 'guide-diffchecker'
  | 'guide-it-tools'
  | 'guide-vs-diffchecker'
  | 'guide-ilovepdf'
  | 'changelog'
  | 'web-tools'
  | 'json-tools'
  | 'text-tools'
  | 'encode-tools'
  | 'formatters-tools'
  | 'design-tools'
  | 'audio-tools'
  | 'video-tools'
  | 'code-tools'
  | 'generate-tools'
  | 'case-converter'
  | 'title-case'
  | 'word-counter'
  | 'password-generator'
  | 'lorem-ipsum'
  | 'qr-code'
  | 'color-converter'
  | 'css-gradient'
  | 'code-beautifier'
  | 'markdown-preview'
  | 'latex-editor'
  | 'uuid-generator'
  | 'hash-generator'
  | 'cron-generator'
  | 'slug-generator'
  | 'number-base-converter'
  | 'html-entities'
  | 'color-palette'
  | 'contrast-checker'
  | 'aspect-ratio'
  | 'image-compressor'
  | 'image-to-size'
  | 'image-resizer'
  | 'favicon-generator'
  | 'svg-optimizer'
  | 'json-to-typescript'
  | 'yaml-validator'
  | 'line-cleaner'
  | 'list-to-sql'
  | 'mock-json'
  | 'meta-tag-generator'
  | 'robots-txt'
  | 'llms-txt'
  | 'sitemap-xml'
  | 'serp-preview'
  | 'json-ld'
  | 'utm-builder'
  | 'startup-metrics'
  | 'exif-remover'
  | 'ab-test'
  | 'spf-dmarc'
  | 'csp-builder'
  | 'http-status'
  | 'subnet-calculator'
  | 'chmod-calculator'
  | 'java-beautifier'
  | 'javascript-beautifier'
  | 'css-beautifier'
  | 'html-beautifier'
  | 'python-formatter'
  | 'sql-formatter'
  | 'xml-formatter'
  | 'px-to-rem'
  | 'email-extractor'
  | 'user-agent-parser'
  | 'jsonpath-tester'
  | 'image-to-pdf'
  | 'pdf-page-counter'
  | 'merge-pdf'
  | 'split-pdf'
  | 'organize-pdf'
  | 'rotate-pdf'
  | 'delete-pdf-pages'
  | 'pdf-to-image'
  | 'add-page-numbers'
  | 'watermark-pdf'
  | 'crop-pdf'
  | 'redact-pdf'
  | 'resize-pdf'
  | 'pdf-metadata'
  | 'trim-audio'
  | 'audio-waveform'
  | 'fade-audio'
  | 'video-to-sticker'
  | 'video-to-frames'
  | 'trim-video'
  | 'compress-video'
  | 'video-to-gif'
  | 'normalise-audio'
  | 'audio-speed'
  | 'audio-to-wav'
  | 'pdf-to-text'
  | 'compress-pdf'
  | 'grayscale-pdf'
  | 'sign-pdf'
  | 'header-footer-pdf'
  | 'flatten-pdf'
  | 'n-up-pdf'
  | 'extract-images-pdf'
  | 'fill-pdf-form'
  | 'extract-pages'
  | 'image-watermark'
  | 'annotate-pdf'
  | 'ocr-pdf'
  | 'compare-pdf'
  | 'remove-blank-pages'
  | 'autocrop-pdf'
  | 'pdf-to-markdown'
  | 'add-form-field'
  | 'split-pdf-bookmarks'
  | 'resize-pdf-to-size'
  | 'rotate-pages'
  | 'compress-pdf-to-100kb'
  | 'compress-pdf-to-200kb'
  | 'compress-image-to-20kb'
  | 'compress-image-to-50kb'
  | 'exam-photo-resizer'
  | 'signature-resizer'
  | 'toml-converter'
  | 'bcrypt-generator'
  | 'gst-invoice-generator'
  | 'video-to-audio'
  | 'mask-aadhaar'
  | 'passport-photo'
  | 'id-card-front-back'
  | 'guide-sejda'
  | 'guide-pdf24'
  | 'pricing'
  | 'refund'
  | 'about'
  | 'mcp'
  | 'privacy'
  | 'terms'
  | 'contact';

export interface Page {
  id: PageId;
  /** Date this page's own content last changed (YYYY-MM-DD), recorded from git history and updated when a real change to the page ships; emitted as sitemap <lastmod>. Omit when unknown. */
  lastmod?: string;
  /** URL path, ending in "/" (served from <dir>/index.html). */
  path: string;
  /** <title>, also used for social cards. */
  title: string;
  /** Meta and social description. */
  description: string;
  /** Short name for links between tools. */
  name: string;
  /** One-line summary for the tool links. */
  blurb: string;
  /** sitemap.xml priority. */
  priority: number;
  /** Other words people search for (command palette). */
  keywords?: string[];
  /** For <meta name="ai-summary">: what the page is, for a model that has fetched it. Defaults to the description. */
  aiSummary?: string;
}

export const PAGES: Page[] = [
  {
    id: 'home',
    path: '/',
    title: 'Free online dev tools that run in your browser | toolspace',
    description:
      'Free, open source developer tools that run in your browser: diff checker, JSON formatter, Base64, regex, JWT decoder, image compressor and more. No signup.',
    name: 'All tools',
    blurb: 'Every toolspace tool on one page.',
    priority: 1.0,
    lastmod: '2026-12-28',
    aiSummary:
      'The home page of toolspace (toolspace.tech), a free and open source collection of developer tools (diff, JSON, encoding, text, code, image and web utilities) that run entirely in the browser, with no sign-up and no uploads.',
  },
  {
    id: 'tic-tac-toe',
    path: '/tic-tac-toe/',
    title: 'Tic tac toe online with strangers | toolspace',
    description: 'Play tic tac toe against a random stranger. See only their country flag, play again if you both agree, or go next. No names, chat or sign-up.',
    name: 'Tic tac toe',
    blurb: 'Play a round against a random stranger, no chat or account.',
    lastmod: '2026-12-25',
    priority: 0.7,
  },
  {
    id: 'diff-checker',
    path: '/diff-checker/',
    title: 'Diff checker online: compare text, code and files',
    description:
      'Paste two versions and see every change line by line and word by word. Side-by-side or unified, ignore whitespace, no account, nothing uploaded.',
    name: 'Diff checker',
    blurb: 'Compare two texts or files, line by line and word by word.',
    priority: 0.9,
    lastmod: '2026-12-30',
  },
  {
    id: 'json-diff',
    path: '/json-diff/',
    title: 'JSON diff - compare two JSON files online, free | toolspace',
    description:
      'Compare two JSON files online and see every changed key and value. Format and sort keys in one click. Free, no account; your data stays in your browser.',
    name: 'JSON diff',
    blurb: 'Compare two JSON files, ignoring key order and formatting.',
    priority: 0.8,
    lastmod: '2026-12-29',
  },
  {
    id: 'json-formatter',
    path: '/json-formatter/',
    title: 'JSON formatter - beautify and minify, no sign-up | toolspace',
    description:
      'Format, beautify or minify JSON online. Pick the indentation, sort keys, and see errors by line and column. Free, and your JSON never leaves your browser.',
    name: 'JSON formatter',
    blurb: 'Beautify or minify JSON, with sorted keys if you like.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'json-validator',
    path: '/json-validator/',
    title: 'JSON syntax checker: the exact line and column of the error',
    description:
      'Paste JSON and get the line and column where it breaks, a plain explanation of what went wrong, and duplicate keys flagged. Free, nothing uploaded.',
    name: 'JSON validator',
    blurb: 'Check JSON syntax and see exactly where it breaks.',
    priority: 0.8,
    lastmod: '2026-12-25',
  },
  {
    id: 'i18n-json-checker',
    path: '/i18n-json-checker/',
    title: 'i18n JSON checker - sync locale files | toolspace',
    description:
      'Compare JSON locale files across languages: missing keys, untranslated strings, placeholder mismatches. Fix and download synced files in your browser.',
    name: 'i18n JSON checker',
    blurb: 'Find missing keys across locale files and sync them.',
    priority: 0.8,
    lastmod: '2026-12-25',
  },
  {
    id: 'json-to-csv',
    path: '/json-to-csv/',
    title: 'JSON to CSV converter, and CSV back to JSON',
    description:
      'Turn a JSON array into a CSV with a header row, nested objects spread into columns, ready for Excel. It also reads a CSV back into JSON.',
    name: 'JSON to CSV',
    blurb: 'Turn a JSON array into a spreadsheet-ready CSV file.',
    priority: 0.8,
    lastmod: '2026-12-25',
  },
  {
    id: 'csv-to-json',
    path: '/csv-to-json/',
    title: 'CSV to JSON converter - free, online | toolspace',
    description:
      'Convert CSV or TSV to JSON online. The header row becomes the keys, the delimiter is detected, and numbers can stay numbers. Free, in your browser.',
    name: 'CSV to JSON',
    blurb: 'Turn a spreadsheet export into JSON for your app or API.',
    priority: 0.8,
    lastmod: '2026-11-26',
  },
  {
    id: 'json-to-yaml',
    path: '/json-to-yaml/',
    title: 'JSON to YAML converter - free, online | toolspace',
    description:
      'Convert JSON to clean, valid YAML, or YAML back to JSON. Strings are quoted only when YAML needs it, and errors show line and column. Runs in your browser.',
    name: 'JSON to YAML',
    blurb: 'Convert JSON into clean, valid YAML.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'json-viewer',
    path: '/json-viewer/',
    title: 'JSON viewer - explore JSON as a tree, free | toolspace',
    description:
      'View JSON as a collapsible tree, a table or formatted text. Search keys and values, and copy the path to any value. Free; your JSON stays in your browser.',
    name: 'JSON viewer',
    blurb: 'Explore JSON as a collapsible tree and copy paths.',
    priority: 0.8,
    lastmod: '2026-12-29',
  },
  {
    id: 'base64',
    path: '/base64-encode-decode/',
    title: 'Base64 encode and decode online, no sign-up | toolspace',
    description:
      'Encode text or files to Base64 and decode Base64 back to text, images or files. UTF-8 safe, URL-safe option, clear errors. Free, and nothing is uploaded.',
    name: 'Base64 encoder',
    blurb: 'Encode and decode Base64 text and files.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'unix-timestamp',
    path: '/unix-timestamp-converter/',
    title: 'Unix timestamp converter - epoch to date, free | toolspace',
    description:
      'Convert Unix timestamps to dates and back. Seconds, milliseconds, microseconds or nanoseconds detected for you, any time zone, ISO 8601. Free.',
    name: 'Timestamp converter',
    blurb: 'Convert Unix epoch time to dates and back.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'jwt-decoder',
    path: '/jwt-decoder/',
    title: 'JWT decoder - decode and verify, no sign-up | toolspace',
    description:
      'Decode a JWT to read its header, payload and expiry, then verify the signature with a secret or public key. Free, and your token never leaves your browser.',
    name: 'JWT decoder',
    blurb: 'Decode JWTs, check expiry and verify signatures.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'regex-tester',
    path: '/regex-tester/',
    title: 'Regex tester - test JavaScript regex, free | toolspace',
    description:
      'Test regular expressions live: every match highlighted, capture groups and named groups listed, replace preview, all JavaScript flags. Free, in browser.',
    name: 'Regex tester',
    blurb: 'Test regular expressions with live matches and groups.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'url-encoder',
    path: '/url-encoder-decoder/',
    title: 'URL encoder and decoder - percent-encoding, free | toolspace',
    description:
      'Encode and decode URLs and query strings: component, full URL or form style, with bad escapes pinpointed and any URL split into parts. Free, in browser.',
    name: 'URL encoder',
    blurb: 'Percent-encode and decode URLs and query strings.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'guide-compare-json',
    path: '/guides/compare-json-files/',
    title: 'Compare two JSON files ignoring key order, free | toolspace',
    description:
      'Compare two JSON files ignoring key order and formatting: sort keys at every depth, keep array order, and see only the values that really changed.',
    name: 'Comparing JSON files',
    blurb: 'Why plain diffs mislead, and how to ignore key order.',
    priority: 0.7,
    lastmod: '2026-12-28',
  },
  {
    id: 'guide-json-to-csv',
    path: '/guides/json-to-csv-excel/',
    title: 'JSON to CSV for Excel: nested objects and encoding',
    description:
      'Nested objects, arrays, commas inside values, UTF-8 and the BOM: what makes a JSON export open wrong in Excel, and how to handle each one.',
    name: 'JSON to CSV for Excel',
    blurb: 'Nested objects, arrays, encoding and Excel quirks.',
    priority: 0.6,
    lastmod: '2026-10-17',
  },
  {
    id: 'guide-compare-files',
    path: '/guides/compare-two-files-online/',
    title: 'How to compare two files or code online',
    description:
      'Compare two files or pieces of code side by side: ignore whitespace and case, read a unified diff and save a .patch. Free tool, runs in your browser.',
    name: 'Comparing two files',
    blurb: 'Side by side, whitespace and case, reading a unified diff.',
    priority: 0.6,
    lastmod: '2026-11-24',
  },
  {
    id: 'guide-json-errors',
    path: '/guides/fix-invalid-json/',
    title: 'How to fix invalid JSON: common errors and fixes',
    description:
      'Trailing commas, single quotes, unquoted keys, comments: the JSON errors everyone hits, why each one happens and how to fix it, with examples.',
    name: 'Fixing invalid JSON',
    blurb: 'Why one stray comma breaks the whole file, and the fix for each error.',
    priority: 0.6,
    lastmod: '2026-11-27',
  },
  {
    id: 'guide-pdf-tools',
    path: '/pdf-tools-guide/',
    title: 'Free PDF tools, all in your browser | toolspace',
    description:
      'Every PDF tool on this site in one list: combine, split, rotate, crop, compress, fill, OCR and convert, grouped by the job you have.',
    name: 'PDF tools, all of them',
    blurb: 'The whole PDF list, grouped by the job you have.',
    priority: 0.8,
    lastmod: '2026-12-13',
  },
  {
    id: 'guide-safe-paste',
    path: '/guides/safe-to-paste-online/',
    title: 'Is it safe to paste JSON into an online formatter?',
    description:
      'Two big JSON formatters exposed 80,000 saved pastes. How to tell in a minute if a tool keeps your data, and what to do if you pasted a secret.',
    name: 'Pasting data online safely',
    blurb: 'How to tell whether an online tool sends your data away.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'guide-redact-pdf',
    path: '/guides/redact-pdf-properly/',
    title: 'How to redact a PDF so the text cannot be recovered',
    description:
      'A black box hides words without removing them. What real PDF redaction does, how to check a file yourself, and where else a name can hide.',
    name: 'Redacting a PDF properly',
    blurb: 'Why a black box is not enough, and how to check.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'guide-json-errors-list',
    path: '/guides/json-parse-errors/',
    title: 'JSON.parse error messages and what they mean',
    description:
      'Unexpected token <, Unexpected end of JSON input and the rest: the exact Chrome, Node and Safari messages, what causes each one, and the fix.',
    name: 'JSON error messages',
    blurb: 'What each JSON.parse error means.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'guide-upload-limits',
    path: '/guides/file-under-size-limit/',
    title: 'Get a PDF or photo under 100 KB, 200 KB or 500 KB',
    description:
      'How to fit a PDF, photo or signature under the size limit of an online form and keep it readable, without uploading it to another website first.',
    name: 'Files under a size limit',
    blurb: 'Fit a form upload limit, still readable.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'guide-diffchecker',
    path: '/guides/diffchecker-alternative/',
    title: 'Diffchecker alternative with no upload, free | toolspace',
    description:
      'A Diffchecker alternative that never uploads your text: what the free plan limits each month, what runs in your browser here, and where Diffchecker wins.',
    name: 'Diffchecker alternative',
    blurb: 'The limits, the differences, who wins when.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'guide-vs-diffchecker',
    path: '/guides/toolspace-vs-diffchecker/',
    title: 'toolspace vs Diffchecker: which one, for what | toolspace',
    description:
      'A short, fair comparison: where the comparison runs, what the free plans limit, which file types each one handles, and the jobs where Diffchecker wins.',
    name: 'toolspace vs Diffchecker',
    blurb: 'Which of the two to open, and why.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'guide-it-tools',
    path: '/guides/it-tools-alternative/',
    title: 'An IT-Tools alternative with PDF, audio and video tools',
    description:
      'IT-Tools is a strong developer toolbox, but it does not touch files. What each covers, where IT-Tools wins, and the PDF, audio and video tools it lacks.',
    name: 'IT-Tools alternative',
    blurb: 'A fair comparison, including where IT-Tools wins.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'guide-ilovepdf',
    path: '/guides/ilovepdf-alternative/',
    title: 'iLovePDF alternative with no upload, free | toolspace',
    description:
      'An iLovePDF and Smallpdf alternative that never uploads your PDF: free-plan limits compared, 35 PDF tools in the browser, and where they still win.',
    name: 'iLovePDF alternative',
    blurb: 'No upload, no daily counter, and where they win.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'guide-sejda',
    path: '/guides/sejda-alternative/',
    title: 'Sejda alternative with no upload, free | toolspace',
    description:
      'A Sejda alternative that never uploads your PDF: free-plan limits compared, PDF tools in the browser, and the jobs where Sejda still wins.',
    name: 'Sejda alternative',
    blurb: 'No upload, no hourly limit, and where Sejda wins.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'guide-pdf24',
    path: '/guides/pdf24-alternative/',
    title: 'PDF24 alternative that runs in your browser | toolspace',
    description:
      'A PDF24 alternative with no upload and no ads: what PDF24 does free, where its tools upload your file, and where its desktop app still wins.',
    name: 'PDF24 alternative',
    blurb: 'No upload, no ads, and where PDF24 wins.',
    priority: 0.7,
    lastmod: '2026-12-29',
  },
  {
    id: 'case-converter',
    path: '/case-converter/',
    title: 'Case converter - upper, lower, camelCase, more | toolspace',
    description:
      'Convert text to UPPER, lower, Sentence or Title Case, or to camelCase, snake_case, kebab-case and CONSTANT_CASE for code. Free, instant, in your browser.',
    name: 'Case converter',
    blurb: 'Change text to upper, lower, title, camel or snake case.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'title-case',
    path: '/title-case-converter/',
    title: 'Title case converter - AP, Chicago, APA, MLA | toolspace',
    description:
      'Capitalize headlines and titles correctly in AP, Chicago, APA, MLA or New York Times style. Keeps acronyms and brand names intact. Free, in your browser.',
    name: 'Title case',
    blurb: 'Capitalize titles in AP, Chicago, APA or MLA style.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'word-counter',
    path: '/word-counter/',
    title: 'Word counter - words and characters, no sign-up | toolspace',
    description:
      'Count words, characters with and without spaces, sentences and paragraphs as you type, plus reading time and top keywords. Free, private, and no sign-up.',
    name: 'Word counter',
    blurb: 'Count words, characters, sentences and reading time.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'password-generator',
    path: '/password-generator/',
    title: 'Password generator - strong, random, no sign-up | toolspace',
    description:
      'Generate strong random passwords with your browser\'s secure random generator. Pick the length and characters, see the strength. Nothing is stored.',
    name: 'Password generator',
    blurb: 'Generate strong random passwords, made in your browser.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'lorem-ipsum',
    path: '/lorem-ipsum-generator/',
    title: 'Lorem ipsum generator - placeholder text | toolspace',
    description:
      'Generate lorem ipsum placeholder text by paragraphs, sentences or words, as plain text or HTML, starting with the classic Lorem ipsum dolor sit amet.',
    name: 'Lorem ipsum',
    blurb: 'Generate placeholder text by paragraph, sentence or word.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'qr-code',
    path: '/qr-code-generator/',
    title: 'QR code generator - free, no scan tracking | toolspace',
    description:
      'Make QR codes for links, text, Wi-Fi, email or phone numbers. Pick colors and error correction, download PNG or SVG. Free, no expiry, made in your browser.',
    name: 'QR code generator',
    blurb: 'Make QR codes for links, Wi-Fi and text; PNG or SVG.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'color-converter',
    path: '/color-converter/',
    title: 'Color converter - HEX, RGB, HSL, OKLCH, palettes | toolspace',
    description:
      'Convert colors between HEX, RGB, HSL, HSV, OKLCH and CMYK, check WCAG contrast, and get tints, shades and harmonies. Pick any color. Free, in browser.',
    name: 'Color converter',
    blurb: 'Convert HEX, RGB, HSL; contrast, tints and palettes.',
    priority: 0.8,
    lastmod: '2026-11-04',
  },
  {
    id: 'css-gradient',
    path: '/css-gradient-generator/',
    title: 'CSS gradient generator - linear, radial, conic | toolspace',
    description:
      'Design CSS gradients visually: linear, radial or conic, any number of color stops, angle and positions. Copy the CSS in one click. Free, in your browser.',
    name: 'CSS gradient',
    blurb: 'Build linear, radial and conic CSS gradients.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'code-beautifier',
    path: '/code-beautifier/',
    title: 'Code beautifier online - Python, Java, C++, Go, JS',
    description:
      'Format Python, Java, C, C++, C#, Go, PHP, JavaScript, TypeScript, SQL, HTML, CSS, JSON and YAML with each language\'s own formatter. Free, in browser.',
    name: 'Code beautifier',
    blurb: 'Format Python, Java, C++, C#, Go, JS, PHP and more.',
    priority: 0.8,
    lastmod: '2026-12-30',
  },
  {
    id: 'markdown-preview',
    path: '/markdown-preview/',
    title: 'Markdown preview online - live editor, GitHub style',
    description:
      'Write Markdown and see it rendered live: tables, task lists, code blocks and links, GitHub-flavored. Export HTML. Free, private, works in your browser.',
    name: 'Markdown preview',
    blurb: 'Write Markdown and see it rendered live.',
    priority: 0.7,
    lastmod: '2026-12-30',
  },
  {
    id: 'latex-editor',
    path: '/latex-editor/',
    title: 'LaTeX editor: compile LaTeX to PDF in your browser',
    description:
      'Write LaTeX and compile it to a PDF in your browser with a real TeX Live engine. Split-pane preview, one-click download, no upload and no account.',
    name: 'LaTeX editor',
    blurb: 'Write LaTeX and compile it to a PDF, in the browser.',
    priority: 0.8,
    lastmod: '2026-12-18',
    aiSummary:
      'An online LaTeX editor: type or paste LaTeX, compile it to a PDF with a TeX Live engine running as WebAssembly in the browser, preview the pages side by side and download the PDF. Nothing is uploaded.',
  },
  {
    id: 'uuid-generator',
    path: '/uuid-generator/',
    title: 'UUID generator - bulk v4 and v7 GUIDs, free | toolspace',
    description:
      'Generate random UUIDs (GUIDs) in bulk: version 4 or time-ordered version 7, upper or lower case, with or without dashes. Copy them all at once.',
    name: 'UUID generator',
    blurb: 'Generate UUIDs and GUIDs in bulk, v4 or v7.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'hash-generator',
    path: '/hash-generator/',
    title: 'Hash generator - MD5, SHA-1, SHA-256, SHA-512 | toolspace',
    description:
      'Hash text or a file with MD5, SHA-1, SHA-256, SHA-384 or SHA-512, in hex or Base64. Computed in your browser; nothing is uploaded.',
    name: 'Hash generator',
    blurb: 'MD5 and SHA hashes of text or files.',
    priority: 0.7,
    lastmod: '2026-11-21',
  },
  {
    id: 'cron-generator',
    path: '/cron-generator/',
    title: 'Cron expression generator and explainer, free | toolspace',
    description:
      'Build a cron expression, or paste one to read it in plain English with its next run times. Ranges, steps and lists supported. Free, runs in your browser.',
    name: 'Cron generator',
    blurb: 'Build or explain cron schedules, see next runs.',
    priority: 0.7,
    lastmod: '2026-11-21',
  },
  {
    id: 'slug-generator',
    path: '/slug-generator/',
    title: 'Slug generator - turn titles into URL slugs | toolspace',
    description:
      'Turn a title or any text into a clean URL slug: lowercase, accents removed, words joined by dashes. One per line for many at once. Free, in your browser.',
    name: 'Slug generator',
    blurb: 'Turn titles into clean URL slugs.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'number-base-converter',
    path: '/number-base-converter/',
    title: 'Number base converter - binary, hex, decimal | toolspace',
    description:
      'Convert numbers between binary, octal, decimal and hexadecimal, or any base from 2 to 36. Very large integers stay exact. Free, in your browser.',
    name: 'Number base converter',
    blurb: 'Binary, octal, decimal and hex, both ways.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'html-entities',
    path: '/html-entity-encoder/',
    title: 'HTML entity encoder and decoder, free | toolspace',
    description:
      'Escape text for HTML (angle brackets, ampersands and quotes) or decode named and numeric entities back to text. Free, no sign-up, runs in your browser.',
    name: 'HTML entity encoder',
    blurb: 'Escape and unescape HTML entities.',
    priority: 0.7,
    lastmod: '2026-11-21',
  },
  {
    id: 'color-palette',
    path: '/color-palette-generator/',
    title: 'Color palette generator - harmonious schemes | toolspace',
    description:
      'Generate color palettes from one base color: complementary, analogous, triadic, shades and tints. Copy as hex, CSS variables or Tailwind. In your browser.',
    name: 'Color palette generator',
    blurb: 'Build palettes from one color, copy as CSS.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'contrast-checker',
    path: '/color-contrast-checker/',
    title: 'Color contrast checker - WCAG AA and AAA, free | toolspace',
    description:
      'Check the contrast ratio of a text and background color against WCAG AA and AAA, for normal and large text, with a live preview. Free, in your browser.',
    name: 'Contrast checker',
    blurb: 'Text and background contrast against WCAG.',
    priority: 0.7,
    lastmod: '2026-11-21',
  },
  {
    id: 'aspect-ratio',
    path: '/aspect-ratio-calculator/',
    title: 'Aspect ratio calculator - 16:9, 4:3 and more | toolspace',
    description:
      'Find the aspect ratio of any width and height, or the missing side for a ratio like 16:9 or 4:3. Common sizes included. Free, runs in your browser.',
    name: 'Aspect ratio calculator',
    blurb: 'Ratios and missing sides, like 16:9.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'image-compressor',
    path: '/image-compressor/',
    title: 'Image compressor - shrink JPG, PNG and WebP | toolspace',
    description:
      'Compress JPG, PNG and WebP images in your browser. Pick the quality and format, and compare sizes before you download. No uploads, no sign-up.',
    name: 'Image compressor',
    blurb: 'Shrink images without uploading them.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'exif-remover',
    path: '/exif-remover/',
    title: 'EXIF remover - strip photo metadata and GPS | toolspace',
    description:
      'See what a JPG or PNG carries, then remove EXIF, GPS, XMP and comments without re-encoding the picture. Keeps the rotation tag if you want. No uploads.',
    name: 'EXIF remover',
    blurb: 'Remove photo metadata and GPS without uploading.',
    priority: 0.7,
    lastmod: '2026-12-04',
  },
  {
    id: 'image-to-size',
    path: '/compress-image-to-size/',
    title: 'Compress an image to any size you type | toolspace',
    description:
      'Type the limit a form asks for - 30 KB, 75 KB, 250 KB - and get the best-looking JPG or WebP that fits it. Runs in your browser; no upload, no sign-up.',
    name: 'Image to a size limit',
    blurb: 'Get a photo under 50 KB or any limit.',
    priority: 0.9,
    lastmod: '2026-12-30',
  },
  {
    id: 'image-resizer',
    path: '/image-resizer/',
    title: 'Image resizer - change image size online, free | toolspace',
    description:
      'Resize an image to exact pixels or a percentage, with the aspect ratio locked or free. Save as JPG, PNG or WebP. Runs in your browser; no uploads.',
    name: 'Image resizer',
    blurb: 'Resize images to exact dimensions.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'favicon-generator',
    path: '/favicon-generator/',
    title: 'Favicon generator - ICO and PNG from an image | toolspace',
    description:
      'Make a favicon.ico and PNG icons in the common sizes from one image, plus the HTML tags to add them. Runs in your browser; nothing is uploaded.',
    name: 'Favicon generator',
    blurb: 'Favicon.ico and app icons from one image.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'svg-optimizer',
    path: '/svg-optimizer/',
    title: 'SVG optimizer - minify SVG files online, free | toolspace',
    description:
      'Make SVG files smaller: remove editor metadata, comments and unused attributes, and round numbers. Preview before and after. Free, in your browser.',
    name: 'SVG optimizer',
    blurb: 'Clean up and minify SVG files.',
    priority: 0.6,
    lastmod: '2026-12-25',
  },
  {
    id: 'json-to-typescript',
    path: '/json-to-typescript/',
    title: 'JSON to TypeScript and Zod - generate types | toolspace',
    description:
      'Turn a JSON sample into TypeScript interfaces or a Zod schema, with a root name you choose. A starter to review, not a final schema. Free, in your browser.',
    name: 'JSON to TypeScript',
    blurb: 'TypeScript interfaces or Zod from JSON.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'yaml-validator',
    path: '/yaml-validator/',
    title: 'YAML validator - check YAML syntax online, free | toolspace',
    description:
      'Validate YAML and find errors by line and column, with duplicate-key warnings. See the parsed result as JSON. Free; your YAML never leaves your browser.',
    name: 'YAML validator',
    blurb: 'Check YAML syntax and see where it breaks.',
    priority: 0.7,
    lastmod: '2026-11-21',
  },
  {
    id: 'line-cleaner',
    path: '/line-cleaner/',
    title: 'Remove duplicate lines and sort lines, free | toolspace',
    description:
      'Remove duplicate lines, sort A-Z, Z-A, by length or by number, trim spaces and drop empty lines, with before and after counts. Free, in your browser.',
    name: 'Line cleaner',
    blurb: 'Dedupe, sort and trim lists of lines.',
    priority: 0.7,
    lastmod: '2026-11-04',
  },
  {
    id: 'list-to-sql',
    path: '/list-to-sql-in/',
    title: 'List to SQL IN clause and comma list converter | toolspace',
    description:
      'Turn a column of values into a SQL IN list or a comma-separated line, and back again. Pick quotes, escape apostrophes, remove duplicates. In your browser.',
    name: 'List to SQL IN',
    blurb: 'Lines to SQL IN lists and comma lists.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'mock-json',
    path: '/mock-data-generator/',
    title: 'Mock JSON data generator - fake test data, free | toolspace',
    description:
      'Generate fake JSON test data: names, emails, dates, IDs, numbers and more. Pick the fields and row count, then copy or download. Free, in your browser.',
    name: 'Mock data generator',
    blurb: 'Fake JSON test data with chosen fields.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'meta-tag-generator',
    path: '/meta-tag-generator/',
    title: 'Meta tag generator - SEO and social tags, free | toolspace',
    description:
      'Generate HTML meta tags for a page: title, description, canonical, Open Graph and Twitter cards, with a preview. Copy the tags. Free, in your browser.',
    name: 'Meta tag generator',
    blurb: 'Title, description and social meta tags.',
    priority: 0.6,
    lastmod: '2026-11-21',
  },
  {
    id: 'robots-txt',
    path: '/robots-txt-generator/',
    title: 'Robots.txt generator - build a robots.txt file | toolspace',
    description:
      'Build a robots.txt file: allow or block paths per crawler, add your sitemap, and test which URLs a rule blocks. Copy or download. Free, in your browser.',
    name: 'Robots.txt generator',
    blurb: 'Build and test a robots.txt file.',
    priority: 0.6,
    lastmod: '2026-11-21',
  },
  {
    id: 'llms-txt',
    path: '/llms-txt-generator/',
    title: 'llms.txt generator - build and check a file | toolspace',
    description:
      'Build an llms.txt file from a form: name, summary and sections of links for AI agents. Paste a file to check its format. Free, in your browser.',
    name: 'llms.txt generator',
    blurb: 'Build and check an llms.txt file.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'sitemap-xml',
    path: '/sitemap-generator/',
    title: 'XML sitemap generator - build and check | toolspace',
    description:
      'Paste a list of URLs to get a valid sitemap.xml, or paste a sitemap to check its limits and fields. Splits past 50,000 URLs. Free, in your browser.',
    name: 'XML sitemap generator',
    blurb: 'Build and check an XML sitemap from a URL list.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'serp-preview',
    path: '/serp-snippet-preview/',
    title: 'SERP snippet preview - title and description | toolspace',
    description:
      'See how a title and meta description look as a search result on desktop and mobile, with the cut-off measured in pixels. Free, in your browser.',
    name: 'SERP snippet preview',
    blurb: 'Preview a title and meta description as a search result.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'json-ld',
    path: '/json-ld-schema-generator/',
    title: 'JSON-LD schema generator - build and check | toolspace',
    description:
      'Build schema.org JSON-LD for an article, product, organization, app, local business or breadcrumbs, and check pasted markup for missing fields. Free.',
    name: 'JSON-LD schema generator',
    blurb: 'Build and check schema.org JSON-LD.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'utm-builder',
    path: '/utm-builder/',
    title: 'UTM builder - tag URLs for campaigns | toolspace',
    description:
      'Add utm_source, utm_medium and utm_campaign to one URL or a list. Keeps other parameters, cleans the values and warns about naming mistakes. Free.',
    name: 'UTM builder',
    blurb: 'Tag URLs with UTM campaign parameters.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'csp-builder',
    path: '/csp-builder/',
    title: 'CSP header builder and checker | toolspace',
    description:
      'Build a Content-Security-Policy or paste yours to check it. Flags unsafe-inline, wildcards and missing directives. Copy as header, nginx or Apache. Free.',
    name: 'CSP header builder',
    blurb: 'Build and check a Content-Security-Policy header.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'spf-dmarc',
    path: '/spf-dmarc-generator/',
    title: 'SPF and DMARC record generator and checker | toolspace',
    description:
      'Build an SPF or DMARC TXT record, or paste yours to check it. Counts SPF lookups against the limit of 10 and flags weak settings. Free, in your browser.',
    name: 'SPF and DMARC generator',
    blurb: 'Build and check SPF and DMARC records.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'ab-test',
    path: '/ab-test-calculator/',
    title: 'A/B test significance calculator | toolspace',
    description:
      'Compare two conversion rates: p-value, confidence interval and relative lift, plus the visitors each variant needs. Free, in your browser.',
    name: 'A/B test calculator',
    blurb: 'Check whether an A/B test result is significant.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'startup-metrics',
    path: '/startup-metrics-calculator/',
    title: 'Startup metrics calculator: runway, LTV, churn | toolspace',
    description:
      'Runway and burn, MRR and ARR, churn, LTV, break-even and margin in one place. Each card shows its formula. Free, in your browser.',
    name: 'Startup metrics calculator',
    blurb: 'Runway, burn, MRR, churn, LTV, break-even and margin.',
    priority: 0.6,
    lastmod: '2026-12-04',
  },
  {
    id: 'http-status',
    path: '/http-status-codes/',
    title: 'HTTP status codes list: 200, 301, 404, 500 explained',
    description:
      'The complete HTTP status codes list, 1xx to 5xx: what 200, 301, 401, 403, 404, 429 and 500 mean, when to send each, searchable, free CSV/JSON download.',
    name: 'HTTP status codes',
    blurb: 'What each HTTP status code means.',
    priority: 0.9,
    lastmod: '2026-12-30',
  },
  {
    id: 'subnet-calculator',
    path: '/subnet-calculator/',
    title: 'Subnet calculator - IPv4 CIDR, mask and hosts | toolspace',
    description:
      'Calculate an IPv4 subnet from CIDR notation: network and broadcast address, mask, wildcard, host range and host count. Free, runs in your browser.',
    name: 'Subnet calculator',
    blurb: 'IPv4 CIDR ranges, masks and hosts.',
    priority: 0.6,
    lastmod: '2026-11-21',
  },
  {
    id: 'chmod-calculator',
    path: '/chmod-calculator/',
    title: 'Chmod calculator - octal and rwx permissions | toolspace',
    description:
      'Work out Unix file permissions: tick read, write and execute for owner, group and others to get the octal (755) and symbolic (rwxr-xr-x) forms. Free.',
    name: 'Chmod calculator',
    blurb: 'Unix permissions as octal and rwx.',
    priority: 0.6,
    lastmod: '2026-11-21',
  },
  {
    id: 'java-beautifier',
    path: '/java-beautifier/',
    title: 'Java beautifier - format Java code online, free | toolspace',
    description:
      'Format and indent Java code online with a real formatter: consistent braces, spacing and line breaks. Choose the indentation. Free, in your browser.',
    name: 'Java beautifier',
    blurb: 'Format and indent Java code.',
    priority: 0.6,
    lastmod: '2026-12-25',
  },
  {
    id: 'javascript-beautifier',
    path: '/javascript-beautifier/',
    title: 'JavaScript beautifier - format JS online, free | toolspace',
    description:
      'Beautify JavaScript with Prettier: consistent indentation, quotes, semicolons and line breaks, JSX included. Free, and your code stays in your browser.',
    name: 'JavaScript beautifier',
    blurb: 'Format JavaScript with Prettier.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'css-beautifier',
    path: '/css-beautifier/',
    title: 'CSS beautifier and minifier - format CSS, free | toolspace',
    description:
      'Beautify CSS with Prettier for consistent indentation and spacing, or minify it to one line. Free, no sign-up, and it runs in your browser.',
    name: 'CSS beautifier',
    blurb: 'Format or minify CSS.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'html-beautifier',
    path: '/html-beautifier/',
    title: 'HTML beautifier - format HTML online, free | toolspace',
    description:
      'Format HTML with Prettier: nested tags indented, long attributes wrapped, inline scripts and styles tidied. Free, and your markup stays in your browser.',
    name: 'HTML beautifier',
    blurb: 'Format and indent HTML.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'python-formatter',
    path: '/python-formatter/',
    title: 'Python formatter - format Python code online | toolspace',
    description:
      'Format Python code in the Black style with Ruff, running in your browser via WebAssembly. Choose line length and quotes. Free, nothing is uploaded.',
    name: 'Python formatter',
    blurb: 'Format Python in the Black style.',
    priority: 0.6,
    lastmod: '2026-12-25',
  },
  {
    id: 'sql-formatter',
    path: '/sql-formatter/',
    title: 'SQL formatter - beautify SQL queries, free | toolspace',
    description:
      'Format SQL queries with consistent keyword case, indentation and line breaks. Works with common SQL dialects. Free, and your queries stay in your browser.',
    name: 'SQL formatter',
    blurb: 'Format and indent SQL queries.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'xml-formatter',
    path: '/xml-formatter/',
    title: 'XML formatter - beautify and validate XML, free | toolspace',
    description:
      'Format XML with clean indentation and check that it is well-formed, with the error line if not. Free, no sign-up; your XML never leaves your browser.',
    name: 'XML formatter',
    blurb: 'Format XML and check it is well-formed.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'px-to-rem',
    path: '/px-to-rem/',
    title: 'PX to REM converter - CSS units, free | toolspace',
    description:
      'Convert pixels to rem and rem to pixels with any root font size, one value or a whole list. Copy the CSS values. Free, runs in your browser.',
    name: 'PX to REM converter',
    blurb: 'Pixels to rem and back, any base size.',
    priority: 0.6,
    lastmod: '2026-11-21',
  },
  {
    id: 'email-extractor',
    path: '/email-extractor/',
    title: 'Email extractor - pull addresses from text, free | toolspace',
    description:
      'Extract every email address from pasted text or a file, with duplicates removed and an optional sort. Copy or download the list. Runs in your browser.',
    name: 'Email extractor',
    blurb: 'Pull email addresses out of any text.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'user-agent-parser',
    path: '/user-agent-parser/',
    title: 'User agent parser - browser, OS and device | toolspace',
    description:
      'Parse a user agent string into browser, engine, operating system and device type. Shows your own by default. Free, and it runs in your browser.',
    name: 'User agent parser',
    blurb: 'Read browser, OS and device from a UA string.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'jsonpath-tester',
    path: '/jsonpath-tester/',
    title: 'JSONPath tester - query JSON online, free | toolspace',
    description:
      'Test JSONPath expressions against your JSON and see every match with its path. Filters, wildcards, slices and recursive descent. Free, in your browser.',
    name: 'JSONPath tester',
    blurb: 'Query JSON with JSONPath and see matches.',
    priority: 0.6,
    lastmod: '2026-11-04',
  },
  {
    id: 'image-to-pdf',
    path: '/image-to-pdf/',
    title: 'JPG to PDF - images into one PDF, no upload | toolspace',
    description:
      'Turn JPG, PNG or WebP pictures into one PDF: reorder the pages, choose A4, Letter, Legal or fit to image. Runs in your browser, so nothing is uploaded.',
    name: 'Image to PDF',
    blurb: 'Pictures into one PDF, in your browser.',
    priority: 0.8,
    lastmod: '2026-12-10',
  },
  {
    id: 'pdf-page-counter',
    path: '/pdf-page-counter/',
    title: 'PDF page counter - pages, sizes and metadata | toolspace',
    description:
      'Count the pages in a PDF and see each page size, the PDF version, whether it is encrypted, and the title, author and producer it carries. No upload.',
    name: 'PDF page counter',
    blurb: 'Count pages and read a PDF’s own details.',
    priority: 0.7,
    lastmod: '2026-12-10',
  },
  {
    id: 'merge-pdf',
    path: '/merge-pdf/',
    title: 'Merge PDF - combine PDF files, free | toolspace',
    description:
      'Combine PDF files into one, in the order you choose. Pages are copied as they are, so nothing is re-encoded, and the merge runs in your browser.',
    name: 'Merge PDF',
    blurb: 'Combine PDFs into one file, in your order.',
    priority: 0.9,
    lastmod: '2026-12-10',
  },
  {
    id: 'split-pdf',
    path: '/split-pdf/',
    title: 'Split PDF - ranges, every N pages, extract pages | toolspace',
    description:
      'Split a PDF into separate files by page ranges, every N pages or one file per page, or extract chosen pages into one PDF. Runs in your browser.',
    name: 'Split PDF',
    blurb: 'Split by ranges, every N pages, or one file per page.',
    priority: 0.9,
    lastmod: '2026-12-10',
  },
  {
    id: 'organize-pdf',
    path: '/organize-pdf/',
    title: 'Organize PDF - reorder, rotate or delete pages | toolspace',
    description:
      'Reorder, turn, duplicate and delete PDF pages, then save a new file. Pages are copied as they are, so nothing is re-encoded, and it runs in your browser.',
    name: 'Organize PDF',
    blurb: 'Reorder, turn, duplicate or delete pages.',
    priority: 0.9,
    lastmod: '2026-12-10',
  },
  {
    id: 'rotate-pdf',
    path: '/rotate-pdf/',
    title: 'Rotate PDF - turn pages a quarter or half turn | toolspace',
    description:
      'Rotate PDF pages a quarter turn left or right, or upside down: all of them, or just the ones you list. Runs in your browser, nothing is uploaded.',
    name: 'Rotate PDF',
    blurb: 'Turn pages left, right or upside down.',
    priority: 0.9,
    lastmod: '2026-12-10',
  },
  {
    id: 'delete-pdf-pages',
    path: '/delete-pdf-pages/',
    title: 'Delete PDF pages - remove or keep pages | toolspace',
    description:
      'Delete pages from a PDF, or keep only the ones you want, and save a new file. Pages are copied as they are, so nothing is re-encoded. Runs in your browser.',
    name: 'Delete PDF pages',
    blurb: 'Remove pages, or keep only the ones you want.',
    priority: 0.85,
    lastmod: '2026-12-10',
  },
  {
    id: 'pdf-to-image',
    path: '/pdf-to-image/',
    title: 'PDF to image - PNG or JPEG pages at any dpi | toolspace',
    description:
      'Turn PDF pages into PNG or JPEG images at 96, 150 or 300 dpi, all pages or a range. Pages are drawn in your browser, so nothing is uploaded.',
    name: 'PDF to image',
    blurb: 'Turn PDF pages into PNG or JPEG images.',
    priority: 0.9,
    lastmod: '2026-12-11',
  },
  {
    id: 'add-page-numbers',
    path: '/add-page-numbers/',
    title: 'Add page numbers to PDF - corner, style, size | toolspace',
    description:
      'Add page numbers to a PDF: pick the corner, the style and the size, and start from any number. Runs in your browser, nothing is uploaded.',
    name: 'Add page numbers',
    blurb: 'Number every page, from the corner you pick.',
    priority: 0.9,
    lastmod: '2026-12-11',
  },
  {
    id: 'watermark-pdf',
    path: '/watermark-pdf/',
    title: 'Watermark PDF - text or logo on every page | toolspace',
    description:
      'Add a watermark to a PDF: type the words or pick a logo, set the size, colour and opacity, once in the middle or repeated. Runs in your browser.',
    name: 'Watermark PDF',
    blurb: 'Put a word or a logo on every page.',
    priority: 0.9,
    lastmod: '2026-12-11',
  },
  {
    id: 'redact-pdf',
    path: '/redact-pdf/',
    title: 'Redact PDF - remove the text, not just hide it | toolspace',
    description:
      'Black out names and numbers in a PDF and take the text out of the file, then see it checked. Free, no sign-up, and the file never leaves your browser.',
    name: 'Redact PDF',
    blurb: 'Take text out of a PDF, not just cover it.',
    priority: 0.9,
    lastmod: '2026-12-25',
  },
  {
    id: 'crop-pdf',
    path: '/crop-pdf/',
    title: 'Crop PDF - trim a margin off every page | toolspace',
    description:
      'Crop a PDF by trimming margins off every page: type the points on each edge, see what stays, and save. Runs in your browser, nothing is uploaded.',
    name: 'Crop PDF',
    blurb: 'Trim a margin off every page.',
    priority: 0.85,
    lastmod: '2026-12-11',
  },
  {
    id: 'resize-pdf',
    path: '/resize-pdf/',
    title: 'Resize PDF - change page size to A4 or Letter | toolspace',
    description:
      'Change a PDF page size to A4, Letter, Legal, A3, A5 or a size you type. Every page is scaled to fit, centred and keeps its orientation. In your browser.',
    name: 'Resize PDF',
    blurb: 'Put every page on one paper size.',
    priority: 0.85,
    lastmod: '2026-12-11',
  },
  {
    id: 'pdf-metadata',
    path: '/pdf-metadata/',
    title: 'PDF metadata editor - title, author, keywords | toolspace',
    description:
      "Read and change a PDF's title, author, subject, keywords, creator and producer, or clear them all. Runs in your browser, nothing is uploaded.",
    name: 'PDF metadata',
    blurb: 'See and change what a PDF says about itself.',
    priority: 0.85,
    lastmod: '2026-12-29',
  },
  {
    id: 'pdf-to-text',
    path: '/pdf-to-text/',
    title: 'PDF to text - copy text out of a PDF | toolspace',
    description:
      'Copy the text out of a PDF or save it as a .txt: choose the pages, keep the line breaks or run each page together. Read in your browser, never uploaded.',
    name: 'PDF to text',
    blurb: 'Copy the words out of a PDF.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'compress-pdf',
    path: '/compress-pdf/',
    title: 'Compress PDF - smaller file, in your browser | toolspace',
    description:
      'Make a PDF smaller by redrawing each page as a picture at the resolution you choose. Done in your browser, and it says when the file did not shrink.',
    name: 'Compress PDF',
    blurb: 'Shrink a heavy PDF.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'grayscale-pdf',
    path: '/grayscale-pdf/',
    title: 'Greyscale PDF - colour PDF to black and white | toolspace',
    description:
      'Turn a colour PDF grey for a mono printer. Each page is redrawn in grey in your browser, with the size change shown before you save.',
    name: 'Greyscale PDF',
    blurb: 'Turn a colour PDF grey.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'sign-pdf',
    path: '/sign-pdf/',
    title: 'Sign a PDF - draw a signature, place it | toolspace',
    description:
      'Draw your signature with a finger or the mouse and put it on the page you choose, in the corner you choose. Nothing is uploaded and no account is needed.',
    name: 'Sign PDF',
    blurb: 'Put your signature on a PDF.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'header-footer-pdf',
    path: '/header-footer-pdf/',
    title: 'Add a header and footer to PDF - every page | toolspace',
    description:
      'Put a line of text at the top and the bottom of every page, with page numbers if you want them. {page} and {pages} fill themselves in. Nothing uploaded.',
    name: 'Header and footer',
    blurb: 'Add text and page numbers to every page.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'flatten-pdf',
    path: '/flatten-pdf/',
    title: 'Flatten a PDF form - make the answers fixed | toolspace',
    description:
      'Flatten a filled-in PDF form so the answers become part of the page and the fields stop being editable. Done in your browser, nothing uploaded.',
    name: 'Flatten form',
    blurb: 'Make a filled form fixed.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'n-up-pdf',
    path: '/n-up-pdf/',
    title: 'Print 2 or 4 PDF pages on one sheet | toolspace',
    description:
      'Put two or four PDF pages on each printed sheet, in order or as a folded booklet. Laid out in your browser, with the text still selectable.',
    name: 'Pages per sheet',
    blurb: 'Two or four pages on one sheet.',
    priority: 0.85,
    lastmod: '2026-12-29',
  },
  {
    id: 'extract-images-pdf',
    path: '/extract-images-pdf/',
    title: 'Extract images from a PDF - JPEGs, untouched | toolspace',
    description:
      'Pull the JPEG pictures stored inside a PDF out as separate files, byte for byte, with the page each one is on. Nothing uploaded, no re-encoding.',
    name: 'Extract images',
    blurb: 'Take the pictures out of a PDF.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'fill-pdf-form',
    path: '/fill-pdf-form/',
    title: 'Fill in a PDF form - type and save | toolspace',
    description:
      'Fill in the fields of a fillable PDF and save a copy with your answers. Lists every field, keeps the form fillable, and never uploads the file.',
    name: 'Fill PDF form',
    blurb: 'Type answers into a fillable PDF.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'extract-pages',
    path: '/extract-pages/',
    title: 'Extract pages from a PDF - copy them out | toolspace',
    description:
      'Copy the pages you choose into a PDF of their own, in the order you list them. Text stays selectable and the file never leaves your device.',
    name: 'Extract pages',
    blurb: 'Keep just the pages you need.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'image-watermark',
    path: '/image-watermark/',
    title: 'Put a logo or picture on every PDF page | toolspace',
    description:
      'Place a PNG or JPEG on every page of a PDF at the size, corner and opacity you choose. A faint logo or a solid stamp, made in your browser.',
    name: 'Picture on every page',
    blurb: 'Stamp a logo onto every page.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'annotate-pdf',
    path: '/annotate-pdf/',
    title: 'Write text on a PDF page - stamp or note | toolspace',
    description:
      'Stamp text anywhere on a PDF page: set the spot as a share of the page, the size and the colour, with an optional white box behind it. Nothing uploaded.',
    name: 'Text on a page',
    blurb: 'Write a word or a note on a page.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'ocr-pdf',
    path: '/ocr-pdf/',
    title: 'OCR a PDF - read text from a scan, on device | toolspace',
    description:
      'Turn a scanned PDF into copyable text with OCR that runs in your browser. Nothing is uploaded and the page never leaves your device.',
    name: 'OCR a PDF',
    blurb: 'Read the text out of a scan.',
    priority: 0.95,
    lastmod: '2026-12-13',
  },
  {
    id: 'compare-pdf',
    path: '/compare-pdf/',
    title: 'Compare two PDFs - what changed, line by line | toolspace',
    description:
      'Compare two versions of a PDF and see the words added and removed, line by line. Both files are read in your browser and never uploaded.',
    name: 'Compare PDFs',
    blurb: 'See what changed between two PDFs.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'remove-blank-pages',
    path: '/remove-blank-pages/',
    title: 'Remove blank pages from a PDF - find them first | toolspace',
    description:
      'Find the empty pages in a scanned PDF and save a copy without them. Each page is checked on your device and the list is shown before saving.',
    name: 'Remove blank pages',
    blurb: 'Drop the empty pages from a scan.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'autocrop-pdf',
    path: '/autocrop-pdf/',
    title: 'Trim white margins off a PDF - autocrop | toolspace',
    description:
      'Trim the white borders around the content of every page, measured page by page. Done in your browser, with the original left untouched.',
    name: 'Trim margins',
    blurb: 'Crop away the white borders.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'pdf-to-markdown',
    path: '/pdf-to-markdown/',
    title: 'PDF to Markdown - headings and paragraphs | toolspace',
    description:
      'Turn the text of a PDF into Markdown you can paste into a wiki or a README. Headings are guessed from type size, and nothing is uploaded.',
    name: 'PDF to Markdown',
    blurb: 'Write a PDF out as Markdown.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'add-form-field',
    path: '/add-form-field/',
    title: 'Add a fillable field to a PDF - make a form | toolspace',
    description:
      'Turn a flat PDF into a fillable form: place a text field on any page, name it, and save. Done in your browser, with the original untouched.',
    name: 'Add a form field',
    blurb: 'Make a flat PDF fillable.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'split-pdf-bookmarks',
    path: '/split-pdf-bookmarks/',
    title: 'Split a PDF by bookmarks - one file per chapter | toolspace',
    description:
      'Split a book at its own bookmarks: each chapter becomes its own PDF, named after the bookmark. Read and split in your browser, nothing uploaded.',
    name: 'Split by bookmarks',
    blurb: 'One file per chapter.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'resize-pdf-to-size',
    path: '/resize-pdf-to-size/',
    title: 'Get a PDF under 500 KB or 2 MB - size limit | toolspace',
    description:
      'Make a PDF fit an upload limit: the tool tries lower and lower picture settings until it is under the size you type, and says when it cannot.',
    name: 'Fit a size limit',
    blurb: 'Get under a size limit.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'rotate-pages',
    path: '/rotate-pages/',
    title: 'Rotate one page of a PDF - not the whole file | toolspace',
    description:
      'Turn a single page of a PDF that came out sideways, by 90 or 180 degrees, leaving every other page as it is. Done in your browser.',
    name: 'Rotate pages',
    blurb: 'Turn just the sideways page.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'trim-audio',
    path: '/trim-audio/',
    title: 'Trim audio - cut a clip and save a WAV | toolspace',
    description:
      'Trim an audio file to the part you want and save it as a WAV. Set the start and end times; the file is decoded in your browser and never uploaded.',
    name: 'Trim audio',
    blurb: 'Cut a clip out of an audio file.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'audio-waveform',
    path: '/audio-waveform/',
    title: 'Audio waveform picture - PNG from any audio | toolspace',
    description:
      'Turn an audio file into a waveform PNG: pick the size, style and colour. The file is decoded and the picture drawn in your browser, nothing uploaded.',
    name: 'Audio waveform',
    blurb: 'Draw an audio file as a picture.',
    priority: 0.85,
    lastmod: '2026-12-11',
  },
  {
    id: 'video-to-gif',
    path: '/video-to-gif/',
    title: 'Video to GIF - a looping GIF from a clip | toolspace',
    description:
      'Turn a few seconds of video into a looping GIF: pick the frame rate, width and range. Frames are read and compressed in your browser, nothing uploaded.',
    name: 'Video to GIF',
    blurb: 'A few seconds of clip as a looping GIF.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'compress-video',
    path: '/compress-video/',
    title: 'Compress a video - smaller clip, in your browser | toolspace',
    description:
      'Shrink a video by re-recording it at a lower bitrate in your browser: pick a target, see the before and after sizes, save a WebM. Nothing uploaded.',
    name: 'Compress video',
    blurb: 'Make a clip smaller without an upload.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'trim-video',
    path: '/trim-video/',
    title: 'Trim a video - cut a clip in your browser | toolspace',
    description:
      'Cut a video to the part you want: type the start and end in seconds and save the section as WebM. Played and recorded in your browser, never uploaded.',
    name: 'Trim video',
    blurb: 'Cut a clip down to the part you keep.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'video-to-frames',
    path: '/video-to-frames/',
    title: 'Video to frames - save stills from a clip | toolspace',
    description:
      'Extract frames from a video at the interval you choose and save them as PNGs at the original resolution. Read in your browser, nothing uploaded.',
    name: 'Video to frames',
    blurb: 'Save still frames out of a clip.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'video-to-sticker',
    path: '/video-to-sticker/',
    title: 'Video to sticker - a frame as a WhatsApp sticker | toolspace',
    description:
      'Pick a frame from a clip on your device and save it as a 512 by 512 WebP sticker for WhatsApp. The video plays in your browser and is never uploaded.',
    name: 'Video to sticker',
    blurb: 'Turn one frame of a clip into a sticker.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'fade-audio',
    path: '/fade-audio/',
    title: 'Fade audio in and out - soft start, soft ending | toolspace',
    description:
      'Fade an audio file in and out: set how many seconds each fade lasts and save a WAV. The file is decoded in your browser and never uploaded.',
    name: 'Fade audio',
    blurb: 'Give a track a gentle start and ending.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'normalise-audio',
    path: '/normalise-audio/',
    title: 'Normalise audio volume - lift a quiet recording | toolspace',
    description:
      'Normalise an audio file to -1, -3 or -6 dBFS, or any peak level you choose, and save a WAV. Decoded and rewritten in your browser, nothing uploaded.',
    name: 'Normalise audio',
    blurb: 'Bring a quiet recording up to level.',
    priority: 0.9,
    lastmod: '2026-12-13',
  },
  {
    id: 'audio-speed',
    path: '/audio-speed/',
    title: 'Change audio speed - 0.25x to 4x, save a WAV | toolspace',
    description:
      'Play an audio file faster or slower from 0.25x to 4x and save the result as a WAV. Resampled in your browser, so the file is never uploaded.',
    name: 'Audio speed',
    blurb: 'Play a track faster or slower.',
    priority: 0.85,
    lastmod: '2026-12-13',
  },
  {
    id: 'audio-to-wav',
    path: '/audio-to-wav/',
    title: 'Audio to WAV - convert MP3, M4A, OGG or FLAC | toolspace',
    description:
      'Convert an MP3, M4A, OGG or FLAC file to a plain 16-bit WAV. Your browser decodes the audio and writes the WAV, with no upload and no account.',
    name: 'Audio to WAV',
    blurb: 'Convert any audio file to a plain WAV.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'json-tools',
    path: '/json-tools/',
    title: 'JSON tools - format, validate, convert | toolspace',
    description:
      'Format, validate, compare and convert JSON: to CSV, YAML or TypeScript, with a viewer and a JSONPath tester. Runs in your browser, nothing uploaded.',
    name: 'JSON tools',
    blurb: 'Format, check and convert JSON without leaving the browser.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'text-tools',
    path: '/text-tools/',
    title: 'Text tools - count words, change case | toolspace',
    description:
      'Count words, change case, clean lines, make a slug, pull email addresses out of text and turn a list into SQL. Runs in your browser, nothing uploaded.',
    name: 'Text tools',
    blurb: 'Count, clean and reshape text.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'formatters-tools',
    path: '/formatters-tools/',
    title: 'Code formatters - SQL, Python, JS, HTML, CSS | toolspace',
    description:
      'Indent SQL, Python, JavaScript, Java, HTML, CSS and XML to one standard, with syntax errors shown by line. Runs in your browser, nothing uploaded.',
    name: 'Formatter tools',
    blurb: 'SQL, Python, JS, Java, HTML, CSS and XML, laid out consistently.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'design-tools',
    path: '/design-tools/',
    title: 'Design tools - colour, gradient, contrast | toolspace',
    description:
      'Convert colours, build gradients and palettes, check WCAG contrast, work out aspect ratios and convert px to rem. Runs in your browser, nothing uploaded.',
    name: 'Design tools',
    blurb: 'Colour conversion, gradients, palettes, contrast and sizing.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'audio-tools',
    path: '/audio-tools/',
    title: 'Audio tools - trim, fade, convert to WAV | toolspace',
    description:
      'Trim, fade, normalise and speed audio, convert MP3, M4A, OGG or FLAC to WAV, and save the waveform as a picture. Runs in your browser, nothing uploaded.',
    name: 'Audio tools',
    blurb: 'Trim, fade, normalise, respeed, convert to WAV and draw the waveform.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'video-tools',
    path: '/video-tools/',
    title: 'Video tools - GIF, frames, trim, compress | toolspace',
    description:
      'Turn a clip into a GIF, PNG stills or a square sticker, or trim and compress it in your browser. Nothing is uploaded; the file stays in the tab.',
    name: 'Video tools',
    blurb: 'GIF, stills, a square sticker, and a trimmed or smaller copy.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'code-tools',
    path: '/code-tools/',
    title: 'Code tools - beautify, regex, markdown | toolspace',
    description:
      'Beautify code, test a regular expression, preview Markdown, build a cron line and read a chmod mode. Runs in your browser, nothing uploaded.',
    name: 'Code tools',
    blurb: 'Beautify code, test regexes, preview Markdown, cron and chmod.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'generate-tools',
    path: '/generate-tools/',
    title: 'Generate tools - QR codes, passwords, UUIDs | toolspace',
    description:
      'Make QR codes, strong passwords, UUIDs and test data in your browser. Passwords and IDs use its secure random generator, and nothing leaves the page.',
    name: 'Generate tools',
    blurb: 'QR codes, passwords, UUIDs and mock data, made on your device.',
    priority: 0.85,
    lastmod: '2026-12-25',
  },
  {
    id: 'encode-tools',
    path: '/encode-tools/',
    title: 'Encoding tools - Base64, JWT, URL, hash | toolspace',
    description:
      'Encode and decode Base64 and URLs, read a JWT, hash text, convert number bases and escape HTML entities. Runs in your browser, nothing uploaded.',
    name: 'Encoding tools',
    blurb: 'Base64, JWT, hashes and number bases.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'web-tools',
    path: '/web-tools/',
    title: 'Web tools - meta tags, robots.txt, sitemap | toolspace',
    description:
      'Write meta tags, robots.txt, llms.txt, a sitemap, JSON-LD and UTM links, and preview the search result before you publish. Runs in your browser.',
    name: 'Web tools',
    blurb: 'Tags, crawler files and headers, for a site search engines read cleanly.',
    priority: 0.7,
    lastmod: '2026-12-25',
  },
  {
    id: 'changelog',
    path: '/changelog/',
    title: 'Changelog - what changed on toolspace | toolspace',
    description:
      'What changed on toolspace, newest first: the PDF workspace and the editing on the page, the tools added each day, and the fixes a visitor would notice.',
    name: 'Changelog',
    blurb: 'What changed on the site, newest first.',
    priority: 0.5,
    lastmod: '2026-12-15',
  },
  {
    id: 'compress-pdf-to-100kb',
    path: '/compress-pdf-to-100kb/',
    title: 'Compress PDF to 100 KB, no upload | toolspace',
    description:
      'Get a PDF under 100 KB for SSC, UPSC, IBPS and scholarship forms. Pages are redrawn until it fits, in your browser; nothing is uploaded.',
    name: 'Compress PDF to 100 KB',
    blurb: 'Fit a document under a 100 KB form cap.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'compress-pdf-to-200kb',
    path: '/compress-pdf-to-200kb/',
    title: 'Compress PDF to 200 KB, no upload | toolspace',
    description:
      'Get a PDF under 200 KB for bank, state PSC and university forms. Pages are redrawn until it fits, in your browser; nothing is uploaded.',
    name: 'Compress PDF to 200 KB',
    blurb: 'Fit a document under a 200 KB form cap.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'compress-image-to-20kb',
    path: '/compress-image-to-20kb/',
    title: 'Compress image to 20 KB, no upload | toolspace',
    description:
      'Compress a photo or signature to 20 KB for exam and bank forms, at the best quality that fits. Runs in your browser; nothing is uploaded.',
    name: 'Compress image to 20 KB',
    blurb: 'Fit a signature under a 20 KB cap.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'compress-image-to-50kb',
    path: '/compress-image-to-50kb/',
    title: 'Compress image to 50 KB, no upload | toolspace',
    description:
      'Compress a photo to 50 KB for exam and job forms, at the best quality that fits. Runs in your browser; nothing is uploaded, no sign-up.',
    name: 'Compress image to 50 KB',
    blurb: 'Fit a photo under a 50 KB cap.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'exam-photo-resizer',
    path: '/exam-photo-resizer/',
    title: 'Exam photo resizer: 200x230, 20-50 KB | toolspace',
    description:
      'Resize an exam photo to 200 x 230 pixels and 20 to 50 KB, or a signature to 140 x 60 and 10 to 20 KB. In your browser, nothing uploaded.',
    name: 'Exam photo resizer',
    blurb: 'Exact pixels and KB range for exam forms.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'signature-resizer',
    path: '/signature-resizer/',
    title: 'Signature resizer: 140x60, 10-20 KB | toolspace',
    description:
      'Crop a signature to 140 x 60 pixels and 10 to 20 KB for exam and bank forms, paper whitened and ink darkened. Nothing is uploaded.',
    name: 'Signature resizer',
    blurb: 'Signature at form size, cleaned up.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'toml-converter',
    path: '/toml-converter/',
    title: 'TOML to JSON converter, no sign-up | toolspace',
    description:
      'Convert TOML to JSON and JSON to TOML online: tables, arrays of tables, dotted keys and dates. Free, in your browser, nothing uploaded.',
    name: 'TOML converter',
    blurb: 'TOML to JSON and back.',
    priority: 0.8,
    lastmod: '2026-12-29',
  },
  {
    id: 'bcrypt-generator',
    path: '/bcrypt-generator/',
    title: 'Bcrypt hash generator and verifier, no upload | toolspace',
    description:
      'Generate a bcrypt hash or verify a password against an existing hash. Free, in your browser, the password never leaves the tab.',
    name: 'Bcrypt generator',
    blurb: 'Hash and verify bcrypt passwords.',
    priority: 0.8,
    lastmod: '2026-12-30',
  },
  {
    id: 'gst-invoice-generator',
    path: '/gst-invoice-generator/',
    title: 'GST invoice generator - free, no sign-up | toolspace',
    description:
      'Create a GST tax invoice online: CGST, SGST and IGST calculated, HSN/SAC, amount in words, print or PDF. Free, no sign-up, nothing uploaded.',
    name: 'GST invoice generator',
    blurb: 'Make a GST invoice with CGST, SGST or IGST.',
    priority: 0.8,
    lastmod: '2026-12-30',
  },
  {
    id: 'video-to-audio',
    path: '/video-to-audio/',
    title: 'Video to audio: MP4 to WAV, no upload | toolspace',
    description:
      'Extract the sound from an MP4, WebM or MOV and save it as a WAV, in your browser. No upload, no sign-up, no conversion queue.',
    name: 'Video to audio',
    blurb: 'The sound track of a video, as a WAV.',
    priority: 0.85,
    lastmod: '2026-12-29',
  },
  {
    id: 'mask-aadhaar',
    path: '/mask-aadhaar/',
    title: 'Mask Aadhaar number online, nothing uploaded | toolspace',
    description:
      'Mask your Aadhaar number online: hide the first 8 digits, VID and PAN with boxes burnt into the picture. Free, in your browser, nothing uploaded.',
    name: 'Mask Aadhaar & PAN',
    blurb: 'Hide the first 8 digits before sharing.',
    priority: 0.95,
    lastmod: '2026-12-29',
  },
  {
    id: 'passport-photo',
    path: '/passport-photo/',
    title: 'Passport size photo maker: 35x45 mm, 20-50 KB | toolspace',
    description:
      'Make a passport size photo, 35 x 45 mm and 20 to 50 KB, with a printable A4 or 4x6 sheet. Free, in your browser, nothing uploaded.',
    name: 'Passport photo maker',
    blurb: '35x45 mm photo and print sheet.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'id-card-front-back',
    path: '/id-card-front-back/',
    title: 'Aadhaar front and back on one page, under 200 KB | toolspace',
    description:
      'Put Aadhaar or ID card front and back on one A4 page, saved as a JPG under 200 KB or a PDF. Free, in your browser, nothing uploaded.',
    name: 'ID front & back on one page',
    blurb: 'Both card sides on one A4 page.',
    priority: 0.9,
    lastmod: '2026-12-29',
  },
  {
    id: 'pricing',
    path: '/pricing/',
    title: 'Pricing: free tools, Pro coming | toolspace',
    description:
      'Every toolspace tool is free with no account. An optional Pro pass for batch and power features is coming; nothing free today moves behind it.',
    name: 'Pricing',
    blurb: 'Free core tools; optional Pro pass coming.',
    priority: 0.4,
    lastmod: '2026-12-29',
  },
  {
    id: 'refund',
    path: '/refund/',
    title: 'Refund and cancellation policy | toolspace',
    description:
      'How refunds and cancellations work for toolspace: the planned Pro pass, subscription cancellation, and how to ask for a refund by email.',
    name: 'Refunds',
    blurb: 'Refund and cancellation policy.',
    priority: 0.2,
    lastmod: '2026-12-29',
  },
  {
    id: 'about',
    path: '/about/',
    title: 'About toolspace - free, open source developer tools',
    description:
      'Learn what toolspace is: free, open source developer tools that run in your browser, so the text, files and data you work with never leave your device.',
    name: 'About',
    blurb: 'What toolspace is, how your input stays on your device, and what Umami and Clarity record.',
    priority: 0.4,
    lastmod: '2026-11-24',
  },
  {
    id: 'mcp',
    path: '/mcp/',
    title: 'toolspace MCP server - 34 free dev tools for AI clients',
    description:
      'Add the toolspace MCP server to Claude Code, Cursor or VS Code: 34 free dev tools over Streamable HTTP, no key, no account. Copy-paste setup included.',
    name: 'MCP server',
    blurb: '34 dev tools an AI client can call: one URL, Streamable HTTP, no key.',
    priority: 0.8,
    lastmod: '2026-12-29',
    aiSummary:
      'The toolspace MCP server at https://toolspace.tech/mcp: 34 free developer tools (JSON, diff, encoding, text, regex, cron and more) callable by an AI client over Streamable HTTP, with no key, no account and no session. Setup snippets for Claude Code, Cursor, VS Code and Claude Desktop are on this page; the machine-readable tool list with arguments is at https://toolspace.tech/mcp.txt.',
  },
  {
    id: 'privacy',
    path: '/privacy/',
    title: 'Privacy policy | toolspace',
    description: 'What toolspace collects and what it never sees: tool input stays in your browser, and only page views and tool use are counted.',
    name: 'Privacy',
    blurb: 'What is collected, what stays on your device, and the MCP endpoint.',
    priority: 0.2,
    lastmod: '2026-12-16',
  },
  {
    id: 'terms',
    path: '/terms/',
    title: 'Terms of use | toolspace',
    description: 'The terms for using toolspace: free developer tools, MIT licensed and provided as they are, with your input and results staying yours.',
    name: 'Terms',
    blurb: 'Free to use, MIT licensed, provided as it is.',
    priority: 0.2,
    lastmod: '2026-12-16',
  },
  {
    id: 'contact',
    path: '/contact/',
    title: 'Contact toolspace - email, bugs and tool ideas',
    description:
      'Get in touch with toolspace: email for questions and feedback, or open an issue on GitHub to report a bug or suggest a new tool. No forms, no sign-up.',
    name: 'Contact',
    blurb: 'Email, bug reports and tool ideas.',
    priority: 0.3,
    lastmod: '2026-11-24',
  },
  {
    id: 'pdf-tools',
    path: '/pdf-tools/',
    title: 'PDF tools - merge, split, compress | toolspace',
    description: 'Every PDF tool in one place, editable in the same window: type, draw, highlight, cover an area, move a line of text. Runs in your browser, no upload.',
    name: 'PDF tools',
    blurb: 'Every PDF tool, in one place.',
    priority: 0.8,
    lastmod: '2026-12-25',
  },
  {
    id: 'image-tools',
    path: '/image-tools/',
    title: 'Image tools - compress, resize, convert | toolspace',
    description: 'Compress, resize and convert images in the browser: JPEG, PNG, WebP, SVG and favicons, with no upload and no sign-up.',
    name: 'Image tools',
    blurb: 'Every image tool, in one place.',
    priority: 0.8,
    lastmod: '2026-12-25',
  },
];

export const TOOL_PAGES = PAGES.filter((p) => p.id !== 'home');

/** Search words per page, for the command palette. */
export const KEYWORDS: Partial<Record<PageId, string[]>> = {
  'compress-pdf-to-100kb': ['compress pdf to 100kb', 'pdf to 100kb', 'reduce pdf size to 100kb', 'ssc pdf size 100kb'],
  'compress-pdf-to-200kb': ['compress pdf to 200kb', 'pdf to 200kb', 'reduce pdf size to 200kb', 'ibps pdf size'],
  'compress-image-to-20kb': ['compress image to 20kb', 'photo size 20kb', 'signature size 20kb', 'reduce image to 20kb'],
  'compress-image-to-50kb': ['compress image to 50kb', 'photo size 50kb', 'reduce photo size to 50kb', 'image to 50kb'],
  'exam-photo-resizer': ['exam photo resizer', 'photo resize 20kb to 50kb', '200x230 photo', 'ibps photo size', 'ssc photo signature size'],
  'signature-resizer': ['signature resizer', 'signature resize 10kb', '140x60 signature', 'signature crop for form'],
  'toml-converter': ['toml to json', 'json to toml', 'toml converter', 'cargo toml to json', 'pyproject toml parser'],
  'bcrypt-generator': ['bcrypt generator', 'bcrypt hash generator', 'bcrypt verifier', 'bcrypt checker', 'hash password online'],
  'gst-invoice-generator': ['gst invoice generator', 'gst bill format', 'gst invoice format', 'tax invoice generator india', 'cgst sgst igst calculator'],
  'video-to-audio': ['video to audio', 'mp4 to wav', 'extract audio from video', 'video to mp3 alternative'],
  'mask-aadhaar': ['mask aadhaar', 'masked aadhaar', 'hide aadhaar number', 'mask aadhaar card online', 'mask pan card'],
  'passport-photo': ['passport size photo maker', 'passport photo 35x45mm', 'passport photo 20kb to 50kb', 'passport photo print sheet'],
  'id-card-front-back': ['aadhaar front and back on one page', 'id card front back pdf', 'merge aadhaar front back under 200kb'],
  'guide-sejda': ['sejda alternative', 'sejda free limit', 'pdf tools no upload', 'sejda vs toolspace'],
  'guide-pdf24': ['pdf24 alternative', 'pdf24 free', 'pdf tools without upload', 'pdf24 vs toolspace'],
  'pricing': ['toolspace pricing', 'toolspace pro', 'pro pass'],
  'refund': ['refund policy', 'cancellation policy'],
  'mcp': ['mcp server', 'add mcp server to cursor', 'claude code mcp add', 'vs code mcp server', 'free mcp tools', 'model context protocol dev tools'],
  'guide-pdf-tools': ['pdf tools', 'free pdf tools', 'online pdf tools', 'all pdf tools', 'pdf tools list'],
  'image-to-size': ['compress image to 50kb', 'compress image to 20kb', 'compress jpeg to 100kb', 'reduce photo size in kb', 'photo and signature size for form', 'image size limit'],
  'guide-json-errors-list': ['unexpected token in json', 'unexpected end of json input', 'json parse error', 'is not valid json', 'doctype is not valid json'],
  'guide-upload-limits': ['compress pdf to 200kb', 'compress pdf to 100kb', 'reduce file size for upload', 'file too large'],
  'guide-diffchecker': ['diffchecker alternative', 'diffchecker alternative no upload', 'diffchecker free', 'diffchecker vs toolspace', 'diff checker without upload'],
  'guide-vs-diffchecker': ['toolspace vs diffchecker', 'diffchecker vs toolspace', 'is toolspace better than diffchecker'],
  'guide-it-tools': ['it-tools alternative', 'it tools alternative', 'it-tools vs', 'self hosted dev tools', 'developer tools with pdf'],
  'guide-ilovepdf': ['ilovepdf alternative', 'smallpdf alternative', 'pdf tools without upload', 'ilovepdf free limit', 'smallpdf free limit', 'merge pdf without uploading'],
  'guide-safe-paste': ['is it safe to use online json formatter', 'online json formatter security', 'json formatter without upload', 'safe json formatter', 'paste api key online'],
  'guide-redact-pdf': ['how to redact a pdf', 'black out text in pdf permanently', 'can redacted pdf be unredacted', 'remove hidden text from pdf'],
  'home': [
    'all tools',
    'home'
  ],
  'diff-checker': [
    'diff checker',
    'compare code online',
    'compare text',
    'diff',
    'difference',
    'code compare',
    'text compare',
    'merge'
  ],
  'json-diff': [
    'compare json',
    'json compare',
    'json difference'
  ],
  'json-formatter': [
    'beautify json',
    'pretty print',
    'minify json',
    'format json'
  ],
  'json-validator': [
    'validate json',
    'json lint',
    'json check',
    'syntax error'
  ],
  'i18n-json-checker': [
    'check missing translation keys',
    'locale json diff',
    'translation file checker',
    'sync locale files',
    'i18n checker'
  ],
  'json-to-csv': [
    'convert json to csv',
    'excel',
    'spreadsheet',
    'export'
  ],
  'csv-to-json': [
    'convert csv to json',
    'tsv to json',
    'spreadsheet to json',
    'import'
  ],
  'json-to-yaml': [
    'convert json to yaml',
    'yml',
    'kubernetes',
    'config'
  ],
  'json-viewer': [
    'json tree',
    'explore json',
    'json path'
  ],
  'base64': [
    'base64 decode',
    'base64 encode',
    'b64',
    'data url'
  ],
  'unix-timestamp': [
    'epoch',
    'unix time',
    'date converter',
    'timestamp to date'
  ],
  'jwt-decoder': [
    'jwt',
    'json web token',
    'decode token',
    'bearer'
  ],
  'regex-tester': [
    'regular expression',
    'regexp',
    'pattern',
    'match'
  ],
  'url-encoder': [
    'url decode',
    'percent encoding',
    'urlencode',
    'query string'
  ],
  'case-converter': [
    'uppercase',
    'lowercase',
    'camelcase',
    'snake case',
    'kebab case',
    'sentence case'
  ],
  'title-case': [
    'capitalize',
    'headline',
    'title capitalization',
    'ap style',
    'chicago'
  ],
  'word-counter': [
    'character count',
    'count words',
    'letter count',
    'reading time'
  ],
  'password-generator': [
    'random password',
    'strong password',
    'secure password'
  ],
  'lorem-ipsum': [
    'placeholder text',
    'dummy text',
    'filler text'
  ],
  'qr-code': [
    'qr',
    'qr code maker',
    'wifi qr',
    'barcode'
  ],
  'color-converter': [
    'hex to rgb',
    'rgb to hex',
    'hsl',
    'color picker',
    'contrast',
    'palette',
    'oklch'
  ],
  'css-gradient': [
    'gradient',
    'linear-gradient',
    'background'
  ],
  'code-beautifier': ['code beautifier online', 'online code formatter', 'code formatter', 'prettier', 'python formatter', 'java formatter', 'c++', 'cpp', 'c#', 'csharp', 'golang', 'go fmt', 'php', 'typescript', 'sql formatter', 'clang-format', 'black', 'ruff'],
  'markdown-preview': [
    'markdown live preview',
    'markdown editor online',
    'markdown editor',
    'md',
    'readme',
    'markdown to html'
  ],
  'latex-editor': ['latex', 'tex', 'pdflatex', 'texlive', 'latex to pdf', 'latex compiler', 'overleaf alternative', 'latex online'],
  'uuid-generator': ['guid', 'uuid v4', 'uuid v7', 'unique id', 'random id'],
  'hash-generator': ['md5', 'sha256', 'sha1', 'sha512', 'checksum'],
  'cron-generator': ['crontab', 'cron expression', 'cron schedule', 'every 5 minutes'],
  'slug-generator': ['slugify', 'url slug', 'permalink'],
  'number-base-converter': ['binary to decimal', 'hex to decimal', 'decimal to binary', 'octal', 'radix'],
  'html-entities': ['html escape', 'html unescape', 'entities', 'nbsp'],
  'color-palette': ['palette', 'color scheme', 'complementary colors', 'shades', 'tints'],
  'contrast-checker': ['wcag', 'accessibility', 'a11y', 'contrast ratio'],
  'aspect-ratio': ['16:9', '4:3', 'resolution', 'ratio'],
  'image-compressor': ['compress jpg', 'compress png', 'reduce image size', 'webp', 'optimize image'],
  'image-resizer': ['resize image', 'scale image', 'image dimensions', 'thumbnail'],
  'favicon-generator': ['favicon', 'ico', 'apple touch icon', 'site icon'],
  'svg-optimizer': ['svg minify', 'svgo', 'compress svg', 'clean svg'],
  'json-to-typescript': ['json to ts', 'typescript interface', 'zod schema', 'json to zod', 'types'],
  'yaml-validator': ['yaml lint', 'yml', 'validate yaml', 'kubernetes yaml'],
  'line-cleaner': ['remove duplicates', 'dedupe', 'sort lines', 'unique lines', 'remove empty lines'],
  'list-to-sql': ['sql in', 'comma separated', 'lines to comma', 'quote list'],
  'mock-json': ['fake data', 'test data', 'dummy json', 'mock api', 'faker'],
  'meta-tag-generator': ['open graph', 'og tags', 'twitter card', 'meta description'],
  'robots-txt': ['robots', 'crawler', 'disallow', 'user-agent'],
  'csp-builder': ['csp', 'content security policy', 'security headers', 'unsafe-inline', 'script-src'],
  'spf-dmarc': ['spf', 'dmarc', 'email authentication', 'txt record', 'spf record'],
  'ab-test': ['ab test', 'a/b test', 'significance', 'conversion rate', 'p-value', 'sample size'],
  'exif-remover': ['exif', 'remove metadata', 'gps', 'strip exif', 'photo privacy'],
  'startup-metrics': ['runway', 'burn rate', 'mrr', 'arr', 'churn', 'ltv', 'break even', 'saas metrics', 'margin vs markup'],
  'utm-builder': ['utm', 'utm builder', 'campaign url', 'utm_source', 'google analytics'],
  'json-ld': ['json-ld', 'json ld', 'schema markup', 'structured data', 'schema.org'],
  'serp-preview': ['serp', 'snippet preview', 'title length', 'meta description length', 'google preview'],
  'sitemap-xml': ['sitemap', 'sitemap.xml', 'xml sitemap', 'sitemap index', 'seo'],
  'llms-txt': ['llms txt', 'llms.txt', 'ai crawler', 'llmstxt', 'ai agents'],
  'http-status': ['http status codes', 'http status codes list', '404', '500', '301 redirect', 'status code', 'http error codes'],
  'subnet-calculator': ['cidr', 'ip calculator', 'netmask', 'ipv4', 'subnet mask'],
  'chmod-calculator': ['755', '644', 'file permissions', 'rwx', 'unix permissions'],
  'java-beautifier': ['java formatter', 'format java', 'java pretty print'],
  'javascript-beautifier': ['js beautifier', 'javascript formatter', 'prettier', 'format js'],
  'css-beautifier': ['css formatter', 'css minifier', 'format css', 'minify css'],
  'html-beautifier': ['html formatter', 'format html', 'html pretty print'],
  'python-formatter': ['python beautifier', 'black', 'ruff', 'format python', 'pep 8'],
  'sql-formatter': ['sql beautifier', 'format sql', 'sql pretty print'],
  'xml-formatter': ['xml beautifier', 'format xml', 'xml pretty print', 'xml validator'],
  'px-to-rem': ['px to rem', 'rem to px', 'css units', 'font size'],
  'email-extractor': ['extract emails', 'email list', 'find email addresses'],
  'user-agent-parser': ['user agent', 'ua string', 'browser detection', 'what is my browser'],
  'merge-pdf': [
    'merge pdf',
    'combine pdf',
    'join pdf',
    'pdf merger',
    'append pdf',
    'two pdfs into one'
  ],
  'split-pdf': [
    'split pdf',
    'pdf splitter',
    'split pdf pages',
    'extract pages from pdf',
    'separate pdf pages',
    'pdf page ranges'
  ],
  'organize-pdf': [
    'organize pdf',
    'reorder pdf pages',
    'rearrange pdf',
    'delete pages from pdf',
    'rotate pdf pages',
    'duplicate pdf page'
  ],
  'rotate-pdf': [
    'rotate pdf',
    'turn pdf pages',
    'rotate pdf online',
    'pdf sideways',
    'rotate scanned pdf',
    'upside down pdf'
  ],
  'delete-pdf-pages': [
    'delete pdf pages',
    'remove pages from pdf',
    'delete page from pdf',
    'remove pdf page',
    'keep only some pages pdf',
    'cut pages out of pdf'
  ],
  'pdf-to-image': [
    'pdf to image',
    'pdf to png',
    'pdf to jpg',
    'convert pdf to image',
    'pdf page to picture',
    'pdf to jpeg high resolution'
  ],
  'add-page-numbers': [
    'add page numbers to pdf',
    'pdf page numbers',
    'number pdf pages',
    'insert page numbers pdf',
    'paginate pdf',
    'put page numbers on pdf'
  ],
  'watermark-pdf': [
    'watermark pdf',
    'add watermark to pdf',
    'pdf watermark',
    'confidential watermark pdf',
    'draft stamp pdf',
    'put logo on every pdf page'
  ],
  'redact-pdf': [
    'redact pdf',
    'black out text in pdf',
    'remove text from pdf',
    'pdf redaction',
    'hide sensitive information pdf',
    'censor pdf',
    'delete name from pdf',
  ],
  'crop-pdf': [
    'crop pdf',
    'trim pdf margins',
    'crop pdf online',
    'remove white margins pdf',
    'cut margins off pdf',
    'crop scanned pdf'
  ],
  'resize-pdf': [
    'resize pdf',
    'change pdf page size',
    'pdf to a4',
    'pdf to letter size',
    'scale pdf pages',
    'make pdf a4 online'
  ],
  'pdf-metadata': [
    'pdf metadata',
    'edit pdf metadata',
    'change pdf title',
    'remove pdf metadata',
    'pdf author properties',
    'clear pdf properties'
  ],
  'pdf-to-text': [
    'pdf to text',
    'extract text from pdf',
    'copy text from pdf',
    'pdf to txt',
    'convert pdf to text online',
    'get text out of pdf'
  ],
  'compress-pdf': [
    'compress pdf',
    'reduce pdf size',
    'make pdf smaller',
    'pdf compressor',
    'shrink pdf file',
    'pdf size reducer'
  ],
  'grayscale-pdf': [
    'grayscale pdf',
    'greyscale pdf',
    'pdf to black and white',
    'make pdf greyscale',
    'mono pdf'
  ],
  'sign-pdf': [
    'sign pdf',
    'add signature to pdf',
    'pdf signature',
    'sign a document online',
    'electronic signature pdf'
  ],
  'header-footer-pdf': [
    'add header to pdf',
    'add footer to pdf',
    'pdf page numbers',
    'header and footer pdf',
    'stamp text on pdf'
  ],
  'flatten-pdf': [
    'flatten pdf',
    'flatten pdf form',
    'make pdf form not editable',
    'lock pdf form answers',
    'flatten fillable pdf'
  ],
  'n-up-pdf': [
    '2 pages per sheet',
    'print multiple pages on one sheet',
    'booklet pdf',
    'n-up pdf',
    '4 pages per sheet pdf'
  ],
  'extract-images-pdf': [
    'extract images from pdf',
    'pdf to jpg images',
    'get pictures out of pdf',
    'save images from pdf',
    'pdf image extractor'
  ],
  'fill-pdf-form': [
    'fill pdf form',
    'fill in pdf',
    'type on pdf form',
    'complete pdf form online',
    'fillable pdf editor'
  ],
  'extract-pages': [
    'extract pages from pdf',
    'save pages from pdf',
    'pdf page extractor',
    'copy pages from pdf',
    'keep only some pages'
  ],
  'image-watermark': [
    'add logo to pdf',
    'image watermark pdf',
    'stamp image on pdf',
    'put picture on every page',
    'logo watermark'
  ],
  'annotate-pdf': [
    'add text to pdf',
    'write on pdf',
    'stamp text on pdf',
    'pdf text box',
    'annotate pdf'
  ],
  'ocr-pdf': [
    'ocr pdf',
    'scanned pdf to text',
    'read text from scan',
    'pdf ocr online',
    'make scanned pdf searchable',
    'image pdf to text'
  ],
  'compare-pdf': [
    'compare pdf',
    'pdf diff',
    'compare two pdfs',
    'what changed in pdf',
    'pdf version compare'
  ],
  'remove-blank-pages': [
    'remove blank pages from pdf',
    'delete empty pages pdf',
    'blank page remover',
    'clean up scanned pdf'
  ],
  'autocrop-pdf': [
    'crop pdf margins',
    'autocrop pdf',
    'remove white borders pdf',
    'trim pdf white space'
  ],
  'pdf-to-markdown': [
    'pdf to markdown',
    'pdf to md',
    'convert pdf to markdown',
    'pdf to readme',
    'extract headings from pdf'
  ],
  'add-form-field': [
    'add form field to pdf',
    'make pdf fillable',
    'add text field to pdf',
    'create fillable pdf',
    'pdf form creator'
  ],
  'split-pdf-bookmarks': [
    'split pdf by bookmarks',
    'split pdf by chapters',
    'pdf chapter splitter',
    'split book pdf',
    'pdf outline split'
  ],
  'resize-pdf-to-size': [
    'pdf under 500kb',
    'compress pdf to size',
    'reduce pdf to 2mb',
    'pdf size limit',
    'make pdf fit upload limit'
  ],
  'rotate-pages': [
    'rotate one page of pdf',
    'rotate pdf page',
    'turn pdf page sideways',
    'fix sideways scan',
    'rotate single pdf page'
  ],
  'trim-audio': [
    'trim audio',
    'cut audio',
    'audio trimmer',
    'trim mp3',
    'cut mp3 online',
    'trim wav file'
  ],
  'audio-waveform': [
    'audio waveform',
    'waveform generator',
    'sound wave image',
    'mp3 waveform png',
    'audio visualizer image',
    'waveform from mp3'
  ],
  'video-to-gif': ['video to gif', 'make a gif from a video', 'convert video to gif', 'gif maker', 'clip to gif'],
  'compress-video': ['compress video', 'reduce video size', 'make video smaller', 'video compressor online', 'shrink a video file'],
  'trim-video': ['trim video', 'cut a video', 'trim video online', 'crop video length', 'cut a clip'],
  'video-to-frames': ['video to frames', 'extract frames from video', 'video frame extractor', 'save a still from a video', 'video to images'],
  'video-to-sticker': ['video to sticker', 'make a sticker from a video', 'whatsapp sticker maker', 'frame from video', 'video frame to image'],
  'fade-audio': [
    'fade audio',
    'fade in fade out',
    'audio fade',
    'fade out mp3',
    'fade in song',
    'smooth fade audio'
  ],
  'normalise-audio': [
    'normalise audio',
    'normalize audio',
    'make audio louder',
    'audio volume normaliser',
    'increase volume of mp3',
    'audio peak level'
  ],
  'audio-speed': [
    'change audio speed',
    'speed up audio',
    'slow down audio',
    'audio speed changer',
    'make song faster',
    '2x audio'
  ],
  'audio-to-wav': [
    'mp3 to wav',
    'audio to wav',
    'convert to wav',
    'm4a to wav',
    'ogg to wav',
    'flac to wav'
  ],
  'pdf-page-counter': [
    'pdf page count',
    'count pages in pdf',
    'pdf info',
    'pdf metadata',
    'how many pages',
    'pdf properties'
  ],
  'image-to-pdf': [
    'jpg to pdf',
    'png to pdf',
    'image to pdf',
    'photos to pdf',
    'pictures to pdf',
    'convert image to pdf'
  ],
  'jsonpath-tester': ['jsonpath', 'json query', 'json path expression'],
  'guide-compare-json': [
    'guide',
    'how to compare json'
  ],
  'guide-json-to-csv': [
    'guide',
    'excel csv'
  ],
  'guide-compare-files': [
    'guide',
    'how to compare files',
    'unified diff',
    'patch file'
  ],
  'guide-json-errors': [
    'guide',
    'json parse error',
    'unexpected token',
    'trailing comma',
    'json syntax error'
  ],
  'about': ['why free', 'privacy', 'open source', 'who makes it'],
  'contact': [
    'email',
    'support',
    'feedback',
    'bug report'
  ]
};

export function pageById(id: PageId): Page {
  return PAGES.find((p) => p.id === id)!;
}

/** Google Search Console ownership tag (homepage only). */
export const GOOGLE_SITE_VERIFICATION = 'K_izTuuq4Dnpo4aI4si3l061iVT7OJFH0enBQXFDvCg';

/** What's New Today ownership tag (homepage only); removable after the claim verifies. */
export const WHATISNEW_VERIFY = '6f0a3b9f8dbe0f41b8f1eb580ad6c755';
