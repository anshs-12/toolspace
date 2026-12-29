import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Print several PDF pages on one sheet',
  lede: 'Put two or four pages on every printed sheet, in reading order or in the order a folded booklet needs. Your browser does the layout and the file stays on your device.',
  editing: 'Pages open here ready to edit: type anywhere, draw freehand, drag a band to highlight, cover an area with white, or drag a line of text that is already on the page. A moved line is moved inside the page, so it stays text and still searches, and Put it back returns it. A white cover is paint over the page, not redaction: what is underneath stays in the file and can still be extracted.',
  steps: [
    { title: 'Drop the PDF', body: 'Read on your device; the original is never changed.' },
    { title: 'Choose the layout', body: 'Two or four pages a sheet. In order keeps the reading sequence; Booklet orders the pages so a folded stack reads correctly.' },
    { title: 'Save and print', body: 'The new PDF has one page per printed sheet. For a booklet, print double-sided and flip on the short edge.' },
  ],
  faq: [
    { q: 'What does 2-up mean?', a: 'Two pages of the document on each sheet of paper, side by side, each scaled down to fit. It halves the paper for a long document.' },
    { q: 'How do I make a booklet PDF?', a: 'Pick Booklet and print double-sided, flipping on the short edge. The pages are ordered so that when the stack is folded down the middle, the pages read 1, 2, 3 in sequence.' },
    { q: 'Will the pages be stretched?', a: 'No. Each page is scaled to fit its half or quarter of the sheet, keeping its shape, and centred. A portrait page on a landscape sheet keeps its proportions.' },
    { q: 'What about the last sheet with odd pages?', a: 'It simply holds fewer pages. For a booklet, an odd page count means the final side is blank, which is normal for folded printing.' },
    { q: 'Does it keep the text selectable?', a: 'Yes. The original pages are copied into the new document, not turned into pictures, so text stays text.' },
    { q: 'Is my file uploaded?', a: 'No. It is read and rebuilt inside the tab.' },
  ],
  example: {
    intro: 'A four-page document, two pages a sheet.',
    inputLabel: 'the layout',
    input: '2 pages a sheet · In order',
    outputLabel: 'sample-2up.pdf',
    output: 'Two sheets, each holding two pages side by side',
    note: 'Load example builds a four-page sample in the browser so you can try both layouts.',
  },
  mistakes: [
    { title: 'Printing a booklet single-sided', body: 'A booklet needs double-sided printing with the flip on the short edge, or the pages come out in the wrong order.' },
    { title: 'Expecting the paper size to change', body: 'The sheet keeps the document page size; the pages on it get smaller. Choose the paper in the print dialog.' },
    { title: 'Using 4-up for a form', body: 'At a quarter of the size, handwriting and small print get hard to read. Two up is usually the limit for anything filled in by hand.' },
  ],
  sources: [
    { title: 'pdf-lib, embedding pages', url: 'https://pdf-lib.js.org/docs/api/classes/pdfdocument', about: 'copying pages from one PDF into another' },
    { title: 'Booklet, Wikipedia', url: 'https://en.wikipedia.org/wiki/Booklet', about: 'the page order a folded booklet needs' },
  ],
  related: ['organize-pdf', 'merge-pdf', 'pdf-page-counter'],
};

export default content;
