import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Redact a PDF',
  lede: 'Draw a box over a name, or type it to box every match, and the text under it is removed from the file, not covered up. The new PDF is then opened and checked before you can download it. Everything happens in your browser, so the document you are protecting is never uploaded.',
  steps: [
    { title: 'Open the PDF', body: 'It is read on your device. An encrypted file is refused, because it cannot be rewritten safely.' },
    { title: 'Mark what should go', body: 'Drag a box on the page, or type a name, number or address to box every place it appears. Red shows each letter that will be removed, and the list says what happens to each page. A letter that a box only touches goes whole.' },
    { title: 'Redact, read the result, download', body: 'The text is taken out and the boxes are painted black. The new file is then read back with a second PDF reader. If anything is left under a box, or anything else on the page moved, there is no download.' },
  ],
  faq: [
    { q: 'Is the text really gone, or only covered?', a: 'Gone. A PDF page is a list of drawing instructions, and this page writes a new list without the characters under your boxes. Copying, searching or opening the file in an editor finds nothing there. The black you see is painted afterwards, to show that something was removed.' },
    { q: 'How can I check the result myself?', a: 'Open the downloaded file, select everything, copy it and paste it into a text editor. Then search the file for the words you removed. The tool runs the same kind of check before it offers the file, but a document that matters deserves your own look too.' },
    { q: 'What else is taken out of the file?', a: 'The title, author and other metadata, accessibility tags, page thumbnails, attachments, scripts, leftover data from other programs and earlier saved versions, since any of them can hold a second copy of the text. Links under a box go too, and a bookmark that repeats the removed words is renamed. Without the tags, a screen reader has less to go on.' },
    { q: 'Why did a page become a picture?', a: 'Because a photo, a scan, a drawing or an unusual font lies under a box, and its contents cannot be removed one letter at a time with certainty. The page is redrawn as an image with the boxes burnt in. It is safe, but none of its text can be selected any more, and the list says so before you start.' },
    { q: 'Does it work on a scanned PDF?', a: 'Yes, as a picture. A scan has no text to remove, so the page is saved as an image with the boxes painted into it, up to 300 dots per inch. Finding a word by typing does not work on a scan; draw the boxes by hand.' },
    { q: 'When does it refuse?', a: 'When it cannot be sure. That includes encrypted files, XFA forms, a page that would have to become a picture but has form fields on it, and a file where the same words are also stored in a comment or a form field. It tells you which, and changes nothing. Flattening the PDF first solves most of these.' },
    { q: 'Can someone still guess what was removed?', a: 'Sometimes. The length of a black bar hints at the length of the word, and the sentence around it can say the rest. Box a little more than the word itself, and read what is left as a stranger would.' },
    { q: 'Is my PDF uploaded?', a: 'No. It is opened, rewritten and checked inside this browser tab. What you type to search for is not saved or sent either.' },
  ],
  example: {
    intro: 'The sample letter behind “Load example”, after typing “Maya Example” and pressing Box every match. The name in it is made up.',
    inputLabel: 'page 1, text before',
    input: 'Maya Example rented the flat at 14 Sample Street from 2021 to 2025.',
    outputLabel: 'page 1, text after',
    output: 'rented the flat at 14 Sample Street from 2021 to 2025.',
    note: 'The rest of the line stays exactly where it was. The gap is painted black, and the words are nowhere in the file.',
  },
  mistakes: [
    { title: 'Drawing a black rectangle in an editor', body: 'It hides the words on screen and leaves them in the file, where anyone can select and copy them. The same is true of a black highlight and of the white cover on the other PDF pages here.' },
    { title: 'Redacting one mention and missing the next', body: 'A name is often in the header, a footer or a later page as well. Type it to box every match, and read the note after redacting: it says where the same words are still readable.' },
    { title: 'Relying on search for every spelling', body: 'Typing finds exactly those characters. “M. Example”, a name split over two lines or one inside a photo has to be boxed by hand.' },
    { title: 'Sending the original by accident', body: 'The redacted copy is a new file with “-redacted” in its name. Your original is unchanged and still has everything in it.' },
  ],
  sources: [
    {
      title: 'PDF 1.7 specification, ISO 32000-1 (Adobe copy)',
      url: 'https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf',
      about: 'how a page draws its text, and where else a PDF can keep it',
    },
    { title: 'pdf.js', url: 'https://mozilla.github.io/pdf.js/', about: 'the second PDF reader, which checks the finished file' },
  ],
  related: ['mask-aadhaar', 'guide-redact-pdf', 'pdf-metadata', 'flatten-pdf', 'compare-pdf', 'pdf-to-text'],
};

export default content;
