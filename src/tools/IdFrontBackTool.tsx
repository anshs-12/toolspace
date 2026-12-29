import { useEffect, useRef, useState } from 'react';
import { Check, Download, RotateCw, X } from 'lucide-react';
import { toast } from 'sonner';
import { fitInRange } from '@/lib/examPhoto';
import { A4, idPageLayout, MM_TO_PT } from '@/lib/idTools';
import { Button } from '@/components/ui/button';
import { useToolRun } from '@/lib/analytics';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import { blobToDataUrl, canvasOf, ctx2d, decodeImage, encodeCanvas, ImageDrop, sampleFile } from './imageShared';

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
/** A4 at 200 dpi: crisp for print, still small enough to fit under 200 KB as JPG. */
const PAGE_W = 1654;
const PAGE_H = 2339;

interface Side {
  file: File;
  bitmap: ImageBitmap;
  turns: number;
}

/**
 * Both sides of an ID card on one A4 page, for the single upload slot or the
 * one photocopy every KYC desk asks for. Saved as a JPG under 200 KB or an
 * A4 PDF, with space below to sign.
 */
export default function IdFrontBackTool() {
  const [front, setFront] = useState<Side | null>(null);
  const [back, setBack] = useState<Side | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const open = useRef<ImageBitmap[]>([]);
  useToolRun(result && !busy ? `id page ${result.blob.size}` : null);

  const take = async (file: File, set: (s: Side | null) => void) => {
    try {
      const bitmap = await decodeImage(file);
      open.current.push(bitmap);
      set({ file, bitmap, turns: 0 });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : `${file.name} couldn't be read`);
    }
  };

  const drawPage = (): HTMLCanvasElement => {
    const canvas = canvasOf(PAGE_W, PAGE_H);
    const ctx = ctx2d(canvas);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    const layout = idPageLayout();
    const px = PAGE_W / A4.widthMm;
    const drawSide = (side: Side, at: { x: number; y: number }) => {
      const w = layout.cardW * px;
      const h = layout.cardH * px;
      const x = at.x * px;
      const y = at.y * px;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((side.turns * Math.PI) / 2);
      const sideways = side.turns % 2 === 1;
      const scale = Math.max((sideways ? h : w) / side.bitmap.width, (sideways ? w : h) / side.bitmap.height);
      ctx.drawImage(side.bitmap, (-side.bitmap.width * scale) / 2, (-side.bitmap.height * scale) / 2, side.bitmap.width * scale, side.bitmap.height * scale);
      ctx.restore();
      ctx.strokeStyle = '#d4d4d8';
      ctx.strokeRect(x, y, w, h);
    };
    if (front) drawSide(front, layout.front);
    if (back) drawSide(back, layout.back);
    return canvas;
  };

  useEffect(() => {
    if (!front && !back) {
      setResult(null);
      return;
    }
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const canvas = drawPage();
        const fit = await fitInRange(0, 200_000, async (quality) => {
          const blob = await encodeCanvas(canvas, 'jpeg', quality);
          return { data: blob, bytes: blob.size };
        });
        if (!cancelled) setResult({ blob: fit.data, url: await blobToDataUrl(fit.data) });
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
    // drawPage reads front/back
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [front, back]);

  useEffect(
    () => () => {
      for (const bitmap of open.current) bitmap.close();
    },
    [],
  );

  const savePdf = async () => {
    if (!front && !back) return;
    setBusy(true);
    try {
      const jpg = await encodeCanvas(drawPage(), 'jpeg', 0.92);
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
      const page = doc.addPage([A4.widthMm * MM_TO_PT, A4.heightMm * MM_TO_PT]);
      page.drawImage(img, { x: 0, y: 0, width: A4.widthMm * MM_TO_PT, height: A4.heightMm * MM_TO_PT });
      const bytes = await doc.save();
      downloadFile(bytes as unknown as BlobPart, 'id-front-back-a4.pdf', 'application/pdf');
    } catch {
      toast.error('The PDF could not be made');
    } finally {
      setBusy(false);
    }
  };

  const slot = (label: string, side: Side | null, set: (s: Side | null) => void) => (
    <div className="min-w-0 flex-1">
      <p className="mb-2 text-[13px] font-medium">{label}</p>
      {!side ? (
        <ImageDrop compact onFiles={(files) => void take(files[0]!, set)} hint={`${label} of the card · stays on your device`} />
      ) : (
        <div className="flex items-center gap-2 rounded-xl border px-3 py-2.5 font-mono text-[12.5px]">
          <span className="min-w-0 truncate">{side.file.name}</span>
          <span className="ml-auto flex shrink-0 gap-1">
            <IconButton label={`Rotate ${label.toLowerCase()}`} onClick={() => set({ ...side, turns: (side.turns + 1) % 4 })}>
              <RotateCw />
            </IconButton>
            <IconButton label={`Remove ${label.toLowerCase()}`} onClick={() => set(null)}>
              <X />
            </IconButton>
          </span>
        </div>
      )}
    </div>
  );

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(await sampleFile('id-front-example.jpg', 1000, 630, 'jpeg', 0.95), setFront);
            await take(await sampleFile('id-back-example.jpg', 1000, 630, 'jpeg', 0.9), setBack);
          } catch {
            toast.error('Couldn’t draw the example images');
          }
        }}
      />
      <div className="flex flex-col gap-4 p-4 sm:flex-row">
        {slot('Front', front, setFront)}
        {slot('Back', back, setBack)}
      </div>
      {(front || back) && (
        <>
          <StatusLine
            tone="muted"
            action={
              <span className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={() => void savePdf()} disabled={!result || busy}>
                  <Download /> Save A4 PDF
                </Button>
                <Button size="sm" onClick={() => result && downloadFile(result.blob, 'id-front-back.jpg', 'image/jpeg')} disabled={!result || busy}>
                  <Download /> Save JPG
                </Button>
              </span>
            }
          >
            <span data-testid="id-page-result">
              {busy || !result
                ? 'Laying out the A4 page…'
                : `One A4 page, JPG ${kb(result.blob.size)} — under the 200 KB portal cap, with room below to sign.`}
            </span>
          </StatusLine>
          {result && (
            <div className="grid gap-4 p-4 sm:grid-cols-[auto_1fr] sm:items-start">
              <img src={result.url} alt="Both sides of the card on one A4 page" className="mx-auto max-h-[420px] rounded-lg border bg-white object-contain" style={{ aspectRatio: '210 / 297' }} />
              <ul className="space-y-1.5 text-[13.5px] text-muted-foreground">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Both sides at card shape, enlarged for legibility, space below for self-attestation
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Sharing it wider than one desk? Mask the number first with the Mask Aadhaar tool
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> A printout is a copy, not an official document
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> Made in this tab; the card photos were never uploaded
                </li>
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}
