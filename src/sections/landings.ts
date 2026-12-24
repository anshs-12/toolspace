/**
 * The section landing pages: one entry per sidebar section that has a page of its
 * own. Everything on the page is computed from these entries and from TOOL_GROUPS,
 * so adding a section is a data change, not a hand-written page.
 */
export const SECTION_LANDINGS = {
  'pdf-tools': {
    /** The sidebar section this page stands for. */
    group: 'PDF',
    /** What the hero calls the section, and what the count is counted in. */
    label: 'PDF',
    tagline: 'Merge, split, organise, compress and convert PDFs, and edit the pages in the same window: type, draw, highlight, cover an area, move a line of text. The file stays on your device; nothing is uploaded.',
    /** Three strongest tools: the first carries the large card. */
    featured: ['merge-pdf', 'split-pdf', 'compress-pdf'],
    /** Which abstract drawing sits in the large card. */
    visual: 'pages',
    /** Tall large card beside two stacked ones. */
    layout: 'tall' as const,
    /** Long-form guide for this section, linked from the hero. */
    guide: 'guide-pdf-tools' as const,
  },
  'json-tools': {
    group: 'JSON',
    label: 'JSON',
    tagline:
      'Write, check and move JSON: format it, catch a syntax error by line and column, compare two files, and convert it to CSV, YAML or TypeScript. The file stays on your device; nothing is uploaded.',
    featured: ['json-formatter', 'json-validator', 'json-to-csv'],
    visual: 'braces',
    layout: 'tall' as const,
  },
  'text-tools': {
    group: 'Text',
    label: 'Text',
    tagline:
      'Work on the words: count them, change the case, clean the lines, make a slug, pull out the email addresses, or turn a list into SQL. The text stays on your device; nothing is uploaded.',
    featured: ['word-counter', 'case-converter', 'slug-generator'],
    visual: 'lines',
    layout: 'tall' as const,
  },
  'code-tools': {
    group: 'Code',
    label: 'Code',
    tagline:
      'Beautify code, test a regular expression against your own text, preview Markdown as you type, build a cron line from plain words, and read what a chmod mode actually allows. Everything runs in this tab; nothing is uploaded.',
    featured: ['code-beautifier', 'regex-tester', 'markdown-preview'],
    visual: 'code',
    layout: 'tall' as const,
  },
  'encode-tools': {
    group: 'Encode',
    label: 'Encode',
    tagline:
      'Move text between forms: Base64 and URL encoding, HTML entities, number bases and hashes, plus reading a JWT and converting a timestamp. The text stays on your device; nothing is uploaded.',
    featured: ['base64', 'jwt-decoder', 'hash-generator'],
    visual: 'transform',
    layout: 'tall' as const,
  },
  'formatters-tools': {
    group: 'Formatters',
    label: 'Formatters',
    tagline:
      'Lay code out to one standard: indent SQL, Python, JavaScript, Java, HTML, CSS and XML, and minify the HTML, CSS and XML that ships. The code stays on your device; nothing is uploaded.',
    featured: ['sql-formatter', 'javascript-beautifier', 'html-beautifier'],
    visual: 'indent',
    layout: 'tall' as const,
  },
  'design-tools': {
    group: 'Design',
    label: 'Design',
    tagline:
      'Choose colours and sizes that hold up: convert a colour between hex, RGB, HSL and more, build a linear or radial gradient, make a palette from one colour, check contrast against WCAG, and work out aspect ratios or px to rem. Nothing is uploaded.',
    featured: ['color-converter', 'css-gradient', 'contrast-checker'],
    visual: 'swatch',
    layout: 'tall' as const,
  },
  'audio-tools': {
    group: 'Audio',
    label: 'Audio',
    tagline:
      'Work on the sound itself: cut a clip down, fade it in and out, lift a quiet recording until its peak sits where you want, speed it up or slow it down, convert it to WAV, or draw the waveform as a picture. Files are decoded in your browser and saved as WAV; nothing is uploaded.',
    featured: ['audio-to-wav', 'trim-audio', 'audio-waveform'],
    visual: 'waveform',
    layout: 'tall' as const,
  },
  'video-tools': {
    group: 'Video',
    label: 'Video',
    tagline:
      'Turn a clip into the piece you need: a GIF at the width and frame rate you choose, a 512px square sticker from the frame you pick, a run of PNG stills at an interval, or a trimmed and compressed copy. Trim and compress replay the clip and record it, so they take as long as the part you keep; the file never leaves the tab.',
    featured: ['video-to-gif', 'trim-video', 'compress-video'],
    visual: 'film',
    layout: 'tall' as const,
  },
  'web-tools': {
    group: 'Web',
    label: 'Web',
    tagline:
      'Tags, crawler files and headers: write the meta tags, robots.txt, llms.txt, sitemap and structured data a site needs, and see the search result before you publish. The file stays on your device; nothing is uploaded.',
    featured: ['meta-tag-generator', 'robots-txt', 'json-ld'],
    visual: 'markup',
    layout: 'tall' as const,
    layoutNote: undefined,
  },
  'generate-tools': {
    group: 'Generate',
    label: 'Generate',
    tagline:
      'Make a QR code for a link or a Wi-Fi network, a strong password, a batch of UUIDs, or rows of test data. Passwords and UUIDs come from your browser’s own secure random generator, and everything is made on your device; nothing is uploaded.',
    featured: ['qr-code', 'password-generator', 'uuid-generator'],
    visual: 'generate',
    layout: 'tall' as const,
  },
  'image-tools': {
    group: 'Image',
    label: 'Image',
    tagline: 'Compress, resize and convert images in the browser. No upload, no quality guesswork, no sign-up.',
    featured: ['image-compressor', 'image-to-size', 'image-resizer'],
    visual: 'pixels',
    /** Two small cards on top, one wide card underneath with the drawing beside the text. */
    layout: 'wide' as const,
  },
} as const;

export type SectionPageId = keyof typeof SECTION_LANDINGS;

export function isSectionPage(id: string): id is SectionPageId {
  return id in SECTION_LANDINGS;
}

/** The section page for a sidebar group, when the group has one. */
export function sectionPathFor(group: string | undefined): string | undefined {
  if (!group) return undefined;
  const entry = (Object.entries(SECTION_LANDINGS) as [SectionPageId, { group: string }][]).find(([, v]) => v.group === group);
  return entry ? `/${entry[0]}/` : undefined;
}
