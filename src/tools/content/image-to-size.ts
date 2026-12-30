import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Compress an image to the size a form asks for',
  lede: 'Some forms want 30 KB, some 75 KB, some a quarter of a megabyte. Type the limit you were given and get the best-looking file that fits it. The picture stays on your device.',
  steps: [
    { title: 'Add the picture', body: 'A JPG, PNG or WebP. It is opened in this tab, not uploaded.' },
    { title: 'Type the limit', body: 'Pick 20, 50, 100, 200 or 500 KB, or type any size, such as 75 KB or 1.5 MB.' },
    { title: 'Save it', body: 'You see the picture as it will be sent, with its exact size, dimensions and quality. The limit is added to the file name.' },
  ],
  faq: [
    { q: 'How do I compress a photo to a limit I have been given?', a: 'Add the photo, type the number from your form, and the tool lowers the JPG quality first. If the photo would start to look blocky, it makes the picture smaller instead and keeps the quality up. You get the highest quality it found under the limit. For the two caps forms ask for most often, the pages already aimed at them are linked below: 20 KB for signatures and 50 KB for photos.' },
    { q: 'Is my photo or signature uploaded?', a: 'No. The picture is opened, shrunk and saved inside this tab. The page sends only cookieless usage counts (which page and tool, plus basic browser details), never your picture. Microsoft Clarity also records clicks and scrolling to show how pages are used, with tool areas hidden.' },
    { q: 'The form also has a minimum size, such as 20 KB to 50 KB. Will it fit?', a: 'Usually. The file lands close under the limit you type, so a 50 KB limit gives a file well over 20 KB. If your original is already smaller than the minimum, no tool can add real detail: take the photo again at a higher resolution.' },
    { q: 'Is 50 KB 50,000 bytes or 51,200?', a: 'Websites count both ways. This page uses 50,000, the smaller one, so the file is accepted either way.' },
    { q: 'Why is there no PNG option?', a: 'PNG keeps every pixel exactly, so it has no quality setting to lower and a photo rarely gets under a small limit. JPG is what most forms ask for. A PNG you add is saved as JPG, with transparent areas turned white.' },
  ],
  example: {
    intro: 'The picture behind “Load example”, a detailed 2400 × 1600 JPG, at three limits.',
    inputLabel: 'before',
    input: 'photo-example.jpg · 2400 × 1600 · 1.64 MB',
    outputLabel: 'after',
    output: 'under 500 KB: 491.7 KB · 2400 × 1600 · quality 77%\nunder 100 KB:  98.7 KB · 1653 × 1102 · quality 64%\nunder 50 KB:   49.8 KB · 1169 × 779  · quality 76%',
    note: 'Measured in Chrome 159. Safari makes bigger JPG files, so there the 50 KB version came out at 684 × 456. No browser goes over the limit.',
  },
  mistakes: [
    { title: 'Sending the whole photo', body: 'If the form wants a face or a signature, crop to it first. Every kilobyte then goes to the part that matters.' },
    { title: 'Shrinking a file that was already shrunk', body: 'Each save loses a little more. Start from the original photo, not from the copy you made for the last form.' },
    { title: 'Forgetting the pixel size', body: 'Some forms also ask for exact dimensions, such as 200 × 230 pixels. Set those in the image resizer first, then bring the file here.' },
    { title: 'Renaming .png to .jpg', body: 'The name changes and the file does not, so the form still refuses it. Saving as JPG here converts it.' },
  ],
  sources: [
    { title: 'HTMLCanvasElement.toBlob() on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob', about: 'the browser function that saves the picture at a chosen quality' },
    { title: 'Image file type and format guide on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types', about: 'how JPG, PNG and WebP store a picture' },
  ],
  related: ['compress-image-to-20kb', 'compress-image-to-50kb', 'exam-photo-resizer', 'guide-upload-limits', 'image-resizer', 'image-compressor', 'resize-pdf-to-size'],
};

export default content;
