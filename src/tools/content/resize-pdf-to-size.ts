import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Get a PDF under a size limit',
  lede: 'Portals ask for files under 500 KB or 2 MB. This tries lower and lower picture settings until the file fits, and tells you plainly when it cannot.',
  steps: [
    { title: 'Drop the PDF', body: 'Its size is read on your device.' },
    { title: 'Type the limit', body: 'Pick 100 KB, 200 KB, 500 KB, 1 MB or 2 MB, or type any size. The tool then redraws the pages at a series of lower resolutions and stops at the first that fits.' },
    { title: 'Save it', body: 'The copy is saved with "-small" added, and the status line says which setting worked, or that even the smallest did not fit.' },
  ],
  faq: [
    { q: 'How does it hit a size?', a: 'By redrawing every page as a picture at lower resolution and quality, trying stronger settings until the file fits. It stops as soon as the limit is met, so it uses the best-looking setting that works.' },
    { q: 'What do I lose?', a: 'The text stops being selectable and searchable, and links and form fields go, because the pages become pictures. That is fine for an upload portal that only reads the pages, and wrong for a form someone has to fill in.' },
    { q: 'What if it cannot get small enough?', a: 'A file that is mostly text does not shrink this way: a picture of text is heavier than the text. The tool says so instead of handing back a file that still breaks the limit.' },
    { q: 'Is my file uploaded?', a: 'No. Every attempt happens inside the tab.' },
  ],
  example: {
    intro: 'The two-page scan behind “Load example”, 1.3 MB, at three limits.',
    inputLabel: 'before',
    input: 'scan-example.pdf · 2 pages · 1.3 MB',
    outputLabel: 'after',
    output: 'under 500 KB: 464 KB · 150 dpi · quality 70\nunder 200 KB: 116 KB · 120 dpi · quality 50\nunder 100 KB:  61 KB · 100 dpi · quality 40',
    note: 'Measured in Chrome 159. Other browsers save pictures differently, so the sizes and settings there will not be the same.',
  },
  mistakes: [
    { title: 'Using it on a form', body: 'Fields and links do not survive. Use compress or extract pages if the document has to stay interactive.' },
    { title: 'Asking for 50 KB', body: 'Under a certain size the pages are barely readable. If a portal accepts a smaller file but shows it to a person, a lower limit is a worse document.' },
    { title: 'Assuming it always fits', body: 'Text-only PDFs often cannot reach a small limit this way. The tool says when it failed rather than pretending.' },
  ],
  sources: [
    { title: 'pdf.js, Mozilla', url: 'https://mozilla.github.io/pdf.js/', about: 'drawing each page before it is re-encoded' },
    { title: 'JPEG, Wikipedia', url: 'https://en.wikipedia.org/wiki/JPEG', about: 'what the quality setting actually changes' },
  ],
  related: ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'guide-upload-limits', 'compress-pdf', 'grayscale-pdf', 'split-pdf'],
};

export default content;
