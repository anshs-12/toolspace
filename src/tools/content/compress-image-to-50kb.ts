import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress an image to 50 KB',
  lede: 'Exam and job-form photos are commonly capped at 50 KB, often with a 20 KB minimum. This page opens already aimed at 50 KB: add the picture and get the best-looking JPG that fits, made in your browser with nothing uploaded.',
  steps: [
    { title: 'Add the picture', body: 'A JPG, PNG or WebP. It is opened in this tab, not uploaded.' },
    { title: 'It aims at 50 KB', body: 'The limit is already set. Quality drops first; if that would look blocky, the picture is made smaller instead.' },
    { title: 'Save it', body: 'You see the exact size and dimensions before saving, so you know it fits the form.' },
  ],
  faq: [
    { q: 'Which forms ask for 50 KB?', a: 'Photo uploads on exam and bank forms are commonly capped at 50 KB, often with a 20 KB minimum as well. If your form also fixes the pixels (200 x 230 is common), the exam photo resizer below does pixels and the size range in one step.' },
    { q: 'How much quality is lost at 50 KB?', a: 'For a passport-style photo, very little that matters: the tool keeps the highest quality it finds under the limit. A detailed full-size photo will soften or shrink.' },
    { q: 'My file came out under 20 KB and the form wants 20 to 50 KB. Now what?', a: 'Use the exam photo resizer: it aims inside the range instead of only under the ceiling, and says plainly when a picture is too small to reach the floor.' },
    { q: 'Is my photo uploaded?', a: 'No. The picture is opened, shrunk and saved inside this tab. An ID photo is exactly the kind of file that should not be sent to an upload site.' },
  ],
  example: {
    intro: 'What this page does, in order.',
    inputLabel: 'before',
    input: 'photo.jpg - phone photo - over the 50 KB cap',
    outputLabel: 'after',
    output: 'best JPG quality that fits under 50 KB\nexact size and dimensions shown before saving\nphoto metadata left out',
    note: 'Exact output size depends on the picture and the browser; the tool reports the real number.',
  },
  mistakes: [
    { title: 'Sending the whole page', body: 'Crop to the face first. Every kilobyte then goes to the part the form looks at.' },
    { title: 'Forgetting the pixel size', body: 'Many forms fix dimensions as well as kilobytes. Check the notice; the exam resizer handles both together.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
  ],
  related: ['passport-photo', 'exam-photo-resizer', 'compress-image-to-20kb', 'image-to-size', 'signature-resizer', 'guide-upload-limits'],
};

export default content;
