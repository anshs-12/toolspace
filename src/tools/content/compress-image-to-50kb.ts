import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress an image to 50 KB',
  lede: '50 KB is the photo cap on exam and job forms, and it is generous enough to keep a face sharp if the photo is cropped to the head first. This page opens already aimed at 50 KB: add the picture and get the best-looking JPG that fits, made in your browser with nothing uploaded.',
  steps: [
    { title: 'Crop to head and shoulders, then add it', body: 'A JPG, PNG or WebP. Leave a little space above the head and cut the body at the shoulders, which is the framing these forms ask for anyway. A full phone photo spends most of its 50 KB on a background nobody looks at.' },
    { title: 'It aims at 50 KB', body: 'The limit is already set. Quality drops first, and at this size it rarely has to drop far: a cropped portrait usually fits well before the picture needs shrinking.' },
    { title: 'Save it and check the floor', body: 'The exact size and dimensions are shown before saving. Many forms also want a minimum, usually 20 KB, and a fixed pixel size (200 x 230 is common); the exam photo resizer below handles pixels and the range together.' },
  ],
  faq: [
    { q: 'Will a 50 KB photo still be sharp enough?', a: 'Yes, if it is cropped to the head and shoulders. At 200 x 230 pixels the face is only a couple of hundred pixels across, and 50 KB is plenty of data for that. What goes wrong is not the limit but the order: shrinking a twelve-megapixel phone photo down to 50 KB without cropping spends most of the file on background, and the face goes soft.' },
    { q: 'Crop first or shrink first?', a: 'Crop first, always. Cropping decides where the pixels go; shrinking only decides how many of them there are. A face cropped to a third of the frame then saved at 50 KB looks sharper than the same photo at 50 KB left full frame.' },
    { q: 'Which forms ask for 50 KB?', a: 'Photo uploads on exam and bank forms are commonly capped at 50 KB, often with a 20 KB minimum as well. If your form also fixes the pixels (200 x 230 is common), the exam photo resizer below does pixels and the size range in one step.' },
    { q: 'My file came out under 20 KB and the form wants 20 to 50 KB. Now what?', a: 'Use the exam photo resizer: it aims inside the range instead of only under the ceiling, and says plainly when a picture is too small to reach the floor.' },
    { q: 'Does the background matter at 50 KB?', a: 'It matters more than the file size. These forms are usually checked by a person against your other documents, and a plain light background with even lighting reads better than a busy one, whatever the kilobytes. A patterned wall also costs more of the 50 KB than a plain wall does.' },
    { q: 'Is my photo uploaded?', a: 'No. The picture is opened, shrunk and saved inside this tab. An ID photo is exactly the kind of file that should not be sent to an upload site.' },
    { q: 'फोटो को 50 KB से छोटा कैसे करें?', a: 'अपनी फोटो ऊपर डालें, यह टूल उसे 50 KB के अंदर करके JPG देगा। परीक्षा फॉर्म में फोटो की सीमा अक्सर 50 KB होती है।' },
  ],
  example: {
    intro: 'What this page does to a phone portrait, in order.',
    inputLabel: 'before',
    input: 'photo.jpg - 12 megapixels, whole room in frame - over the 50 KB cap',
    outputLabel: 'after',
    output: 'cropped to head and shoulders first\nbest JPG quality that fits under 50 KB\nexact size and dimensions shown before saving',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number.',
  },
  mistakes: [
    { title: 'Sending the full frame', body: 'Crop to the face first. Every kilobyte then goes to the part the form looks at.' },
    { title: 'Retaking instead of resizing', body: 'A photo that already shows your face clearly does not need to be retaken because the file is 300 KB. Crop it and let the tool bring it under 50 KB.' },
    { title: 'Forgetting the pixel size', body: 'Many forms fix dimensions as well as kilobytes. Check the notice; the exam resizer handles both together.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['passport-photo', 'exam-photo-resizer', 'compress-image-to-20kb', 'image-to-size', 'signature-resizer', 'guide-upload-limits'],
};

export default content;
