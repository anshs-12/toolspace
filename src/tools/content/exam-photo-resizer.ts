import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Exam photo and signature resizer',
  lede: 'Bank and exam forms want exact pixels and a file size inside a range: photo 200 x 230 at 20 to 50 KB, signature 140 x 60 at 10 to 20 KB. Pick the preset, add the picture, and get a JPG that fits both, made in your browser.',
  steps: [
    { title: 'Pick the preset', body: 'Exam photo, signature, thumb impression, declaration or passport size. If your notice gives different numbers, Custom takes any pixels and range.' },
    { title: 'Add the picture', body: 'It is centre-cropped to the shape, never stretched, and a signature on paper is cleaned up: paper whitened, ink darkened.' },
    { title: 'Save the JPG', body: 'Quality is searched until the file sits inside the range, and the checklist confirms pixels, size and that metadata was left out.' },
  ],
  faq: [
    { q: 'What size photo do IBPS and bank forms ask for?', a: 'The common specification is 200 x 230 pixels and 20 to 50 KB for the photo, 140 x 60 pixels and 10 to 20 KB for the signature. Notices change, so check yours; the Custom preset takes whatever numbers it gives.' },
    { q: 'Why was my photo rejected for being too small?', a: 'Forms enforce a minimum as well as a maximum. A photo compressed under 20 KB fails a 20 to 50 KB rule just as firmly as one over 50 KB. This tool aims inside the range instead of only under the ceiling.' },
    { q: 'Is my photo uploaded?', a: 'No. The picture is cropped, resized and saved inside this tab, and the saved JPG carries no EXIF or GPS metadata. An ID photo should not be sent to an upload site to be resized.' },
    { q: 'JPG or PNG?', a: 'JPG, which is what these forms ask for. A PNG you add is converted, with transparent areas turned white.' },
    { q: 'It says my picture cannot reach the minimum size. Why?', a: 'A small or blurry original at exact pixels may not contain enough detail to reach 20 KB even at top quality. Start from a sharper, larger photo. The tool says this plainly rather than padding the file with junk bytes.' },
  ],
  example: {
    intro: 'The exam photo preset applied to a phone photo.',
    inputLabel: 'before',
    input: 'phone photo - any size - several MB',
    outputLabel: 'after',
    output: '200 x 230 px, centre-cropped\nJPG inside 20 to 50 KB\nno EXIF or GPS metadata',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number and whether it is in range.',
  },
  mistakes: [
    { title: 'Stretching instead of cropping', body: 'Squashing a photo to 200 x 230 distorts the face and can fail verification. This tool crops the centre to the shape, so frame your face in the middle.' },
    { title: 'Only checking the maximum', body: 'Under the minimum is also a rejection. Check both ends of the range in your notice.' },
    { title: 'A busy background', body: 'Detail behind you spends kilobytes and can push quality down. A plain wall photographs and compresses better.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['passport-photo', 'signature-resizer', 'compress-image-to-50kb', 'mask-aadhaar', 'id-card-front-back', 'guide-upload-limits'],
};

export default content;
