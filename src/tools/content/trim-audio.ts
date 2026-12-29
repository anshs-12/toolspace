import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Trim audio',
  lede: 'Cut a clip out of an audio file: set where it starts and where it ends, then save the piece as a WAV. The file is decoded by your own browser, so nothing is uploaded and no account is needed.',
  steps: [
    { title: 'Drop the file', body: 'WAV, MP3, M4A, OGG or FLAC, up to 100 MB. The browser reads it with its own codecs, on your device.' },
    { title: 'Set the two times', body: 'Start and End take a time like 1:23.5 or 83.5. The line under the boxes says how long the piece is and how big the WAV will be.' },
    { title: 'Save the WAV', body: 'One click writes the piece as a plain WAV, named after the original with "-trimmed" added. The file you dropped is never changed.' },
  ],
  faq: [
    { q: 'How do I trim an audio file?', a: 'Drop it, type the start and end times, and save. The browser decodes the file, keeps the samples between the two times, and writes them as a WAV that any player opens.' },
    { q: 'Which formats can I drop?', a: 'Whatever your browser can decode: WAV, MP3, M4A (AAC), OGG and FLAC in Chrome and Edge, with a narrower set in Safari. A video file such as MP4 is not audio, even when it carries an audio track, so it is refused rather than half-read.' },
    { q: 'Why is the output a WAV and not an MP3?', a: 'A WAV is uncompressed and needs no encoder, so the page stays dependency-free and the audio is exactly what was in the file. The cost is size: about 10 MB a minute for stereo at 44.1 kHz. Encoding an MP3 would mean shipping an encoder in the page.' },
    { q: 'Is my audio uploaded anywhere?', a: 'No. There is no upload step: the file is read in the tab, decoded in the tab, and the WAV is built in the tab. Nothing is stored and nothing is sent, which you can check in your browser network panel.' },
    { q: 'Does trimming change the sound?', a: 'The samples are copied as they are, so the piece sounds exactly like that part of the original, at the same sample rate and channel count. Only the start and end change.' },
    { q: 'What if the piece is silent at the ends?', a: 'This tool cuts by time, not by loudness. Read the times off the player above the boxes, or trim twice: once at each end.' },
  ],
  example: {
    intro: 'A three-second tone, trimmed to its middle second.',
    inputLabel: 'the times',
    input: 'Start 0:00.500 · End 0:01.500',
    outputLabel: 'tone-trimmed.wav',
    output: 'A one-second WAV at 44.1 kHz mono: 88,200 bytes of samples plus the 44-byte header',
    note: 'The Load example button builds the three-second tone in the browser, so you can try it without a file.',
  },
  mistakes: [
    { title: 'Typing seconds where a time is wanted', body: '1:23.5 means a minute and 23.5 seconds, while 83.5 means the same thing in plain seconds. Both work; 1.23 does not mean 1 minute 23 seconds.' },
    { title: 'Expecting a smaller MP3', body: 'The output is an uncompressed WAV, so a one-minute stereo clip is about 10 MB. That is the price of doing it with no encoder in the page.' },
    { title: 'Dropping a video to get its sound', body: 'A video file is not audio, so it is refused. The audio has to be taken out of the video first.' },
    { title: 'Expecting the original to change', body: 'The tool downloads a new file with "-trimmed" added to the name. Save it over the original yourself if that is what you want.' },
  ],
  sources: [
    { title: 'Web Audio API, W3C specification', url: 'https://www.w3.org/TR/webaudio/', about: 'the browser decoding a file into samples, which is what this page uses' },
    { title: 'WAVEFORMATEX structure (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/win32/api/mmreg/ns-mmreg-waveformatex', about: 'the header and sample layout of the WAV this page writes' },
  ],
  related: ['fade-audio', 'normalise-audio', 'audio-to-wav'],
};

export default content;
