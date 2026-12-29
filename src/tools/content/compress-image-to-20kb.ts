import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress an image to 20 KB',
  lede: '20 KB is the signature cap on a lot of bank and exam forms, and it is a tight one: it only works if the picture is cropped to the ink before it is shrunk. This page opens already aimed at 20 KB: add the picture and get the best-looking JPG that fits, made in your browser with nothing uploaded.',
  steps: [
    { title: 'Crop to the signature, then add it', body: 'A JPG, PNG or WebP. Crop to the ink and the line it sits on before adding it: a photo of the whole page spends most of the 20 KB on the desk around the signature.' },
    { title: 'It aims at 20 KB', body: 'The limit is already set. Quality drops first; if that would look blocky, the picture is made smaller instead. For a signature that usually means a cleaner line, not a worse one.' },
    { title: 'Save it and check the floor', body: 'You see the exact size and dimensions before saving. Some forms want a minimum as well, usually 10 KB; if the result came out smaller, the signature resizer aims inside the range instead.' },
  ],
  faq: [
    { q: 'Will it still look like my signature at 20 KB?', a: 'Usually yes, and better than you would expect. A signature is thin dark strokes on mostly white paper, and white space compresses almost to nothing, so 20 KB is a lot of room for a cropped signature. What ruins it is a grey background or a shadow from photographing the paper, not the limit.' },
    { q: 'JPG or PNG for a signature?', a: 'JPG, which is what these forms expect and what this tool saves. A PNG of a scanned signature is often 60 to 150 KB because PNG keeps every pixel exactly; getting a PNG under 20 KB means shrinking it far more than a JPG would need.' },
    { q: 'Which forms ask for 20 KB?', a: 'Signature uploads on bank and exam forms are commonly capped at 20 KB, often with a 10 KB minimum as well. If your form also fixes the pixels (140 x 60 is common), the signature resizer below does pixels and the size range in one step.' },
    { q: 'My file came out under 10 KB and the form wants 10 to 20 KB. Now what?', a: 'Use the signature resizer: it aims inside the range instead of only under the ceiling, and says plainly when a picture is too small to reach the floor.' },
    { q: 'Is my signature uploaded?', a: 'No. The picture is opened, shrunk and saved inside this tab. A signature is exactly the kind of file that should not be sent to an upload site.' },
  ],
  example: {
    intro: 'What this page does to a photographed signature, in order.',
    inputLabel: 'before',
    input: 'signature.jpg - photographed on paper, desk included - over the 20 KB cap',
    outputLabel: 'after',
    output: 'best JPG quality that fits under 20 KB\nexact size and dimensions shown before saving\nphoto metadata left out',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number.',
  },
  mistakes: [
    { title: 'Sending the whole page', body: 'Crop to the signature first. Every kilobyte then goes to the ink, not the desk around it.' },
    { title: 'Photographing it on a grey desk', body: 'A phone camera exposes for the whole frame, so white paper comes out grey and the grey is what fills your 20 KB. Scan it, or photograph it flat on a white sheet in even light.' },
    { title: 'Forgetting the pixel size', body: 'Many forms fix dimensions as well as kilobytes. Check the notice; the exam resizer handles both together.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['signature-resizer', 'compress-image-to-50kb', 'image-to-size', 'exam-photo-resizer', 'guide-upload-limits'],
};

export default content;
