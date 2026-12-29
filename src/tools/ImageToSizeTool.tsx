import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { formatOf, halvingSteps, MAX_PIXELS, outputName } from '@/lib/imageMath';
import { fitPicture, parseLimit } from '@/lib/imageTargetSize';
import { Button } from '@/components/ui/button';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import { blobToDataUrl, Choice, decodeImage, drawScaled, encodeCanvas, ImageDrop, sampleFile } from './imageShared';
import { useSaved } from './saved';
import { useToolRun } from '@/lib/analytics';

const LIMITS = ['20 KB', '50 KB', '100 KB', '200 KB', '500 KB', '1 MB'];
type Output = 'jpeg' | 'webp';

/** Counted in thousands, the same way the limit is. */
const kb = (bytes: number) => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(2)} MB` : `${(bytes / 1000).toFixed(1)} KB`);

interface Result {
  blob: Blob;
  url: string;
  w: number;
  h: number;
  quality: number;
  /** The original was already under the limit, so it is handed back as it came. */
  untouched: boolean;
}

export default function ImageToSizeTool({ preset }: { preset?: string } = {}) {
  const [savedLimit, setSavedLimit] = useSaved<string>('limit', '50 KB', (v) => typeof v === 'string');
  // A variant page (compress-image-to-20kb) opens already aimed at its limit, whatever was saved here before
  const [presetLimit, setPresetLimit] = useState(preset ?? '');
  const limitText = preset ? presetLimit : savedLimit;
  const setLimitText = preset ? setPresetLimit : setSavedLimit;
  const [output, setOutput] = useSaved<Output>('format', 'jpeg', (v) => v === 'jpeg' || v === 'webp');
  const [source, setSource] = useState<{ file: File; bitmap: ImageBitmap } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const open = useRef<ImageBitmap | null>(null);
  const limit = parseLimit(limitText);

  const take = async (file: File) => {
    try {
      const bitmap = await decodeImage(file);
      if (bitmap.width * bitmap.height > MAX_PIXELS) {
        const pixels = Math.round((bitmap.width * bitmap.height) / 1e6);
        bitmap.close();
        throw new Error(`${file.name} is ${pixels} megapixels; browsers can’t re-encode images over about 16`);
      }
      open.current?.close();
      open.current = bitmap;
      setResult(null);
      setProblem(null);
      setSource({ file, bitmap });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `${file.name} couldn’t be read`);
    }
  };

  useEffect(() => {
    if (!source || !limit) return;
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      const { file, bitmap } = source;
      const size = { w: bitmap.width, h: bitmap.height };
      try {
        if (file.size <= limit && formatOf(file.type) === output) {
          const url = await blobToDataUrl(file);
          if (!cancelled) setResult({ blob: file, url, ...size, quality: 1, untouched: true });
          return;
        }
        let drawn: { scale: number; canvas: HTMLCanvasElement } | null = null;
        const fit = await fitPicture(size, limit, async (scale, quality) => {
          // Someone typed on, or picked another picture: stop here
          if (cancelled) throw new Error('cancelled');
          if (drawn?.scale !== scale) {
            const to = { w: Math.max(1, Math.round(size.w * scale)), h: Math.max(1, Math.round(size.h * scale)) };
            drawn = { scale, canvas: drawScaled(bitmap, halvingSteps(size, to), output === 'jpeg' ? '#ffffff' : undefined) };
          }
          const blob = await encodeCanvas(drawn.canvas, output, quality);
          if (formatOf(blob.type) !== output) throw new Error('This browser can’t write WebP. Choose JPG instead.');
          return { data: { blob, w: drawn.canvas.width, h: drawn.canvas.height }, bytes: blob.size };
        });
        if (cancelled) return;
        if (!fit) {
          setResult(null);
          setProblem(`No readable version of this picture fits under ${limitText.trim()}. Try a higher limit.`);
          return;
        }
        const url = await blobToDataUrl(fit.data.blob);
        if (cancelled) return;
        setProblem(null);
        setResult({ ...fit.data, url, quality: fit.quality, untouched: false });
      } catch (e) {
        if (cancelled) return;
        setResult(null);
        setProblem(e instanceof Error ? e.message : 'This picture couldn’t be encoded');
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // limitText only words the message; the limit itself is what matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, limit, output]);

  useEffect(() => () => open.current?.close(), []);
  // Sizes stand in for the output (only compared here, never sent)
  useToolRun(result && !busy ? `${output}\u0000${limit}\u0000${result.blob.size}` : null);

  const save = () => {
    if (!result || !source) return;
    const suffix = `-${limitText.trim().replace(/\s+/g, '').replace(',', '.').toLowerCase()}`;
    downloadFile(result.blob, result.untouched ? source.file.name : outputName(source.file.name, output, suffix), result.blob.type);
  };

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(await sampleFile('photo-example.jpg', 2400, 1600, 'jpeg', 0.95));
          } catch {
            toast.error('Couldn’t draw the example image');
          }
        }}
      >
        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          Get it under
          <input
            value={limitText}
            onChange={(e) => setLimitText(e.target.value)}
            aria-label="Size limit"
            aria-invalid={!limit}
            spellCheck={false}
            autoComplete="off"
            placeholder="50 KB"
            className="h-8 w-[92px] rounded-md border bg-background px-2 text-center font-mono text-[13px] text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </label>
        <Choice label="Common limits" value={limitText} onChange={setLimitText} options={LIMITS.map((value) => ({ value, label: value }))} />
        <Choice<Output> label="Save as" value={output} onChange={setOutput} options={[{ value: 'jpeg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
      </ToolBar>
      {!limit && <StatusLine tone="error">Type a size like 50 KB, 200 KB or 1 MB.</StatusLine>}
      {!source ? (
        <div className="p-4">
          <ImageDrop onFiles={(files) => void take(files[0]!)} hint="JPG, PNG or WebP · stays on your device" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 border-y px-4 py-2 font-mono text-[12.5px]" data-testid="image-source">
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
                  setProblem(null);
                }}
              >
                <X />
              </IconButton>
            </div>
          </div>
          {problem ? (
            <StatusLine tone="error">{problem}</StatusLine>
          ) : (
            <StatusLine
              tone="muted"
              action={
                <span className="ml-auto">
                  <Button size="sm" onClick={save} disabled={!result || busy || !limit}>
                    <Download /> Save image
                  </Button>
                </span>
              }
            >
              <span data-testid="fit-result" data-bytes={busy ? undefined : result?.blob.size}>
                {busy || !result
                  ? 'Finding the best quality that fits…'
                  : result.untouched
                    ? `Already under ${limitText.trim()} at ${kb(result.blob.size)}, so it is left exactly as it is.`
                    : `${kb(result.blob.size)}, ${result.w} × ${result.h}, quality ${Math.round(result.quality * 100)}%.${
                        result.w === source.bitmap.width ? ' Full size kept.' : ' Made smaller, because lower quality alone was not enough.'
                      }`}
              </span>
            </StatusLine>
          )}
          {result && (
            <div className="p-4">
              <img src={result.url} alt="The picture at its new size" className="mx-auto max-h-[460px] max-w-full rounded-lg border bg-muted object-contain" />
            </div>
          )}
        </>
      )}
    </>
  );
}
