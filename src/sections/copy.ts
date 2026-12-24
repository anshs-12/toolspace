/**
 * What each section page says under its tools: what the section is for, the honest limits of what is in
 * it, and the questions people ask about it. Plain data, free of React, so the page, its FAQPage markup
 * (vite.config.ts) and its markdown version (src/lib/md/registry.ts) all say the same thing.
 *
 * Every answer describes what the tools do. Nothing here names a limit or a format a tool does not have.
 */
import type { SectionPageId } from './landings';

export interface SectionCopy {
  /** Two or three short paragraphs under the grid. */
  intro: string[];
  faq: { q: string; a: string }[];
}

export const SECTION_COPY: Record<SectionPageId, SectionCopy> = {
  'pdf-tools': {
    intro: [
      'Most PDF jobs are small: put three files in one, send only page four, turn a scan the right way up, get a file under an upload limit. Each of those has its own page here, and most of them open the same workspace, so once a file is open you can reorder it, type on it and number it without starting again.',
      'Merging, splitting and reordering copy the pages as they are, so text stays selectable and pictures keep their quality. Compressing and turning a PDF grey are different: they redraw each page as a picture, which makes the text stop being selectable. The page says so before you save.',
      'White cover paints over a part of the page and leaves the text underneath in the file. When the words themselves have to go, use Redact PDF, which takes them out of the page and checks the result before it offers a download.',
    ],
    faq: [
      { q: 'Is my PDF uploaded?', a: 'No. The file is opened, changed and saved by your browser, on your device. You can check it yourself: open the network panel of your browser, use a tool, and no request carries your file.' },
      { q: 'Can I edit text that is already in the PDF?', a: 'You can move a line of text to another place on the page, and it stays real, searchable text. You cannot retype a line in place. To change a word, cover the old one with white and type the new one on top, knowing that the old word is still in the file underneath.' },
      { q: 'Does it work on a scanned PDF?', a: 'Yes for anything that treats a page as a whole: merge, split, rotate, crop, compress. A scan is a picture, so there is no text to copy or move until you run it through the OCR page, which reads English print on your device.' },
      { q: 'Is there a page limit?', a: 'No limit is set. What stops a very large file is the memory your browser gives one tab. Tools that only move pages around go much further than the ones that redraw every page, such as compress or PDF to image.' },
      { q: 'How do I black out text so it cannot be recovered?', a: 'Use Redact PDF. It rewrites the page without the characters under your boxes, clears the metadata and older versions, and then reads the new file back to make sure. A black or white rectangle drawn over the text does none of that: the words can still be copied out from underneath.' },
      { q: 'Can I open a password-protected PDF?', a: 'No. A PDF that needs a password to open is refused with a message. Remove the password in the program that set it, then bring the file here.' },
    ],
  },
  'json-tools': {
    intro: [
      'JSON usually reaches you as one long line, or as an error with no line number. Start with the formatter to read it, the validator to find where it breaks, or the viewer to walk through a large response and copy the path to one value.',
      'The converters handle the next step: a CSV for someone who works in a spreadsheet, YAML for a config file, TypeScript types or a Zod schema for the code that reads the response. Numbers are kept as they were written, so 1.10 does not become 1.1 and a long ID is not rounded.',
      'What none of them do is guess. JSON that does not parse is reported with its line and column rather than silently repaired, because a repair can change your data without telling you.',
    ],
    faq: [
      { q: 'What is the difference between the formatter and the validator?', a: 'The formatter changes how JSON looks: indentation, line breaks, sorted keys, or everything on one line. The validator changes nothing and tells you whether it is valid, with the line, the column and the reason when it is not. Formatting needs valid JSON to start from, so with a broken file begin at the validator.' },
      { q: 'Can it handle a large file?', a: 'Files of tens of megabytes work, and there is no fixed limit beyond your browser’s memory. For looking around in a large file the viewer is the best choice, because it only draws the branches you open.' },
      { q: 'Does it fix the JSON for me?', a: 'No. It shows the first problem, where it is and what usually causes it, such as a trailing comma or a single quote, and leaves the edit to you. The next problem shows as soon as the first is fixed.' },
      { q: 'Can I convert JSON to Excel?', a: 'Yes, through CSV. JSON to CSV turns an array of objects into a table: pick the array, choose and order the columns, check the preview, then download a CSV that Excel opens with accents intact. It does not write an .xlsx file.' },
    ],
  },
  'text-tools': {
    intro: [
      'These are for the text itself, whatever it is for: an essay with a word limit, a list copied out of a spreadsheet, a headline that needs the right capitals, a title that has to become a URL.',
      'They work on plain text. Bold, headings and links are dropped when you paste from a word processor, and what you copy back is plain text too.',
    ],
    faq: [
      { q: 'Does it count words the way Word does?', a: 'Close to it. A run of letters or digits is a word, “well-known” and “don’t” count as one each, and numbers count as words, as they do in Word and Google Docs. Totals can differ by a few when a text has a lot of symbols standing on their own.' },
      { q: 'Is my text stored?', a: 'Not by us, and it is not uploaded. Your last input is kept in your own browser so it is still there when you come back, and “Forget input” clears it.' },
      { q: 'Can I paste a whole document?', a: 'Yes. There is no character limit, and a long report is counted as you type. Inputs over about a million characters still work, but they are not kept for your next visit.' },
      { q: 'Which case style should I use for a title?', a: 'Follow the style guide you write for: Chicago and AP disagree about short words, and the title case page shows both. With no guide, sentence case, where only the first word and names get a capital, is the easiest to keep consistent.' },
    ],
  },
  'code-tools': {
    intro: [
      'Tools for the small jobs around code: make a pasted snippet readable, find out why a regular expression matches too much, check a cron line before it runs at the wrong hour, preview a README before you push it.',
      'The code beautifier runs the formatters people already use, such as Prettier, Ruff, gofmt and clang-format, compiled to run in the browser. The result matches your local setup when the settings match. The regex tester uses the JavaScript engine, so a pattern written for Python or PCRE can behave differently.',
    ],
    faq: [
      { q: 'What counts as code here?', a: 'The beautifier covers the common programming languages plus SQL, HTML, CSS, JSON, XML and YAML. This section also holds the regex tester, the Markdown and LaTeX editors, and helpers for cron schedules and file permissions. Rust, Kotlin, Swift and Ruby are not covered, because their formatters do not run in a browser yet.' },
      { q: 'Does the regex tester send my text anywhere?', a: 'No. The pattern runs against your text inside the tab, using the browser’s own regex engine. That makes it safe to test against a real log file.' },
      { q: 'Can I preview Markdown with tables?', a: 'Yes. The preview follows GitHub-flavored Markdown, so tables, task lists, strikethrough and fenced code blocks all render. You can save the result as a .md file or as a standalone HTML page.' },
      { q: 'Is there a size limit?', a: 'No fixed one. A single source file is no problem in any of the tools; what slows down first is formatting a minified bundle of several megabytes, because a formatter has to read the whole file before it can lay it out.' },
    ],
  },
  'encode-tools': {
    intro: [
      'Encoding is the same data written another way, so that it survives a place that only takes certain characters: Base64 in a JSON field, percent signs in a URL, entities in HTML. All of it can be undone by anyone.',
      'Hashing is the exception in this section. A hash cannot be turned back into the text, which is what makes it useful for checking that a download arrived whole. The JWT decoder and the timestamp converter sit here because they answer the same question: what does this value actually say?',
    ],
    faq: [
      { q: 'Is Base64 encryption?', a: 'No. Base64 is another way to write the same bytes, and anyone can decode it in a second, with no key. Never use it to hide a password or a token.' },
      { q: 'Can this decode a JWT?', a: 'Yes. Paste the token to read its header and payload and see when it expires. With the shared secret or the public key it can also verify the signature, which is the only thing that shows the token is genuine. Encrypted tokens (JWE) cannot be read.' },
      { q: 'What is the difference between URL encoding and HTML entities?', a: 'They protect different places. URL encoding writes a character as %26 so that it can sit inside a web address. An HTML entity writes it as &amp; so that a browser shows it as text and does not read it as markup. A link inside a page can need both: the URL is encoded first, then escaped for the HTML.' },
      { q: 'Are hashes computed in the browser?', a: 'Yes, for text and for files. The SHA family uses the browser’s built-in Web Crypto, and MD5 is computed by the page itself. The file is read on your device and is not uploaded.' },
    ],
  },
  'formatters-tools': {
    intro: [
      'One page per language, for when you know what you have and want it laid out properly. Each opens with that language selected and explains the choices that matter for it: dialects for SQL, line length for Python, what minifying removes from HTML.',
      'A formatter only moves whitespace and settles details such as quotes. It does not find bugs, and it will not rename the single-letter variables a minifier left behind. For a language that has no page here, the code beautifier covers more of them in one place.',
    ],
    faq: [
      { q: 'Which languages are supported?', a: 'SQL, Python, JavaScript, Java, HTML, CSS and XML have their own pages here. The code beautifier adds TypeScript, C, C++, C#, Go, PHP, Lua, shell, JSON and YAML.' },
      { q: 'Does formatting change my code’s meaning?', a: 'No, that is what these formatters are built to avoid. They change whitespace, line breaks and details such as quote style. SQL keywords can be switched to upper or lower case, which databases ignore. HTML is the one to look at twice, since a space between two inline elements can show on the page; Prettier keeps those spaces as they are.' },
      { q: 'Why is my indentation still wrong?', a: 'Usually because the code did not parse, so nothing was formatted: look for the error line above the result. If it did format, check the indentation setting, and check whether your editor shows a tab as a different number of spaces.' },
      { q: 'Can it minify?', a: 'HTML, CSS and XML, yes, and JSON on the JSON formatter. JavaScript is not minified here: doing that safely takes a dedicated minifier such as Terser or esbuild, and your build tool probably runs one already.' },
    ],
  },
  'design-tools': {
    intro: [
      'For the numbers behind a design: the same color written the way your code needs it, a scale built from one brand color, a gradient you can paste as CSS, and the size a 16:9 box should be at a given width.',
      'The palette tool works in OKLCH, where equal steps in lightness look equal to the eye, so a 500 step is about as strong in blue as it is in yellow. A palette that looks balanced can still be hard to read, so check the pairs you put text on with the contrast checker before you ship them.',
    ],
    faq: [
      { q: 'Is the contrast check WCAG 2.2?', a: 'It uses the contrast ratio from WCAG 2, and version 2.2 keeps that formula and the same thresholds: 4.5:1 for normal text and 3:1 for large text at level AA, 7:1 and 4.5:1 at AAA, and 3:1 for parts of the interface. It is not APCA, the method drafted for WCAG 3.' },
      { q: 'Does the palette generator save anything?', a: 'Only in your own browser: the last color you used is there when you come back. To keep a palette, copy it as a hex list, CSS variables or a Tailwind theme.' },
      { q: 'What is the difference between hex, RGB and HSL?', a: 'Hex and RGB are the same three numbers, red, green and blue, written in base 16 or base 10: #ff7f50 is rgb(255 127 80). HSL describes the same color as a hue, a saturation and a lightness, which is easier to adjust by hand. Converting between them does not change the color.' },
      { q: 'Can I copy a gradient as CSS?', a: 'Yes. Linear, radial and conic gradients copy as one line of CSS that works in every current browser with no vendor prefix.' },
    ],
  },
  'audio-tools': {
    intro: [
      'Quick edits for a sound file, without installing an editor: cut a voice note to the part that matters, fade a clip out, bring up a recording that is too quiet, or make a picture of the waveform for a video.',
      'Your browser decodes the file and the result is saved as a WAV, because writing an MP3 would mean shipping an encoder with the page. A WAV keeps every sample, so nothing is lost by editing it, but it is large: about 10 MB a minute for stereo at 44.1 kHz.',
    ],
    faq: [
      { q: 'Is my audio uploaded?', a: 'No. The file is read, decoded and written again inside the tab. There is no server involved, and nothing is kept when you close the page.' },
      { q: 'What format do I get back?', a: 'A WAV, whatever you put in, except on the waveform page, which gives you a picture. Every player and editor opens a WAV; if you need an MP3 afterwards, convert it in the program you use for music.' },
      { q: 'Why does speeding a clip change its pitch?', a: 'Because the same samples are played faster, like a record on the wrong speed. Keeping the pitch takes a different technique called time stretching, which the speed page does not do. A change of a few percent is hard to hear; at 1.25x a voice clearly sounds higher.' },
      { q: 'Is there a file size limit?', a: 'No limit is set, but the whole file is unpacked in memory, where it takes far more space than on disk. A song is fine on any device. An hour of stereo takes more than a gigabyte once unpacked, which a phone may refuse.' },
      { q: 'Which audio files can I open?', a: 'Whatever your browser can decode: WAV, MP3, M4A, OGG and FLAC in Chrome and Edge, and a slightly narrower set in Safari.' },
    ],
  },
  'video-tools': {
    intro: [
      'For taking something out of a clip: the ten seconds worth sending, a looping GIF, a still for a thumbnail, or a square sticker. The clip has to be a file you already have on your device; these pages cannot fetch one from YouTube or Instagram.',
      'There is no video encoder in the page, so trim and compress use the browser’s own recorder. That is why they take as long as the part you keep, and why they save WebM and not MP4. WebM plays in current browsers and on most phones, but WhatsApp and some older players want MP4.',
    ],
    faq: [
      { q: 'Is my video uploaded?', a: 'No. The clip plays from your device inside the tab, and the result is made there too. That is also why there is no queue and no watermark.' },
      { q: 'Why do trim and compress take as long as the clip?', a: 'The browser records the clip while it plays, and it plays at normal speed. A thirty-second trim takes about thirty seconds. Keep the tab in front until it is done.' },
      { q: 'What format is the output?', a: 'Trim and compress save WebM. The other pages save what they are named for: a GIF, PNG stills at the size of the video, or a WebP sticker.' },
      { q: 'What is a sticker?', a: 'A small square picture for a chat app. The sticker page takes the frame you pick, crops the largest square out of the middle, and saves it as a 512 by 512 WebP, the size WhatsApp asks for. It is a still picture, not an animated one.' },
    ],
  },
  'web-tools': {
    intro: [
      'The files and tags a site needs before anyone can find it, or trust it: meta tags, robots.txt, a sitemap, structured data, a content security policy, and the DNS records that keep other people from sending mail in your name.',
      'These pages write text for you to paste into your own site. They do not visit it. So they cannot tell you what is live right now, and nobody learns which site you are working on.',
    ],
    faq: [
      { q: 'Which files can it generate?', a: 'robots.txt, llms.txt and sitemap.xml as files, and the pieces that go inside a page or a DNS record: meta and Open Graph tags, JSON-LD, a Content-Security-Policy header, and SPF and DMARC records.' },
      { q: 'Does it need my site’s login?', a: 'No. Nothing connects to your site. You type in the details, copy the result, and put it in place yourself.' },
      { q: 'Is the sitemap generator safe for a big site?', a: 'Yes, because it does not crawl. You paste the list of URLs, for example an export from your CMS. One sitemap file holds at most 50,000 URLs, so a longer list is split into several files.' },
      { q: 'What does the SERP preview actually show?', a: 'Roughly how a title, a URL and a description look as a search result on desktop and mobile, and where they get cut off, measured in pixels. It cannot show your ranking, and Google sometimes rewrites a title or picks its own snippet.' },
    ],
  },
  'image-tools': {
    intro: [
      'What a picture usually needs before it goes on a website, in an email or into a form: fewer kilobytes, other dimensions, another format, or no record of where it was taken.',
      'If a photo is much larger than the space it is shown in, resize it first and compress it second; dropping pixels nobody sees saves more than lowering the quality. The metadata page works differently from the rest: it leaves the picture itself untouched and only removes the details around it, such as the camera and the GPS location.',
    ],
    faq: [
      { q: 'Are my images uploaded?', a: 'No. They are decoded and saved again by your browser, on your device. A photo of a passport or a contract stays with you.' },
      { q: 'Does compressing lose quality?', a: 'With JPEG and WebP, a little each time you save. Around 75 to 80 percent quality is usually hard to tell from the original. PNG loses nothing, which is also why a PNG hardly shrinks; save it as WebP if size matters.' },
      { q: 'Which formats are supported?', a: 'JPEG, PNG and WebP, in and out, for compressing and resizing. The favicon generator also takes an SVG and writes the .ico and PNG icons, and the SVG optimizer works on SVG files.' },
      { q: 'Does resizing keep the aspect ratio?', a: 'Yes, while the lock is on, which is how the page starts. Set a width and the height follows. Turn the lock off only when you want to stretch the picture.' },
    ],
  },
  'generate-tools': {
    intro: [
      'Things you need a fresh one of: a QR code for a poster, a password for a new account, a batch of IDs for a database, a few hundred believable rows to test a table with.',
      'Passwords and UUIDs come from crypto.getRandomValues, the browser’s own secure random generator. Mock data does not: it uses a small seeded generator, so the same seed gives you the same rows again, which is what a test wants and a password must never do.',
      'A QR code made here holds your link or text directly. There is no short link in between, so it has no expiry date, nobody counts the scans, and it keeps working if this site is gone.',
    ],
    faq: [
      { q: 'Is it safe to generate a password in a browser?', a: 'It is when the page makes it on your device, as this one does: the password comes from the browser’s secure random generator, is never sent anywhere and is not saved. Copy it straight into your password manager.' },
      { q: 'Do the QR codes expire?', a: 'No. The code contains your data and does not go through a server of ours, so it works for as long as the link inside it does. There is no scan limit and no sign-up to keep it alive.' },
      { q: 'Should I use UUID v4 or v7?', a: 'Use v7 for database keys: it starts with the time, so new rows sort after old ones and the index stays compact. Use v4 when the ID should not reveal when it was made.' },
      { q: 'Can the mock data match a real person?', a: 'The names are put together from short built-in lists, so a full name can happen to exist. The emails use domains reserved for examples, and the phone numbers and IP addresses come from ranges set aside for fiction and documentation, so nothing you send to them reaches anyone.' },
      { q: 'Is anything I generate stored?', a: 'Not on a server. Passwords and UUIDs are not saved at all. The QR code and mock data pages keep your last input in your own browser, apart from a Wi-Fi password, and “Forget input” clears it.' },
    ],
  },
};
