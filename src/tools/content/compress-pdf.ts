import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress a PDF',
  lede: 'Make a heavy scan or photo-heavy PDF smaller by redrawing each page as a picture at the resolution and quality you choose. A PDF that is mostly text usually gets bigger this way, and the page says so before you save.',
  editing: 'The page can be edited first: type, draw, highlight, cover an area with white, or drag a line of text. Whatever you change is then redrawn, so the saved file is a picture and its text cannot be selected. A white cover is paint over the page, not redaction.',
  steps: [
    { title: 'Drop the PDF', body: 'Any PDF your browser can open, scanned or not. It is read on your device, and the original is never changed.' },
    { title: 'Pick resolution and quality', body: 'Lower resolution and lower quality mean a smaller file. 96 dpi at balanced quality is a good first try; 72 dpi suits pages meant for a screen.' },
    { title: 'Compare and save', body: 'The line under the controls says what the original weighed and what the rebuilt file weighs. If it did not get smaller, keep the original; the tool tells you when that happens.' },
  ],
  faq: [
    { q: 'How does this make a PDF smaller?', a: 'Each page is drawn again as a JPEG at the resolution you pick, and those pictures are put back into a new PDF of the same page size. Photos and scans shrink a lot because a JPEG stores them far more tightly than the original embedded images.' },
    { q: 'What do I lose?', a: 'The text stops being selectable, searchable and copyable, because it is now part of a picture. Links, form fields, bookmarks and the original embedded fonts go too. If people need to search or fill in the file, do not compress it this way.' },
    { q: 'Will every file get smaller?', a: 'No. A file that is already lean, or one that is mostly text, comes out larger: a six-page text-only PDF of 6 KB became about 1.2 MB at 150 dpi in testing, because a picture of a page of text is much heavier than the text. The tool shows both sizes before you save, and says plainly when the rebuild did not help.' },
    { q: 'Which resolution should I use?', a: '150 dpi is normal print quality, 200 dpi is for small print, and 100 dpi is fine for reading on a screen. Lower means smaller and softer.' },
    { q: 'Does it change the page size?', a: 'No. Each page keeps its own dimensions in points; only what is printed on it changes.' },
    { q: 'Is my file uploaded?', a: 'No. The PDF is read, drawn and rebuilt inside the tab. Nothing is sent or stored.' },
  ],
  example: {
    intro: 'The three-page sample, redrawn at 150 dpi and quality 60.',
    inputLabel: 'the settings',
    input: '150 dpi · quality 60',
    outputLabel: 'sample-compressed.pdf',
    output: 'The same three pages as JPEGs, with the before and after sizes shown side by side',
    note: 'Load example builds the sample PDF in the browser, so you can see the trade before using your own file.',
  },
  mistakes: [
    { title: 'Compressing a file people must fill in', body: 'Form fields and links do not survive the rebuild. Use the original for anything interactive.' },
    { title: 'Going straight to 100 dpi for print', body: 'Text printed at 100 dpi looks soft. If the file is going on paper, 150 dpi is the sensible floor.' },
    { title: 'Assuming smaller is always better', body: 'The tool reports when the rebuilt file is bigger, which is common for text-heavy PDFs and for files that were already efficient. Saving that copy only loses the text.' },
  ],
  sources: [
    { title: 'PDF reference, Adobe', url: 'https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf', about: 'how images and text are stored inside a PDF' },
    { title: 'pdf.js, Mozilla', url: 'https://mozilla.github.io/pdf.js/', about: 'the renderer that draws each page in the browser' },
  ],
  related: ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'resize-pdf-to-size', 'pdf-to-image', 'resize-pdf', 'grayscale-pdf'],
};

export default content;
