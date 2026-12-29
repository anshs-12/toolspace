import { useRef, useState } from 'react';
import { Download, FileUp, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { findIdMatches, type MaskBox } from '@/lib/idTools';
import { baseOptions, pdfjs } from '@/lib/pdfRender';
import { Button } from '@/components/ui/button';
import { useToolRun } from '@/lib/analytics';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import { blobToDataUrl, canvasOf, ctx2d, decodeImage, encodeCanvas } from './imageShared';

interface Page {
  canvas: HTMLCanvasElement;
  url: string;
  /** Page size in PDF points, for the saved PDF. */
  widthPt: number;
  heightPt: number;
  boxes: MaskBox[];
}

/** A made-up sample card, so the tool can be tried without a real document. */
async function sampleCard(): Promise<File> {
  const canvas = canvasOf(1000, 630);
  const ctx = ctx2d(canvas);
  ctx.fillStyle = '#fdf6ec';
  ctx.fillRect(0, 0, 1000, 630);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 1000, 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('SAMPLE ID CARD', 40, 60);
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(40, 140, 220, 280);
  ctx.fillStyle = '#111827';
  ctx.font = '34px sans-serif';
  ctx.fillText('Name: Example Person', 300, 200);
  ctx.fillText('DOB: 01/01/2000', 300, 260);
  ctx.font = 'bold 52px monospace';
  ctx.fillText('2345 6789 0123', 300, 380);
  ctx.font = '30px monospace';
  ctx.fillText('VID 2345 6789 0123 4567', 300, 450);
  ctx.fillText('PAN ABCDE1234F', 300, 510);
  const blob = await encodeCanvas(canvas, 'jpeg', 0.92);
  return new File([blob], 'sample-id-card.jpg', { type: 'image/jpeg' });
}

function burnBoxes(page: Page): HTMLCanvasElement {
  const out = canvasOf(page.canvas.width, page.canvas.height);
  const ctx = ctx2d(out);
  ctx.drawImage(page.canvas, 0, 0);
  ctx.fillStyle = '#000000';
  for (const b of page.boxes) {
    ctx.fillRect(b.x * out.width, b.y * out.height, b.w * out.width, b.h * out.height);
  }
  return out;
}

/**
 * Mask an Aadhaar or PAN before sharing it: first 8 digits hidden, last 4
 * shown. PDFs are searched for the numbers; scans and photos get boxes drawn
 * by hand. The boxes are burnt into the pixels and the saved file is a fresh
 * image or image-only PDF, so there is no text layer left to recover.
 */
export default function MaskIdTool() {
  const [pages, setPages] = useState<Page[]>([]);
  const [current, setCurrent] = useState(0);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(0);
  const pending = useRef<File | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  useToolRun(saved ? `masked ${saved}` : null);

  const page = pages[current];
  const totalBoxes = pages.reduce((n, p) => n + p.boxes.length, 0);

  const loadPdf = async (file: File, pass: string) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const lib = await pdfjs();
    const task = lib.getDocument({ data: bytes.slice(), password: pass || undefined, ...baseOptions() });
    const doc = await task.promise;
    const out: Page[] = [];
    try {
      for (let n = 1; n <= doc.numPages; n++) {
        const sheet = await doc.getPage(n);
        const base = sheet.getViewport({ scale: 1 });
        const scale = Math.min(2.2, 1800 / base.width);
        const view = sheet.getViewport({ scale });
        const canvas = canvasOf(Math.round(view.width), Math.round(view.height));
        const ctx = ctx2d(canvas);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await sheet.render({ canvas, canvasContext: ctx, viewport: view }).promise;
        const boxes: MaskBox[] = [];
        const text = await sheet.getTextContent();
        for (const item of text.items) {
          if (!('str' in item) || !item.str) continue;
          for (const match of findIdMatches(item.str)) {
            // Item geometry in viewport pixels; cover the matched character span.
            const [ix, iy] = view.convertToViewportPoint(item.transform[4]!, item.transform[5]!) as [number, number];
            const w = item.width * scale;
            const h = Math.max(item.height * scale, 10);
            const fromFrac = match.from / item.str.length;
            const toFrac = match.to / item.str.length;
            boxes.push({
              x: (ix + w * fromFrac) / canvas.width,
              y: (iy - h) / canvas.height,
              w: (w * (toFrac - fromFrac)) / canvas.width,
              h: (h * 1.25) / canvas.height,
              kind: match.kind,
            });
          }
        }
        out.push({ canvas, url: await blobToDataUrl(await encodeCanvas(canvas, 'jpeg', 0.9)), widthPt: base.width, heightPt: base.height, boxes });
      }
    } finally {
      void task.destroy();
    }
    return out;
  };

  const take = async (file: File, pass = password) => {
    setBusy(true);
    try {
      let loaded: Page[];
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        loaded = await loadPdf(file, pass);
      } else {
        const bitmap = await decodeImage(file);
        const canvas = canvasOf(bitmap.width, bitmap.height);
        const ctx = ctx2d(canvas);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();
        loaded = [{ canvas, url: await blobToDataUrl(await encodeCanvas(canvas, 'jpeg', 0.9)), widthPt: 595, heightPt: (595 * canvas.height) / canvas.width, boxes: [] }];
      }
      setPages(loaded);
      setCurrent(0);
      setName(file.name);
      setNeedsPassword(false);
      pending.current = null;
      const found = loaded.reduce((n, p) => n + p.boxes.length, 0);
      if (found) toast.success(`Found ${found} number${found === 1 ? '' : 's'} to mask. Check every box, and draw over the QR code too.`);
      else toast('No number found automatically. Draw boxes over what must be hidden.');
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      if (/password/i.test(message) || (e as { name?: string })?.name === 'PasswordException') {
        pending.current = file;
        setNeedsPassword(true);
        toast.error('This PDF is password-protected. Enter its password below; it stays in this tab.');
      } else {
        toast.error(message || `${file.name} couldn't be read`);
      }
    } finally {
      setBusy(false);
    }
  };

  const updateBoxes = (boxes: MaskBox[]) => {
    setPages((prev) => prev.map((p, i) => (i === current ? { ...p, boxes } : p)));
  };

  const at = (e: React.PointerEvent) => {
    const r = layerRef.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };

  const finishDrag = () => {
    if (drag && page) {
      const box: MaskBox = {
        x: Math.min(drag.x0, drag.x1),
        y: Math.min(drag.y0, drag.y1),
        w: Math.abs(drag.x1 - drag.x0),
        h: Math.abs(drag.y1 - drag.y0),
        kind: 'Manual',
      };
      if (box.w > 0.01 && box.h > 0.01) updateBoxes([...page.boxes, box]);
    }
    setDrag(null);
  };

  const base = name.replace(/\.[^.]+$/, '') || 'id-card';

  const saveJpg = async () => {
    if (!page) return;
    const blob = await encodeCanvas(burnBoxes(page), 'jpeg', 0.92);
    downloadFile(blob, `${base}-masked.jpg`, 'image/jpeg');
    setSaved(blob.size);
  };

  const savePdf = async () => {
    if (!pages.length) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      for (const p of pages) {
        const jpg = await encodeCanvas(burnBoxes(p), 'jpeg', 0.92);
        const img = await doc.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        const sheet = doc.addPage([p.widthPt, p.heightPt]);
        sheet.drawImage(img, { x: 0, y: 0, width: p.widthPt, height: p.heightPt });
      }
      const bytes = await doc.save();
      downloadFile(bytes as unknown as BlobPart, `${base}-masked.pdf`, 'application/pdf');
      setSaved(bytes.length);
    } catch {
      toast.error('The PDF could not be made');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ToolBar
        onExample={async () => {
          const file = await sampleCard();
          await take(file);
          // The sample is a picture, so show where the boxes go by hand
          setPages((prev) =>
            prev.map((p) => ({
              ...p,
              boxes: [
                { x: 0.29, y: 0.52, w: 0.34, h: 0.1, kind: 'Aadhaar' },
                { x: 0.29, y: 0.66, w: 0.38, h: 0.07, kind: 'VID' },
                { x: 0.29, y: 0.76, w: 0.17, h: 0.07, kind: 'PAN' },
              ],
            })),
          );
        }}
      />
      <div className="border-b bg-amber-50 px-4 py-3 text-[13.5px] leading-snug text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        This is not UIDAI and the result is not the official masked Aadhaar. For the signed version, download masked Aadhaar from{' '}
        <a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
          myAadhaar
        </a>
        . Mask only your own documents, check the preview before sharing, and remember a bank or office may still ask for full e-KYC.
      </div>
      {!page ? (
        <div className="p-4">
          <div
            onDragOver={(e) => {
              if (![...e.dataTransfer.types].includes('Files')) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file) void take(file);
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center"
          >
            <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-[13.5px]">
              Drop your e-Aadhaar PDF, PAN or a photo of the card here, or{' '}
              <label className="cursor-pointer font-medium underline underline-offset-4">
                choose a file
                <input
                  type="file"
                  hidden
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  aria-label="Choose an ID document"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void take(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </p>
            <p className="font-mono text-[11.5px] text-faint">PDF, JPG, PNG or WebP · your document never leaves this device</p>
          </div>
          {needsPassword && (
            <form
              className="mt-4 flex flex-wrap items-end gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (pending.current) void take(pending.current, password);
              }}
            >
              <label className="flex flex-col gap-1 text-[13px] text-muted-foreground">
                PDF password (e-Aadhaar: first 4 letters of your name in capitals + birth year)
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  className="h-9 w-[260px] rounded-lg border bg-background px-2 font-mono text-[14px] outline-none focus-visible:border-ring"
                />
              </label>
              <Button type="submit" size="sm" disabled={busy}>
                Open PDF
              </Button>
              <span className="text-[12.5px] text-muted-foreground">The password is used in this tab only and never stored or sent.</span>
            </form>
          )}
        </div>
      ) : (
        <>
          <StatusLine
            tone="muted"
            action={
              <span className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={() => void saveJpg()} disabled={busy || !totalBoxes}>
                  <Download /> Save JPG
                </Button>
                <Button size="sm" onClick={() => void savePdf()} disabled={busy || !totalBoxes}>
                  <Download /> Save PDF
                </Button>
              </span>
            }
          >
            <span data-testid="mask-status">
              {totalBoxes
                ? `${totalBoxes} box${totalBoxes === 1 ? '' : 'es'} will be burnt into the picture. Draw over the QR code and anything else private, then check every page.`
                : 'Draw a box over the first 8 digits, the QR code, and anything else that should not be shared.'}
            </span>
          </StatusLine>
          {pages.length > 1 && (
            <div className="flex items-center gap-2 border-b px-4 py-2">
              {pages.map((_, i) => (
                <Button key={i} size="sm" variant={i === current ? 'default' : 'outline'} onClick={() => setCurrent(i)}>
                  Page {i + 1}
                </Button>
              ))}
            </div>
          )}
          <div className="p-4">
            <div className="relative mx-auto w-full max-w-[760px] border bg-white shadow-sm">
              <img src={page.url} alt="Your document, ready to mask" className="block h-auto w-full" draggable={false} />
              <div
                ref={layerRef}
                className="absolute inset-0 cursor-crosshair touch-pinch-zoom select-none"
                data-testid="mask-layer"
                onPointerDown={(e) => {
                  if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const p = at(e);
                  setDrag({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
                }}
                onPointerMove={(e) => {
                  if (!drag) return;
                  const p = at(e);
                  setDrag({ ...drag, x1: p.x, y1: p.y });
                }}
                onPointerUp={finishDrag}
                onPointerCancel={() => setDrag(null)}
              >
                {page.boxes.map((box, i) => (
                  <div
                    key={i}
                    className="absolute bg-black"
                    style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
                    data-testid="mask-box"
                  >
                    <button
                      type="button"
                      aria-label={`Remove ${box.kind} box ${i + 1}`}
                      onClick={() => updateBoxes(page.boxes.filter((_, j) => j !== i))}
                      className="absolute -top-4 -right-4 grid size-5 place-items-center rounded-full border border-white bg-black text-white"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {drag && (
                  <div
                    className="pointer-events-none absolute bg-black/50"
                    style={{
                      left: `${Math.min(drag.x0, drag.x1) * 100}%`,
                      top: `${Math.min(drag.y0, drag.y1) * 100}%`,
                      width: `${Math.abs(drag.x1 - drag.x0) * 100}%`,
                      height: `${Math.abs(drag.y1 - drag.y0) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>
            <div className="mx-auto mt-3 flex w-full max-w-[760px] flex-wrap items-center gap-3 text-[13px] text-muted-foreground">
              <span>
                {name} · page {current + 1} of {pages.length}
                {page.boxes.length ? ` · hiding: ${[...new Set(page.boxes.map((b) => b.kind))].join(', ')}` : ''}
              </span>
              <span className="ml-auto flex gap-2">
                <IconButton label="Clear boxes on this page" onClick={() => updateBoxes([])}>
                  <Trash2 />
                </IconButton>
                <IconButton
                  label="Choose another document"
                  onClick={() => {
                    setPages([]);
                    setName('');
                    setPassword('');
                  }}
                >
                  <X />
                </IconButton>
              </span>
            </div>
          </div>
        </>
      )}
    </>
  );
}
