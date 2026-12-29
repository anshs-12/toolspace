import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Change a PDF\'s metadata',
  lede: 'See the title, author, subject, keywords, creator and producer a PDF carries, change them, or clear them all before you send the file on. It all runs in your browser.',
  steps: [
    { title: 'Drop the PDF', body: 'One file, read on your device. Nothing is uploaded, and a password-protected file is refused rather than half-read.' },
    { title: 'Edit the fields', body: 'The six fields a reader shows under Properties are filled in from the file. Change what you like, or press Remove all to blank every one of them.' },
    { title: 'Save the PDF', body: 'One click builds a new file named after the original with "-metadata" added. The pages are untouched; only the document properties change.' },
  ],
  faq: [
    { q: 'How do I change the title or author of a PDF?', a: 'Drop the file, edit the Title or Author box, and save. The new values are written into the document properties, which is what a reader, a search engine or a file listing shows.' },
    { q: 'How do I remove metadata from a PDF?', a: 'Press Remove all and save. Every field is blanked, and the file\'s XMP block, which is a second copy of the same information that some readers prefer, is deleted rather than blanked, so the old values are gone from the file.' },
    { q: 'Are my files uploaded?', a: 'No. The PDF is read and rebuilt inside this browser tab, with the PDF library shipped as part of the page. There is no upload step and nothing is kept.' },
    { q: 'Does this remove what a scanner put in?', a: 'The six document fields, yes. Text a scanner typed onto the page is part of the page and stays, and so does anything hidden in the page content. Clearing the properties is about the document, not the pages.' },
    { q: 'What is the XMP block?', a: 'A second copy of the document\'s properties, written in XML, that sits beside the classic fields. Readers that trust it show it in preference, so an edit that left it alone could look like it did nothing. Saving here drops it, so the fields you set are what a reader shows.' },
    { q: 'Will the file still open the same way?', a: 'Yes. The pages, the bookmarks and the links are not touched. Only the document properties change, and the producer already in the file is kept unless you change it.' },
  ],
  example: {
    intro: 'A file whose properties are cleared before it goes to a client.',
    inputLabel: 'the fields',
    input: 'Title: (cleared) · Author: (cleared) · Subject: (cleared) · Keywords: (cleared)',
    outputLabel: 'report-metadata.pdf',
    output: 'The same pages, with empty document properties and no XMP block left in the file',
    note: 'The Load example button builds a 3-page sample PDF in the browser so you can try it.',
  },
  mistakes: [
    { title: 'Expecting a scanned name to disappear', body: 'The properties are a small header about the document. A name typed into the page, or text baked into a scan, is part of the page and stays after the properties are cleared.' },
    { title: 'Leaving the keywords as a sentence', body: 'Keywords are a list. Separate them with commas and keep them short, or a search engine reads the whole line as one phrase.' },
    { title: 'Setting a title to the file name', body: 'The title is what a reader shows in its window and in a search result, so write it as a title, not as report-final-v3.pdf.' },
    { title: 'Expecting the original to change', body: 'The tool downloads a new file with "-metadata" added to the name. Save it over the original yourself if that is what you want.' },
  ],
  sources: [
    {
      title: 'PDF 1.7 specification, ISO 32000-1 (Adobe copy)',
      url: 'https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf',
      about: 'the document information dictionary and the metadata stream',
    },
    { title: 'XMP specification part 1 (ISO 16684-1), Adobe copy', url: 'https://github.com/adobe/XMP-Toolkit-SDK/blob/main/docs/XMPSpecificationPart1.pdf', about: 'the XML block that duplicates the document properties' },
    { title: 'pdf-lib documentation', url: 'https://pdf-lib.js.org/', about: 'the library that reads and writes the document properties' },
  ],
  related: ['crop-pdf', 'watermark-pdf', 'delete-pdf-pages'],
};

export default content;
