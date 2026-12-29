import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Video to audio converter',
  lede: 'Take the sound track out of an MP4, WebM or MOV and save it as a WAV, without uploading the video anywhere. The browser reads the audio directly, so there is no waiting for a conversion queue.',
  steps: [
    { title: 'Drop the video', body: 'MP4, WebM or MOV up to 100 MB. It is read on your device, not uploaded.' },
    { title: 'Check the sound', body: 'Length, sample rate and channels are shown, with the size the WAV will be.' },
    { title: 'Save the WAV', body: 'A plain 16-bit WAV that any editor opens. Trim or fade it with the audio tools here if you only need part of it.' },
  ],
  faq: [
    { q: 'Why WAV and not MP3?', a: 'WAV is what a browser can write exactly, with no encoder library and no quality loss. It is uncompressed, so files are large: roughly 10 MB a minute in stereo. Convert afterwards if you need MP3 size.' },
    { q: 'Which videos work?', a: 'MP4, WebM and MOV with a normal sound track, in a current browser. A video with no audio, or an unusual codec, is refused with a plain message instead of a silent file.' },
    { q: 'Is the video uploaded?', a: 'No. The sound track is decoded inside this tab and saved from it. A lecture recording or a family video never leaves your device.' },
    { q: 'Can I take only part of the sound?', a: 'Save the WAV here, then use trim audio on it. That keeps each tool doing one job well.' },
  ],
  example: {
    intro: 'What comes out of a one-minute stereo video.',
    inputLabel: 'before',
    input: 'lecture.mp4 - 1 minute - stereo sound',
    outputLabel: 'after',
    output: 'lecture.wav - 16-bit PCM\nabout 10 MB at 44.1 kHz stereo\nno video, no metadata from the recording',
    note: 'The tool shows the real length, rate and size for your file before you save.',
  },
  mistakes: [
    { title: 'Expecting MP3 size', body: 'WAV is uncompressed. A long video makes a very large WAV; that is the format, not a bug.' },
    { title: 'A silent result', body: 'If the video has no sound track, the tool says so rather than saving silence. Check the original plays with sound.' },
  ],
  sources: [
    { title: 'Web Audio API on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API', about: 'the browser API that decodes the sound track' },
  ],
  related: ['trim-audio', 'audio-to-wav', 'trim-video', 'compress-video'],
};

export default content;
