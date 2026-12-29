import { useEffect, useRef, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { cleanSignature, coverCrop, EXAM_PRESETS, fitInRange, type ExamPreset } from '@/lib/examPhoto';
import { Button } from '@/components/ui/button';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import { blobToDataUrl, canvasOf, Choice, ctx2d, decodeImage, encodeCanvas, ImageDrop, sampleFile } from './imageShared';
import { useToolRun } from '@/lib/analytics';

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

interface Result {
  blob: Blob;
  url: string;
  inRange: boolean;
}

/**
 * Exam photo and signature: exact pixels and a file size inside the range the
 * form asks for (too small is rejected too). The signature page is this same
 * tool opened on the signature preset.
 */
export default function ExamPhotoTool({ preset: initial = 'photo' }: { preset?: string } = {}) {
  const [presetId, setPresetId] = useState(initial);
  const [custom, setCustom] = useState({ width: '200', height: '230', minKb: '20', maxKb: '50' });
  const [source, setSource] = useState<{ file: File; bitmap: ImageBitmap } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const open = useRef<ImageBitmap | null>(null);

  const preset: ExamPreset =
    presetId === 'custom'
      ? {
          id: 'custom',
          label: 'Custom',
          width: Math.max(1, Math.min(4000, Number(custom.width) || 200)),
          height: Math.max(1, Math.min(4000, Number(custom.height) || 230)),
          minBytes: Math.max(0, (Number(custom.minKb) || 0) * 1000),
          maxBytes: Math.max(1000, (Number(custom.maxKb) || 50) * 1000),
        }
      : (EXAM_PRESETS.find((p) => p.id === presetId) ?? EXAM_PRESETS[0]!);

  const take = async (file: File) => {
    try {
      const bitmap = await decodeImage(file);
      open.current?.close();
      open.current = bitmap;
      setResult(null);
      setSource({ file, bitmap });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `${file.name} couldn't be read`);
    }
  };

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const { bitmap } = source;
        const crop = coverCrop({ w: bitmap.width, h: bitmap.height }, { w: preset.width, h: preset.height });
        const canvas = canvasOf(preset.width, preset.height);
        const ctx = ctx2d(canvas);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, preset.width, preset.height);
        ctx.drawImage(bitmap, crop.x, crop.y, crop.w, crop.h, 0, 0, preset.width, preset.height);
        if (preset.signature) {
          const img = ctx.getImageData(0, 0, preset.width, preset.height);
          cleanSignature(img.data);
          ctx.putImageData(img, 0, 0);
        }
        const fit = await fitInRange(preset.minBytes, preset.maxBytes, async (quality) => {
          if (cancelled) throw new Error('cancelled');
          const blob = await encodeCanvas(canvas, 'jpeg', quality);
          return { data: blob, bytes: blob.size };
        });
        if (cancelled) return;
        setResult({ blob: fit.data, url: await blobToDataUrl(fit.data), inRange: fit.inRange });
      } catch {
        if (!cancelled) setResult(null);
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // preset is rebuilt each render; its fields are the real inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, presetId, custom]);

  useEffect(() => () => open.current?.close(), []);
  useToolRun(result && !busy ? `${preset.id}\u0000${result.blob.size}` : null);

  const save = () => {
    if (!result || !source) return;
    const base = source.file.name.replace(/\.[^.]+$/, '');
    downloadFile(result.blob, `${base}-${preset.width}x${preset.height}.jpg`, 'image/jpeg');
  };

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(await sampleFile('photo-example.jpg', 900, 1100, 'jpeg', 0.95));
          } catch {
            toast.error('Couldn’t draw the example image');
          }
        }}
      >
        <Choice
          label="Form preset"
          value={presetId}
          onChange={setPresetId}
          options={[...EXAM_PRESETS.map((p) => ({ value: p.id, label: p.label.split(',')[0]! })), { value: 'custom', label: 'Custom' }]}
        />
      </ToolBar>
      {presetId === 'custom' && (
        <div className="flex flex-wrap items-end gap-3 border-b px-4 py-3">
          {(
            [
              ['width', 'Width (px)'],
              ['height', 'Height (px)'],
              ['minKb', 'At least (KB)'],
              ['maxKb', 'At most (KB)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex flex-col gap-1 text-[13px] text-muted-foreground">
              {label}
              <input
                value={custom[key]}
                onChange={(e) => setCustom({ ...custom, [key]: e.target.value })}
                aria-label={label}
                inputMode="numeric"
                className="h-9 w-[100px] rounded-lg border bg-background px-2 text-center font-mono text-[14px] outline-none focus-visible:border-ring"
              />
            </label>
          ))}
        </div>
      )}
      {!source ? (
        <div className="p-4">
          <ImageDrop onFiles={(files) => void take(files[0]!)} hint="JPG, PNG or WebP · your photo stays on your device" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 border-y px-4 py-2 font-mono text-[12.5px]" data-testid="exam-source">
            <span className="min-w-0 truncate">
              {source.file.name} · {source.bitmap.width} × {source.bitmap.height} · {kb(source.file.size)}
            </span>
            <div className="ml-auto">
              <IconButton
                label="Choose another image"
                onClick={() => {
                  open.current?.close();
                  open.current = null;
                  setSource(null);
                  setResult(null);
                }}
              >
                <X />
              </IconButton>
            </div>
          </div>
          <StatusLine
            tone={result && !result.inRange ? 'error' : 'muted'}
            action={
              <span className="ml-auto">
                <Button size="sm" onClick={save} disabled={!result || busy}>
                  <Download /> Save JPG
                </Button>
              </span>
            }
          >
            <span data-testid="exam-result" data-bytes={busy ? undefined : result?.blob.size}>
              {busy || !result
                ? 'Sizing it for the form…'
                : result.inRange
                  ? `${preset.width} × ${preset.height} px, ${kb(result.blob.size)} — inside the ${kb(preset.minBytes)} to ${kb(preset.maxBytes)} range.`
                  : result.blob.size < preset.minBytes
                    ? `${preset.width} × ${preset.height} px, but only ${kb(result.blob.size)} at top quality — under the ${kb(preset.minBytes)} floor. Start from a sharper, larger original.`
                    : `${preset.width} × ${preset.height} px, ${kb(result.blob.size)} — still over the ${kb(preset.maxBytes)} ceiling. Try a plainer background.`}
            </span>
          </StatusLine>
          {result && (
            <div className="grid gap-4 p-4 sm:grid-cols-[auto_1fr] sm:items-start">
              <img
                src={result.url}
                alt="The picture at the size the form asks for"
                className="mx-auto max-h-[320px] rounded-lg border bg-muted object-contain"
                style={{ aspectRatio: `${preset.width} / ${preset.height}` }}
              />
              <ul className="space-y-1.5 text-[13.5px] text-muted-foreground">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Exactly {preset.width} × {preset.height} pixels, centre-cropped, not stretched
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> JPG with photo metadata (EXIF, GPS) left out
                </li>
                {preset.signature && (
                  <li className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Paper whitened and ink darkened for a signature on a page
                  </li>
                )}
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Made in this tab; the picture was never uploaded
                </li>
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}
