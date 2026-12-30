import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Passport size photo maker, 35 x 45 mm',
  lede: 'Turn any picture into a 35 x 45 mm passport-size photo, cropped to shape and saved inside the 20 to 50 KB range forms ask for, plus a printable A4 or 4x6 sheet with cut lines. Made in your browser; nothing is uploaded.',
  privacyProof: true,
  steps: [
    { title: 'Add a picture', body: 'Face centred against a plain, light background. A phone photo against a wall works; a busy background is the usual reason for rejection.' },
    { title: 'Frame it', body: 'Zoom and shift until head and shoulders sit inside the 35:45 shape. The picture is cropped, never stretched.' },
    { title: 'Save or print', body: 'Save the JPG for an online form, or the print sheet PDF and print it at 100% (actual size), then cut on the lines.' },
  ],
  faq: [
    { q: 'What is the passport photo size in India?', a: '35 x 45 mm, which is 413 x 531 pixels at 300 dpi. Online forms commonly also want the file between 20 and 50 KB, which is the range this tool saves inside.' },
    { q: 'How do I print passport photos at home?', a: 'Save the print sheet (A4 or 4x6), print at 100% or "actual size" — never "fit to page", which changes the millimetres — and cut along the grey lines. Each photo is then exactly 35 x 45 mm.' },
    { q: 'Does it remove or whiten the background?', a: 'No, on purpose. Passport and exam offices reject edited photos, and background-removal tools leave halos around hair. Photograph against a plain light wall instead; the result is accepted more often.' },
    { q: 'Why was my photo rejected?', a: 'The usual causes: wrong millimetres, file under the KB minimum or over the maximum, a stretched face, shadows or a busy background, or glasses glare. This tool fixes the size and range; the background and lighting are yours.' },
    { q: 'Is my photo uploaded?', a: 'No. Cropping, sizing and the print sheet are made inside this tab, and the saved JPG carries no EXIF or GPS metadata.' },
    { q: 'पासपोर्ट फोटो का साइज़ क्या होता है?', a: 'भारत में आमतौर पर 35×45 mm (413×531 पिक्सेल) फोटो मांगी जाती है। यह टूल उसी साइज़ में क्रॉप करके 20–50 KB की JPG और प्रिंट शीट बनाता है।' },
    { q: 'क्या फोटो अपलोड होती है?', a: 'नहीं। फोटो आपके ब्राउज़र में ही क्रॉप और सेव होती है, कहीं भेजी नहीं जाती।' },
  ],
  example: {
    intro: 'A phone portrait turned into a form-ready photo.',
    inputLabel: 'before',
    input: 'phone photo - any size - several MB',
    outputLabel: 'after',
    output: '35 x 45 mm, 413 x 531 px\nJPG inside 20 to 50 KB\nprint sheet with cut lines',
    note: 'Exact output size depends on the picture; the tool reports the real number and whether it is in range.',
  },
  mistakes: [
    { title: 'Printing "fit to page"', body: 'Fit-to-page scales the sheet and every photo on it stops being 35 x 45 mm. Print at 100% / actual size.' },
    { title: 'Editing the face or background', body: 'Filters, background removal and skin smoothing are grounds for rejection at passport and exam offices. A plain wall beats an edited picture.' },
    { title: 'Only checking the maximum KB', body: 'Forms reject files under the minimum too. This tool aims inside the 20 to 50 KB range, not just under the ceiling.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the photo at a chosen quality' },
  ],
  related: ['exam-photo-resizer', 'signature-resizer', 'compress-image-to-50kb', 'mask-aadhaar', 'guide-upload-limits'],
};

export default content;
