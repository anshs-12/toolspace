import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress a PDF to 100 KB',
  lede: 'SSC, UPSC, IBPS and scholarship forms cap documents at 100 KB. This page opens already aimed at 100 KB: drop the PDF, it redraws the pages at lower picture settings until the file fits, and your document never leaves your device.',
  steps: [
    { title: 'Drop the PDF', body: 'Marksheet, certificate or ID scan. It is read on your device, not uploaded.' },
    { title: 'It aims at 100 KB', body: 'The limit is already set. The tool tries picture settings from best-looking down and stops at the first one under 100 KB.' },
    { title: 'Check it, then save', body: 'Read the result before you upload it to the portal: names, dates and seals must stay legible. If it cannot fit, it says so plainly.' },
  ],
  faq: [
    { q: 'Which forms ask for a PDF under 100 KB?', a: 'Many Indian government and bank forms: SSC and IBPS document uploads, UPSC certificates and National Scholarship Portal documents commonly cap files around 100 KB. Your notice is the authority; if it says 200 KB instead, the sibling page for 200 KB is linked below.' },
    { q: 'Will the text stay readable?', a: 'Pages are redrawn as pictures, so small print softens. At 100 KB a one or two page scan usually stays readable; a long document will not. Split it, or remove pages the form does not ask for, before compressing.' },
    { q: 'Is it safe for Aadhaar or a marksheet?', a: 'The file is opened, shrunk and saved inside this tab; nothing is uploaded. That is the point of doing it here instead of on an upload site. Mask the first eight digits of an Aadhaar number before sharing it anywhere the full number is not required.' },
    { q: 'My PDF is still over 100 KB. What now?', a: 'Fewer pages, a grayscale scan, or a lower-resolution rescan all help. A text-only PDF may not shrink this way at all, because a picture of text is heavier than the text; the tool tells you when it failed instead of handing back a file that still breaks the limit.' },
    { q: 'The portal rejected my e-Aadhaar PDF. Why?', a: 'The downloaded e-Aadhaar is password-protected, and portals refuse protected files. Open it with its password (first four letters of your name in capitals, then your birth year) and save an unprotected copy first, or upload a scan instead.' },
  ],
  example: {
    intro: 'What this page does to a two-page scan, in the order it tries.',
    inputLabel: 'before',
    input: 'marksheet-scan.pdf - 2 pages - over the 100 KB cap',
    outputLabel: 'after',
    output: 'pages redrawn as pictures, best setting first\nfirst setting under 100 KB wins\ntext no longer selectable; check legibility before uploading',
    note: 'Exact output size depends on the scan and the browser; the status line on the tool reports the real number.',
  },
  mistakes: [
    { title: 'Compressing the whole file', body: 'If the form asks for one certificate, extract that page first. Every extra page spends part of the 100 KB.' },
    { title: 'Not reading the result', body: 'A file can fit and still be useless if the seal or roll number blurred. Open the saved copy before submitting.' },
    { title: 'Using it on a fillable form', body: 'Form fields and links do not survive being redrawn as pictures. Keep the original for anything someone must fill in.' },
  ],
  sources: [
    { title: 'pdf.js, Mozilla', url: 'https://mozilla.github.io/pdf.js/', about: 'drawing each page before it is re-encoded' },
  ],
  related: ['compress-pdf-to-200kb', 'resize-pdf-to-size', 'guide-upload-limits', 'split-pdf', 'grayscale-pdf'],
};

export default content;
