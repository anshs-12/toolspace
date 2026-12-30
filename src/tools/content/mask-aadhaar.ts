import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Mask Aadhaar and PAN before you share them',
  lede: 'Hide the first 8 digits of your Aadhaar number (last 4 stay visible), the VID and your PAN, with black boxes burnt into the picture. It runs in your browser: the document people least want to upload is never uploaded.',
  privacyProof: true,
  steps: [
    { title: 'Add the document', body: 'Your e-Aadhaar PDF, a scan, or a photo of the card. A password-protected e-Aadhaar opens with the usual password: first 4 letters of your name in capitals plus your birth year.' },
    { title: 'Check the boxes', body: 'In a PDF the numbers are found for you. Draw extra boxes over the QR code, date of birth or address, and remove any box that landed wrong.' },
    { title: 'Save the masked copy', body: 'Boxes are burnt into the pixels and the saved JPG or PDF is a fresh picture with no text layer, so the hidden digits cannot be copied or recovered from the file.' },
  ],
  faq: [
    { q: 'What is masked Aadhaar?', a: 'A copy where the first 8 digits of the 12-digit Aadhaar number are hidden and only the last 4 show, like XXXX XXXX 0123. It is enough for most places that ask for ID, without handing over the full number.' },
    { q: 'Is this the official UIDAI masked Aadhaar?', a: 'No. This page is not UIDAI and the result is a masked copy you made, not the digitally signed masked Aadhaar. For the official signed version, download it from myAadhaar (myaadhaar.uidai.gov.in).' },
    { q: 'Should I hide the QR code too?', a: 'Yes, if the copy will travel. The QR code on an Aadhaar card encodes your details, so a visible QR undoes the masking. Draw a box over it before saving.' },
    { q: 'Can the hidden digits be recovered from the saved file?', a: 'No. The boxes are burnt into the picture itself and the saved file is a new image (or an image-only PDF) with no text layer and no metadata from the original. There is nothing underneath the black to extract.' },
    { q: 'What is the e-Aadhaar PDF password?', a: 'The first four letters of your name as printed, in capital letters, followed by your year of birth: for example RAVI1990. It is used in this tab only, never stored or sent anywhere.' },
    { q: 'Is my document uploaded?', a: 'No. The file is opened, masked and saved inside this tab. Load the page, switch your connection off, and it still works. Only mask your own documents, and check the preview before you share the result.' },
    { q: 'आधार नंबर कैसे छिपाएं?', a: 'ऊपर अपना e-Aadhaar PDF या कार्ड की फोटो डालें। पहले 8 अंक अपने आप छिप जाएंगे, सिर्फ आखिरी 4 दिखेंगे। QR कोड पर भी बॉक्स बनाएं, फिर masked copy सेव करें। फाइल आपके ब्राउज़र में ही बनती है, कहीं अपलोड नहीं होती।' },
    { q: 'क्या यह UIDAI का official masked Aadhaar है?', a: 'नहीं। यह आपकी बनाई हुई masked copy है। Digitally signed official masked Aadhaar के लिए myAadhaar (myaadhaar.uidai.gov.in) से डाउनलोड करें।' },
  ],
  example: {
    intro: 'A sample card with made-up numbers, masked.',
    inputLabel: 'before',
    input: '2345 6789 0123\nVID 2345 6789 0123 4567\nPAN ABCDE1234F',
    outputLabel: 'after',
    output: '████████ 0123\nVID ████████████ 4567\nPAN ██████234F',
    note: 'The black is part of the picture, not a layer over it. Try it with Load example.',
  },
  mistakes: [
    { title: 'Leaving the QR code visible', body: 'The QR carries your details in machine-readable form. Masking the digits and sharing the QR is locking the door and leaving the window open.' },
    { title: 'Masking with a drawing app layer', body: 'A rectangle drawn over text in many editors stays a separate object; whoever receives the file can move it. Here the box is burnt into the pixels.' },
    { title: 'Sending the full number when masked would do', body: 'Hotels, deliveries and most form uploads do not need all 12 digits. Share the masked copy, and keep the full e-KYC for banks and government offices that are entitled to it.' },
  ],
  sources: [
    { title: 'myAadhaar, UIDAI', url: 'https://myaadhaar.uidai.gov.in/', about: 'the official source for the signed masked Aadhaar download' },
  ],
  related: ['id-card-front-back', 'redact-pdf', 'exam-photo-resizer', 'compress-pdf-to-100kb', 'guide-redact-pdf'],
};

export default content;
