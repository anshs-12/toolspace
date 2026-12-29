import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Aadhaar front and back on one page',
  lede: 'Put both sides of your Aadhaar, PAN or any ID card on one A4 page, for the single upload slot or the one photocopy every KYC desk asks for. Saved as a JPG under 200 KB or an A4 PDF, in your browser, nothing uploaded.',
  privacyProof: true,
  steps: [
    { title: 'Add both sides', body: 'A photo or scan of the front, then the back. Rotate either side if it was photographed sideways.' },
    { title: 'Check the page', body: 'Both sides are laid out at card shape on A4, enlarged for legibility, with space below for your signature.' },
    { title: 'Save it', body: 'JPG under 200 KB for portal uploads, or the A4 PDF for printing. Print at 100% for true size.' },
  ],
  faq: [
    { q: 'Why do portals want both sides in one file?', a: 'Many KYC and exam portals give a single upload slot for identity proof, often capped at 200 KB. Two separate photos do not fit the slot; one A4 page with both sides does.' },
    { q: 'Should I mask the number before merging?', a: 'If the copy goes anywhere beyond the desk that asked for it, yes: hide the first 8 digits and the QR code with the Mask Aadhaar tool first, then merge the masked copy.' },
    { q: 'What size do the cards print at?', a: 'The cards are laid out at their true 85.6 x 54 mm shape, enlarged about 1.6 times so a photocopy stays legible. Print the PDF at 100% (actual size) and the page is exactly A4.' },
    { q: 'Is the printout an official document?', a: 'No. It is a copy you made, like a photocopy. Banks and government offices may still ask to see the original card or run e-KYC.' },
    { q: 'Are my card photos uploaded?', a: 'No. The page is laid out and saved inside this tab. Load the page, switch your connection off, and it still works.' },
  ],
  example: {
    intro: 'Two card photos become one upload-ready page.',
    inputLabel: 'before',
    input: 'front.jpg + back.jpg\ntwo files, several MB',
    outputLabel: 'after',
    output: 'one A4 page, both sides\nJPG under 200 KB\nspace below to sign',
    note: 'The JPG quality is searched until the page fits under 200 KB while staying readable.',
  },
  mistakes: [
    { title: 'Sharing the full number by habit', body: 'A front-and-back page carries everything, including the QR code. For anyone who does not strictly need it, mask first.' },
    { title: 'Glare and cropped edges', body: 'A flash reflection over the number or a cut-off edge is the usual rejection. Photograph flat, in daylight, with the whole card in frame.' },
    { title: 'Printing fit-to-page', body: 'It shrinks the page and the cards with it. Print at 100% / actual size.' },
  ],
  sources: [
    { title: 'myAadhaar, UIDAI', url: 'https://myaadhaar.uidai.gov.in/', about: 'the official source for Aadhaar downloads, including the signed masked version' },
  ],
  related: ['mask-aadhaar', 'compress-pdf-to-200kb', 'image-to-pdf', 'exam-photo-resizer', 'guide-upload-limits'],
};

export default content;
