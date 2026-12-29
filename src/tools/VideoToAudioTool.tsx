import { useState } from 'react';
import { Download, FileUp, X } from 'lucide-react';
import { toast } from 'sonner';
import { MAX_AUDIO_BYTES, decodeAudio, formatTime, wavBytes } from '@/lib/audioTrim';
import { Button } from '@/components/ui/button';
import { IconButton, StatusLine } from './shared';
import ToolBar from './ToolBar';
import { bufferChannels, sampleTone, saveWav, type AudioPick } from './audioShared';
import { useToolRun } from '@/lib/analytics';

/**
 * The sound track of a video, saved as a WAV. The browser's own decoder reads
 * the audio out of MP4, WebM and MOV files; nothing is uploaded and the video
 * is never re-encoded, so this is as fast as reading the file.
 */
export default function VideoToAudioTool() {
  const [pick, setPick] = useState<AudioPick | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const take = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      if (file.size > MAX_AUDIO_BYTES) throw new Error('too big');
      const buffer = await decodeAudio(new Uint8Array(await file.arrayBuffer()));
      setPick({
        file,
        buffer,
        facts: { seconds: buffer.duration, sampleRate: buffer.sampleRate, channels: buffer.numberOfChannels },
      });
    } catch (e) {
      setPick(null);
      setError(
        (e as Error)?.message === 'too big'
          ? `${file.name} is over 100 MB; trim it first or use a smaller copy`
          : `${file.name} has no sound track this browser can read. MP4, WebM and MOV usually work; a video with no audio, or an unusual codec, does not.`,
      );
    }
    setBusy(false);
  };

  const save = () => {
    if (!pick) return;
    try {
      saveWav(bufferChannels(pick.buffer), pick.facts.sampleRate, `${pick.file.name.replace(/\.[^.]+$/, '')}.wav`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The WAV could not be built');
    }
  };

  useToolRun(pick ? `${pick.facts.channels}\u0000${pick.facts.sampleRate}` : null);

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(sampleTone(3, 44100, 'sample-video.mp4'));
          } catch {
            toast.error('Couldn’t build the sample');
          }
        }}
      />
      {!pick ? (
        <div className="p-4">
          <div
            onDragOver={(e) => {
              if (![...e.dataTransfer.types].includes('Files')) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }}
            onDrop={(e) => {
              e.preventDefault();
              const picked = [...e.dataTransfer.files][0];
              if (picked) void take(picked);
              else toast.error('Drop a video file');
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center"
          >
            <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-[13.5px]">
              Drop a video here, or{' '}
              <label className="cursor-pointer font-medium underline underline-offset-4">
                choose a file
                <input
                  type="file"
                  accept="video/*,.mp4,.webm,.mov,.m4v,.mkv"
                  className="sr-only"
                  aria-label="Choose a video file"
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    if (picked) void take(picked);
                  }}
                />
              </label>
            </p>
            <p className="font-mono text-[11.5px] text-faint">MP4, WebM or MOV · the sound is read on your device, nothing uploaded</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 border-y px-4 py-2 font-mono text-[12.5px]" data-testid="video-source">
            <span>
              {pick.file.name} · {formatTime(pick.facts.seconds)} · {(pick.facts.sampleRate / 1000).toFixed(1)} kHz ·{' '}
              {pick.facts.channels === 1 ? 'mono' : pick.facts.channels === 2 ? 'stereo' : `${pick.facts.channels} channels`}
            </span>
            <div className="ml-auto">
              <IconButton label="Choose another video" onClick={() => setPick(null)}>
                <X />
              </IconButton>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
            <Button size="sm" onClick={save} disabled={busy}>
              <Download /> Save WAV
            </Button>
          </div>
          <StatusLine tone="muted">
            {`${formatTime(pick.facts.seconds)} of sound, written as a 16-bit WAV of about ${(
              wavBytes(Math.round(pick.facts.seconds * pick.facts.sampleRate), pick.facts.channels) /
              1024 /
              1024
            ).toFixed(1)} MB. WAV is uncompressed, so it is bigger than an MP3 of the same sound; trim it or convert it afterwards if size matters.`}
          </StatusLine>
        </>
      )}
      {error && <StatusLine tone="error">{error}</StatusLine>}
      {busy && <StatusLine tone="muted">Reading the sound track…</StatusLine>}
    </>
  );
}
