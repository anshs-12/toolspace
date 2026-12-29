import { useEffect, useRef, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { coverCrop, fitInRange } from '@/lib/examPhoto';
import { MM_TO_PT, PASSPORT, passportSheet } from '@/lib/idTools';
import { Button } from '@/components/ui/button';
import { useToolRun } from '@/lib/analytics';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import { blobToDataUrl, canvasOf, Choice, ctx2d, decodeImage, encodeCanvas, ImageDrop, sampleFile } from './imageShared';

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

/**
 * Passport-size photo: 35 x 45 mm, cropped (never stretched), saved inside
 * the 20-50 KB range forms ask for, plus a printable sheet with cut lines.
 * No background removal: a plain light wall is still the honest way.
 */
export default function PassportPhotoTool() {
  const [source, setSource] = useState<{ file: File; bitmap: ImageBitmap } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [shiftX, setShiftX] = useState(0);
  const [shiftY, setShiftY] = useState(0);
  const [sheet, setSheet] = useState<'a4' | '4x6'>('a4');
  const [result, setResult] = useState<{ blob: Blob; url: string; inRange: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const open = useRef<ImageBitmap | null>(null);
  useToolRun(result && !busy ? `passport ${result.blob.size}` : null);

  const take = async (file: File) => {
    try {
      const bitmap = await decodeImage(file);
      open.current?.close();
      open.current = bitmap;
      setResult(null);
      setZoom(1);
      setShiftX(0);
      setShiftY(0);
      setSource({ file, bitmap });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `${file.name} couldn't be read`);
    }
  };

  const drawPhoto = (bitmap: ImageBitmap): HTMLCanvasElement => {
    const crop = coverCrop({ w: bitmap.width, h: bitmap.height }, { w: PASSPORT.widthPx, h: PASSPORT.heightPx });
    const w = Math.max(10, crop.w / zoom);
    const h = Math.max(10, crop.h / zoom);
    const x = Math.min(Math.max(0, crop.x + (crop.w - w) / 2 + shiftX * crop.w), bitmap.width - w);
    const y = Math.min(Math.max(0, crop.y + (crop.h - h) / 2 + shiftY * crop.h), bitmap.height - h);
    const canvas = canvasOf(PASSPORT.widthPx, PASSPORT.heightPx);
    const ctx = ctx2d(canvas);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, x, y, w, h, 0, 0, canvas.width, canvas.height);
    return canvas;
  };

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const canvas = drawPhoto(source.bitmap);
        const fit = await fitInRange(PASSPORT.minBytes, PASSPORT.maxBytes, async (quality) => {
          const blob = await encodeCanvas(canvas, 'jpeg', quality);
          return { data: blob, bytes: blob.size };
        });
        if (!cancelled) setResult({ blob: fit.data, url: await blobToDataUrl(fit.data), inRange: fit.inRange });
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
    // drawPhoto reads the sliders below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, zoom, shiftX, shiftY]);

  useEffect(() => () => open.current?.close(), []);

  const saveSheet = async () => {
    if (!source) return;
    setBusy(true);
    try {
      const [sheetW, sheetH] = sheet === 'a4' ? [210, 297] : [101.6, 152.4];
      const layout = passportSheet(sheetW, sheetH);
      const photo = await encodeCanvas(drawPhoto(source.bitmap), 'jpeg', 0.95);
      const { PDFDocument, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const img = await doc.embedJpg(new Uint8Array(await photo.arrayBuffer()));
      const page = doc.addPage([sheetW * MM_TO_PT, sheetH * MM_TO_PT]);
      for (const cell of layout.cells) {
        const x = cell.x * MM_TO_PT;
        const yTop = cell.y * MM_TO_PT;
        const w = PASSPORT.widthMm * MM_TO_PT;
        const h = PASSPORT.heightMm * MM_TO_PT;
        const y = sheetH * MM_TO_PT - yTop - h;
        page.drawImage(img, { x, y, width: w, height: h });
        page.drawRectangle({ x, y, width: w, height: h, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.5 });
      }
      const bytes = await doc.save();
      downloadFile(bytes as unknown as BlobPart, `passport-photos-${sheet}.pdf`, 'application/pdf');
      toast.success(`${layout.cells.length} photos on the sheet. Print at 100% / actual size, then cut on the lines.`);
    } catch {
      toast.error('The print sheet could not be made');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(await sampleFile('portrait-example.jpg', 900, 1200, 'jpeg', 0.95));
          } catch {
            toast.error('Couldn’t draw the example image');
          }
        }}
      >
        <Choice
          label="Print sheet"
          value={sheet}
          onChange={setSheet}
          options={[
            { value: 'a4', label: 'A4 sheet' },
            { value: '4x6', label: '4x6 sheet' },
          ]}
        />
      </ToolBar>
      {!source ? (
        <div className="p-4">
          <ImageDrop onFiles={(files) => void take(files[0]!)} hint="JPG, PNG or WebP · face centred, plain light background · stays on your device" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 border-b px-4 py-3 text-[13px] text-muted-foreground">
            {(
              [
                ['Zoom', zoom, setZoom, 1, 2.5, 0.05],
                ['Move left/right', shiftX, setShiftX, -0.4, 0.4, 0.02],
                ['Move up/down', shiftY, setShiftY, -0.4, 0.4, 0.02],
              ] as const
            ).map(([label, value, set, min, max, step]) => (
              <label key={label} className="flex items-center gap-2">
                {label}
                <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="w-[130px]" />
              </label>
            ))}
            <span className="ml-auto">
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
            </span>
          </div>
          <StatusLine
            tone={result && !result.inRange ? 'error' : 'muted'}
            action={
              <span className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={() => void saveSheet()} disabled={!result || busy}>
                  <Download /> Print sheet PDF
                </Button>
                <Button
                  size="sm"
                  onClick={() => result && downloadFile(result.blob, 'passport-photo-35x45mm.jpg', 'image/jpeg')}
                  disabled={!result || busy}
                >
                  <Download /> Save JPG
                </Button>
              </span>
            }
          >
            <span data-testid="passport-result">
              {busy || !result
                ? 'Cropping to 35 x 45 mm…'
                : result.inRange
                  ? `35 x 45 mm (${PASSPORT.widthPx} x ${PASSPORT.heightPx} px), ${kb(result.blob.size)} — inside the 20 to 50 KB range.`
                  : `35 x 45 mm, but ${kb(result.blob.size)} — outside the 20 to 50 KB range. A sharper original helps.`}
            </span>
          </StatusLine>
          {result && (
            <div className="grid gap-4 p-4 sm:grid-cols-[auto_1fr] sm:items-start">
              <img src={result.url} alt="Your passport-size photo" className="mx-auto max-h-[320px] rounded-lg border bg-muted object-contain" style={{ aspectRatio: '35 / 45' }} />
              <ul className="space-y-1.5 text-[13.5px] text-muted-foreground">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Exactly 35 x 45 mm at 300 dpi, cropped, not stretched
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Print sheet with cut lines: print at 100% (actual size), never "fit to page"
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> No background removal and no face editing: offices reject altered photos
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> JPG with photo metadata (EXIF, GPS) left out, made in this tab
                </li>
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}
