import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Convert audio to WAV',
  lede: 'Turn an MP3, M4A, OGG or FLAC into a plain WAV that opens anywhere: your browser decodes the file and writes the samples back out, with no upload and no account.',
  steps: [
    { title: 'Drop the file', body: 'Anything your browser can decode: MP3, M4A (AAC), OGG, FLAC, Opus or an existing WAV, up to 100 MB.' },
    { title: 'Read the summary', body: 'The line under the buttons shows the length, sample rate and channel count the browser found, and how big the WAV will be.' },
    { title: 'Save the WAV', body: 'One click writes a 16-bit PCM WAV with the same name as the original and the .wav extension.' },
  ],
  faq: [
    { q: 'How do I turn an MP3 into a WAV?', a: 'Drop the MP3 and save. The browser decodes it with its own MP3 decoder, and the samples are written into a WAV container at the same sample rate and channel count.' },
    { q: 'Does converting improve the quality?', a: 'No. A WAV is bigger, not better: the audio in an MP3 has already lost what it lost. You get the same sound in a format that needs no decoder.' },
    { q: 'Why is the WAV so much bigger?', a: 'MP3 throws away detail to save space; WAV keeps every sample. Stereo at 44.1 kHz is about 10 MB a minute, which is roughly ten times an MP3 of the same audio.' },
    { q: 'Can it make an MP3 from a WAV?', a: 'No. Encoding MP3 needs an encoder, which would mean shipping a library in the page. This tool only goes one way, to WAV.' },
    { q: 'What happens to a file that is already a WAV?', a: 'It is decoded and written back as plain 16-bit PCM, which is useful when the original used another sample format. The audio itself is unchanged.' },
    { q: 'Is my file uploaded?', a: 'No. Decoding and writing both happen inside the tab.' },
  ],
  example: {
    intro: 'A three-second tone, saved as a WAV.',
    inputLabel: 'the file',
    input: 'sample.mp3 · 3.000 s · 44.1 kHz · mono',
    outputLabel: 'sample.wav',
    output: '264,644 bytes: a 44-byte header and 132,300 16-bit samples',
    note: 'Load example builds the tone in the browser so you can try the tool with no file to hand.',
  },
  mistakes: [
    { title: 'Expecting smaller files', body: 'WAV is uncompressed, so it is much larger than the MP3 you started with. This tool converts to WAV only.' },
    { title: 'Dropping a video', body: 'An MP4 or MOV is not audio, even when it carries a soundtrack, so it is refused. Take the audio out of the video first.' },
    { title: 'Thinking the sound improves', body: 'Converting cannot restore what a lossy format removed. If the MP3 sounds poor, the WAV will sound exactly as poor.' },
  ],
  sources: [
    { title: 'Web Audio API, W3C specification', url: 'https://www.w3.org/TR/webaudio/', about: 'the browser decoding compressed audio into samples' },
    { title: 'WAVEFORMATEX structure (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/win32/api/mmreg/ns-mmreg-waveformatex', about: 'the header and 16-bit PCM layout this page writes' },
  ],
  related: ['trim-audio', 'audio-speed', 'audio-waveform'],
};

export default content;
