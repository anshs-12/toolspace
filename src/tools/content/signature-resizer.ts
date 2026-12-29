import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Signature resizer for exam forms',
  lede: 'Crop a signature photographed on paper to 140 x 60 pixels and 10 to 20 KB, the size bank and exam forms commonly ask for. The paper is whitened, the ink darkened, and nothing is uploaded.',
  steps: [
    { title: 'Add the signature', body: 'A photo or scan of your signature on plain paper, JPG, PNG or WebP. It stays on your device.' },
    { title: 'It crops and cleans', body: 'Centre-cropped to 140 x 60 without stretching, paper whitened and ink darkened so it reads like a scan.' },
    { title: 'Save the JPG', body: 'Quality is searched until the file sits inside 10 to 20 KB, and the checklist confirms it before you save.' },
  ],
  faq: [
    { q: 'What signature size do SSC and IBPS forms ask for?', a: 'The common specification is 140 x 60 pixels and 10 to 20 KB. Notices change, so check yours; the exam resizer Custom preset takes any numbers.' },
    { q: 'Black ink or blue ink?', a: 'Black on white paper photographs and compresses best, and most notices ask for black. Sign the way you sign on paper documents; a signature that does not match your usual one causes trouble later.' },
    { q: 'Why do forms reject signatures in capital letters?', a: 'Several notices say a signature in capital letters will not be accepted, because it is not a running signature. Sign normally, in your usual hand.' },
    { q: 'My signature file is under 10 KB. Is that a problem?', a: 'Yes, where the notice sets a 10 KB minimum: too small is rejected like too big. This tool aims inside the range and says plainly when a picture cannot reach the floor.' },
    { q: 'Is my signature uploaded?', a: 'No. It is cropped, cleaned and saved inside this tab, with no metadata in the saved JPG. A signature is the last file that should go to an upload site.' },
  ],
  example: {
    intro: 'The signature preset applied to a phone photo of a signature on paper.',
    inputLabel: 'before',
    input: 'signature photo - grey paper, shadows - several MB',
    outputLabel: 'after',
    output: '140 x 60 px, centre-cropped\npaper white, ink dark\nJPG inside 10 to 20 KB',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number and whether it is in range.',
  },
  mistakes: [
    { title: 'Signing too small on the page', body: 'Fill the width of the frame. A tiny signature cropped to 140 x 60 turns faint and may not reach the 10 KB floor.' },
    { title: 'Lined or coloured paper', body: 'Lines survive the cleanup and look like part of the signature. Plain white paper, even light, no shadow across the ink.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['exam-photo-resizer', 'passport-photo', 'compress-image-to-20kb', 'image-to-size', 'guide-upload-limits'],
};

export default content;
