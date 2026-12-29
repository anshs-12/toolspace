import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress an image to 20 KB',
  lede: 'Signature uploads are commonly capped at 20 KB. This page opens already aimed at 20 KB: add the picture and get the best-looking JPG that fits, made in your browser with nothing uploaded.',
  steps: [
    { title: 'Add the picture', body: 'A JPG, PNG or WebP. It is opened in this tab, not uploaded.' },
    { title: 'It aims at 20 KB', body: 'The limit is already set. Quality drops first; if that would look blocky, the picture is made smaller instead.' },
    { title: 'Save it', body: 'You see the exact size and dimensions before saving, so you know it fits the form.' },
  ],
  faq: [
    { q: 'Which forms ask for 20 KB?', a: 'Signature uploads on bank and exam forms are commonly capped at 20 KB, often with a 10 KB minimum as well. If your form also fixes the pixels (140 x 60 is common), the signature resizer below does pixels and the size range in one step.' },
    { q: 'How much quality is lost at 20 KB?', a: 'For a signature or a small photo, very little that matters: the tool keeps the highest quality it finds under the limit. A detailed full-size photo will soften or shrink.' },
    { q: 'My file came out under 10 KB and the form wants 10 to 20 KB. Now what?', a: 'Use the signature resizer: it aims inside the range instead of only under the ceiling, and says plainly when a picture is too small to reach the floor.' },
    { q: 'Is my signature uploaded?', a: 'No. The picture is opened, shrunk and saved inside this tab. A signature is exactly the kind of file that should not be sent to an upload site.' },
  ],
  example: {
    intro: 'What this page does, in order.',
    inputLabel: 'before',
    input: 'signature.jpg - photographed on paper - over the 20 KB cap',
    outputLabel: 'after',
    output: 'best JPG quality that fits under 20 KB\nexact size and dimensions shown before saving\nphoto metadata left out',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number.',
  },
  mistakes: [
    { title: 'Sending the whole page', body: 'Crop to the signature first. Every kilobyte then goes to the ink, not the desk around it.' },
    { title: 'Forgetting the pixel size', body: 'Many forms fix dimensions as well as kilobytes. Check the notice; the exam resizer handles both together.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['signature-resizer', 'compress-image-to-50kb', 'image-to-size', 'exam-photo-resizer', 'guide-upload-limits'],
};

export default content;
