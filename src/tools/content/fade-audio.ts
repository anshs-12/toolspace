import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Fade audio in and out',
  lede: 'Give an audio file a gentle start and a soft ending: set how many seconds each fade lasts, then save the result as a WAV. Your browser does the work, so the file never leaves your device.',
  steps: [
    { title: 'Drop the file', body: 'WAV, MP3, M4A, OGG or FLAC, up to 100 MB. The browser decodes it on your device.' },
    { title: 'Set the two fades', body: 'Fade in is how long the sound takes to reach full level, fade out how long it takes to reach silence. Both are in seconds, and either can be 0.' },
    { title: 'Save the WAV', body: 'The samples are scaled and written as a plain WAV, named after the original with "-faded" added. The original file is untouched.' },
  ],
  faq: [
    { q: 'How do I fade a song in or out?', a: 'Drop the file, type the length of each fade in seconds, and save. The volume rises from silence over the fade in and falls back to silence over the fade out, sample by sample.' },
    { q: 'Is the fade a straight line or a curve?', a: 'It is a straight line, which is the standard linear fade. It is simple, predictable, and it is what a video editor means by a fade.' },
    { q: 'Can I fade only one end?', a: 'Yes. Set the fade you do not want to 0 and that end is left exactly as it was.' },
    { q: 'Why is the output a WAV?', a: 'A WAV needs no encoder, so the page stays dependency-free. The cost is size: about 10 MB a minute of stereo at 44.1 kHz.' },
    { q: 'Does fading change the rest of the audio?', a: 'No. Outside the two fade lengths every sample is copied unchanged, at the same sample rate and channel count.' },
    { q: 'Is my file uploaded?', a: 'No. It is read, decoded and rewritten inside the tab, and nothing is sent or stored.' },
  ],
  example: {
    intro: 'A three-second tone with one second of fade at each end.',
    inputLabel: 'the fades',
    input: 'Fade in 1 · Fade out 1',
    outputLabel: 'tone-faded.wav',
    output: 'The same three seconds, with the first and last second rising from and falling to silence',
    note: 'Load example builds the tone in the browser, so you can try the tool without a file.',
  },
  mistakes: [
    { title: 'Typing a time instead of seconds', body: 'Fade lengths are plain seconds: 1.5 means a second and a half. 1:30 is not a fade length.' },
    { title: 'Fading the whole file', body: 'If the two fades add up to the length of the file, nothing would be left at full level, so the tool refuses rather than handing back a whisper.' },
    { title: 'Expecting a smaller file', body: 'The output is an uncompressed WAV. Fading does not shrink anything.' },
  ],
  sources: [
    { title: 'Web Audio API, W3C specification', url: 'https://www.w3.org/TR/webaudio/', about: 'the browser decoding a file into samples' },
    { title: 'WAVEFORMATEX structure (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/win32/api/mmreg/ns-mmreg-waveformatex', about: 'the WAV this page writes' },
  ],
  related: ['trim-audio', 'normalise-audio', 'audio-speed'],
};

export default content;
