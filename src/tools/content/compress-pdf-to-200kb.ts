import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress a PDF to 200 KB',
  lede: '200 KB is room for two or three scanned pages, which is why bank, state PSC and university forms tend to use it: a marksheet plus a certificate can still fit. This page opens already aimed at 200 KB, so you keep more detail than the 100 KB page would leave you, and nothing is uploaded.',
  steps: [
    { title: 'Drop the PDF', body: 'Marksheet, certificate or ID scan. It is read on your device, not uploaded. Two or three pages is the usual shape at this size; a bundle of annexures is not.' },
    { title: 'It aims at 200 KB', body: 'The limit is already set. The tool tries picture settings from best-looking down and stops at the first one under 200 KB, so the text stays as sharp as the cap allows.' },
    { title: 'Check the pages the form wants', body: 'Read every page you are about to submit, not just the first: at 200 KB the later pages are the ones that soften. If the file cannot fit, the tool says so plainly.' },
  ],
  faq: [
    { q: 'How many pages fit in 200 KB?', a: 'Two or three pages of black text on white, scanned at around 150 dpi and saved as grayscale, typically fit inside 200 KB. A page carrying a photograph or a colour seal can take a third to a half of it on its own, so a colour scan of two pages often does not fit until you convert it to grayscale.' },
    { q: 'Which forms ask for a PDF under 200 KB?', a: 'IBPS uploads, state PSC applications and many university portals cap documents around 200 KB. Your notice is the authority; if it says 100 KB instead, the sibling page for 100 KB is linked below.' },
    { q: 'Should I just use the 100 KB page to be safe?', a: 'No. Aiming at 100 KB when the form allows 200 throws away detail you did not need to lose, and small print is the first thing to go. Match the page to the notice: the 100 KB page for a 100 KB cap, this one for 200 KB. A file under the cap is accepted either way, but only one of them keeps the document readable.' },
    { q: 'Will the text stay readable?', a: 'At 200 KB a few scanned pages usually stay readable, including small print that 100 KB would soften. A long document still will not: past three pages, split it or remove the pages the form does not ask for before compressing.' },
    { q: 'My PDF is still over 200 KB. What now?', a: 'Drop the pages the form did not ask for, convert colour to grayscale, or rescan at a lower resolution, in that order. A text-only PDF may not shrink this way at all, because a picture of text is heavier than the text was; the tool tells you when it failed rather than handing back a file that still breaks the limit.' },
    { q: 'The portal rejected my e-Aadhaar PDF. Why?', a: 'The downloaded e-Aadhaar is password-protected, and portals refuse protected files. Open it with its password (first four letters of your name in capitals, then your birth year) and save an unprotected copy first, or upload a scan instead.' },
    { q: 'PDF को 200 KB से छोटा कैसे करें?', a: 'अपनी PDF ऊपर डालें, यह टूल उसे 200 KB के अंदर compress करके देगा। कई सरकारी फॉर्म में दस्तावेज़ की सीमा 200 KB होती है। फाइल अपलोड नहीं होती।' },
  ],
  example: {
    intro: 'What this page does to a two-page document, in the order it tries.',
    inputLabel: 'before',
    input: 'marksheet-and-certificate.pdf - 2 pages, colour - over the 200 KB cap',
    outputLabel: 'after',
    output: 'pages redrawn as pictures, best setting first\nfirst setting under 200 KB wins\nboth pages kept; text no longer selectable',
    note: 'Exact output size depends on the scan and the browser; the status line on the tool reports the real number.',
  },
  mistakes: [
    { title: 'Adding annexures nobody asked for', body: 'At 200 KB a third page is affordable and a fifth is not. Read the notice: if it lists one certificate, submit one certificate, and the file fits without any quality loss at all.' },
    { title: 'Compressing when the file only needed splitting', body: 'If the portal accepts several uploads, two files of 180 KB each beat one squeezed file where the seal has gone soft. Split first, compress second.' },
    { title: 'Trusting the portal to tell you it is too big', body: 'Some portals reject the upload without saying why, and a file that is 210 KB looks identical to one that is 190 KB in a file browser. Check the size on the tool before uploading, not after.' },
    { title: 'Using it on a fillable form', body: 'Form fields and links do not survive being redrawn as pictures. Keep the original for anything someone must fill in.' },
  ],
  sources: [
    { title: 'pdf.js, Mozilla', url: 'https://mozilla.github.io/pdf.js/', about: 'drawing each page before it is re-encoded' },
  ],
  related: ['compress-pdf-to-100kb', 'resize-pdf-to-size', 'guide-upload-limits', 'split-pdf', 'grayscale-pdf'],
};

export default content;
