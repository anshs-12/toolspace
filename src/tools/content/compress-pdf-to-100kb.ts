import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress a PDF to 100 KB',
  lede: '100 KB is the tightest cap these forms use, and it is usually room for one scanned page, not five. This page opens already aimed at 100 KB: drop the PDF, it redraws the pages at lower picture settings until the file fits, and your document never leaves your device.',
  steps: [
    { title: 'Drop the PDF, one page at a time if you can', body: 'Marksheet, certificate or ID scan. It is read on your device, not uploaded. If the form asks for one certificate, extract that page first: every extra page spends part of the same 100 KB.' },
    { title: 'It aims at 100 KB', body: 'The limit is already set. The tool tries picture settings from best-looking down and stops at the first one under 100 KB, so you get the sharpest file that fits rather than the smallest one it can make.' },
    { title: 'Read it before you upload it', body: 'Open the saved copy and read the smallest line on it: a roll number, a date, a seal. At this size small print softens first. If the file cannot fit, the tool says so instead of handing back something over the limit.' },
  ],
  faq: [
    { q: 'How many pages fit in 100 KB?', a: 'Usually one. A page of black text on white, scanned at around 150 dpi and saved as grayscale, typically lands between 40 and 90 KB. A second page doubles that, and a page carrying a photograph or a colour seal can use the whole 100 KB by itself. If your file has more than one page, decide which page the form actually wants before compressing.' },
    { q: 'Which forms ask for a PDF under 100 KB?', a: 'Many Indian government and bank forms: SSC and IBPS document uploads, UPSC certificates and National Scholarship Portal documents commonly cap files around 100 KB. Your notice is the authority; if it says 200 KB instead, the sibling page for 200 KB is linked below.' },
    { q: 'Can I keep it in colour?', a: 'Sometimes, but colour costs space. A colour page carries three times the picture data of a grayscale one, and on a 100 KB budget that is usually the difference between fitting and not. If the notice does not ask for colour, convert to grayscale first and compress second.' },
    { q: 'Will the text stay readable?', a: 'One scanned page at 100 KB usually stays readable; small print softens first, and a coloured seal or a signature can smear. The safe test is not the file size but the file: open the saved copy at 100 percent and read the smallest line on it before you upload.' },
    { q: 'My PDF is still over 100 KB. What now?', a: 'Fewer pages, a grayscale scan, or a lower-resolution rescan all help, in that order. A text-only PDF may not shrink this way at all, because a picture of text is heavier than the text was; the tool tells you when it failed instead of handing back a file that still breaks the limit. For a stubborn file, split it into single pages and upload only the one the form asks for.' },
    { q: 'The portal rejected my e-Aadhaar PDF. Why?', a: 'The downloaded e-Aadhaar is password-protected, and portals refuse protected files. Open it with its password (first four letters of your name in capitals, then your birth year) and save an unprotected copy first, or upload a scan instead.' },
    { q: 'PDF को 100 KB से छोटा कैसे करें?', a: 'अपनी PDF ऊपर डालें, यह टूल उसे 100 KB के अंदर compress करके देगा। SSC, UPSC और IBPS जैसे फॉर्म में अक्सर 100 KB की सीमा होती है। फाइल अपलोड नहीं होती।' },
  ],
  example: {
    intro: 'What this page does to a single scanned certificate, in the order it tries.',
    inputLabel: 'before',
    input: 'marksheet-scan.pdf - 1 page, colour - over the 100 KB cap',
    outputLabel: 'after',
    output: 'pages redrawn as pictures, best setting first\nfirst setting under 100 KB wins\ntext no longer selectable; check legibility before uploading',
    note: 'Exact output size depends on the scan and the browser; the status line on the tool reports the real number.',
  },
  mistakes: [
    { title: 'Sending the whole bundle', body: 'If the form asks for one certificate, extract that page first. Every extra page spends part of the same 100 KB, and a five-page file rarely fits at all.' },
    { title: 'Scanning at 600 dpi in colour', body: 'A 600 dpi colour scan of one page can be several megabytes before anything is done to it. For a document someone will read on screen, 150 to 200 dpi in grayscale is enough, and it starts you far closer to the cap.' },
    { title: 'Not reading the result', body: 'A file can fit and still be useless if the seal or roll number blurred. Open the saved copy before submitting.' },
    { title: 'Using it on a fillable form', body: 'Form fields and links do not survive being redrawn as pictures. Keep the original for anything someone must fill in.' },
  ],
  sources: [
    { title: 'pdf.js, Mozilla', url: 'https://mozilla.github.io/pdf.js/', about: 'drawing each page before it is re-encoded' },
  ],
  related: ['compress-pdf-to-200kb', 'resize-pdf-to-size', 'guide-upload-limits', 'split-pdf', 'grayscale-pdf'],
};

export default content;
