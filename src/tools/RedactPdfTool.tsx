import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, FileUp, Search, Trash2, X } from 'lucide-react';
import type { PDFDocumentProxy, PageViewport } from 'pdfjs-dist';
import { toast } from 'sonner';
import { findText, planRedaction, readGlyphs, redactPdf, type Box, type Glyph, type PageBox, type PagePlan, type Redaction } from '@/lib/pdfRedact';
import { browserReader, checkRedaction, pictureOf, type CheckResult } from '@/lib/pdfRedactCheck';
import { baseOptions, pdfjs } from '@/lib/pdfRender';
import { Button } from '@/components/ui/button';
import { useToolRun } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { IconButton, LinkInput, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';

/** A short letter with things worth removing. Every detail in it is made up. */
async function sampleLetter(): Promise<File> {
  const { PDFDocument, StandardFonts } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const one = doc.addPage([595, 842]);
  one.drawText('Tenancy reference', { x: 64, y: 760, size: 20, font: bold });
  [
    'To whom it may concern,',
    '',
    'Maya Example rented the flat at 14 Sample Street from 2021 to 2025.',
    'The rent of 1,250 a month was always paid on time, from the account',
    'GB00 TEST 0000 0000 0000 00.',
    '',
    'You can reach Maya Example on 020 7946 0000 or at maya@example.com.',
  ].forEach((line, i) => one.drawText(line, { x: 64, y: 710 - i * 22, size: 12, font }));
  const two = doc.addPage([595, 842]);
  two.drawText('Notes', { x: 64, y: 760, size: 20, font: bold });
  two.drawText('Deposit returned in full to Maya Example on 3 March.', { x: 64, y: 710, size: 12, font });
  return new File([(await doc.save()) as unknown as BlobPart], 'reference.pdf', { type: 'application/pdf' });
}

const jpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Uint8Array>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? void blob.arrayBuffer().then((b) => resolve(new Uint8Array(b))) : reject(new Error('The page could not be drawn'))), 'image/jpeg', 0.92),
  );

const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`;

/** One page with its boxes. Drag to add a box; what will go is shown before anything is saved. */
function PageView({ doc, page, boxes, plan, onAdd, onRemove }: { doc: PDFDocumentProxy; page: number; boxes: PageBox[]; plan: PagePlan | undefined; onAdd: ((box: Box) => void) | null; onRemove: (box: PageBox) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<PageViewport | null>(null);
  const [drag, setDrag] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);

  useEffect(() => {
    let stale = false;
    let task: { cancel(): void } | null = null;
    void (async () => {
      const sheet = await doc.getPage(page + 1);
      const canvas = canvasRef.current;
      if (stale || !canvas) return;
      const size = sheet.getViewport({ scale: 1 });
      const view = sheet.getViewport({ scale: Math.min(1400 / size.width, 1800 / size.height) });
      canvas.width = Math.round(view.width);
      canvas.height = Math.round(view.height);
      const context = canvas.getContext('2d');
      if (!context) return;
      setViewport(view);
      const render = sheet.render({ canvas, canvasContext: context, viewport: view });
      task = render;
      // A cancelled drawing rejects; the page has moved on by then
      await render.promise.catch(() => {});
    })();
    return () => {
      stale = true;
      task?.cancel();
    };
  }, [doc, page]);

  /** A box in page points as percentages of the page shown. */
  const style = (box: Box) => {
    if (!viewport) return {};
    const [ax, ay] = viewport.convertToViewportPoint(box.x, box.y) as [number, number];
    const [bx, by] = viewport.convertToViewportPoint(box.x + box.width, box.y + box.height) as [number, number];
    const pc = (n: number, of: number) => `${(n / of) * 100}%`;
    return { left: pc(Math.min(ax, bx), viewport.width), top: pc(Math.min(ay, by), viewport.height), width: pc(Math.abs(ax - bx), viewport.width), height: pc(Math.abs(ay - by), viewport.height) };
  };
  const at = (e: React.PointerEvent) => {
    const r = layerRef.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const finish = () => {
    if (drag && viewport) {
      const [ax, ay] = viewport.convertToPdfPoint(drag.x0 * viewport.width, drag.y0 * viewport.height) as [number, number];
      const [bx, by] = viewport.convertToPdfPoint(drag.x1 * viewport.width, drag.y1 * viewport.height) as [number, number];
      const box = { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(ax - bx), height: Math.abs(ay - by) };
      // Smaller than this is a click that slipped, not a box
      if (box.width > 3 && box.height > 3) onAdd?.(box);
    }
    setDrag(null);
  };

  return (
    <div className="relative mx-auto w-full max-w-[720px] border bg-white shadow-sm">
      <canvas ref={canvasRef} className="block h-auto w-full" role="img" aria-label={`Page ${page + 1}`} />
      <div
        ref={layerRef}
        className={cn('absolute inset-0 select-none', onAdd && 'cursor-crosshair touch-pinch-zoom')}
        data-testid="redact-layer"
        onPointerDown={(e) => {
          if (!onAdd || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const { x, y } = at(e);
          setDrag({ x0: x, y0: y, x1: x, y1: y });
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          const { x, y } = at(e);
          setDrag({ ...drag, x1: x, y1: y });
        }}
        onPointerUp={finish}
        onPointerCancel={() => setDrag(null)}
      >
        {plan?.letters.map((box, i) => <span key={i} className="pointer-events-none absolute bg-rose-500/35" style={style(box)} />)}
        {boxes.map((box, i) => (
          <div key={i} className="absolute border border-black bg-black/55" style={style(box)} data-testid="redact-box">
            <button
              type="button"
              aria-label={`Remove box ${i + 1} on page ${page + 1}`}
              onClick={() => onRemove(box)}
              className="absolute -top-4 -right-4 grid size-5 place-items-center rounded-full border border-white bg-black text-white before:absolute before:-inset-2"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </div>
        ))}
        {drag && (
          <div
            className="pointer-events-none absolute border border-black bg-black/40"
            style={{ left: `${Math.min(drag.x0, drag.x1) * 100}%`, top: `${Math.min(drag.y0, drag.y1) * 100}%`, width: `${Math.abs(drag.x1 - drag.x0) * 100}%`, height: `${Math.abs(drag.y1 - drag.y0) * 100}%` }}
          />
        )}
      </div>
    </div>
  );
}

interface Loaded {
  name: string;
  bytes: Uint8Array;
  doc: PDFDocumentProxy;
  glyphs: Glyph[][];
}

export default function RedactPdfTool() {
  const [file, setFile] = useState<Loaded | null>(null);
  const [page, setPage] = useState(0);
  const [boxes, setBoxes] = useState<PageBox[]>([]);
  const [plans, setPlans] = useState<PagePlan[]>([]);
  const [phrase, setPhrase] = useState('');
  const [found, setFound] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<{ result: Redaction; check: CheckResult; doc: PDFDocumentProxy } | null>(null);
  useToolRun(done ? `redacted ${done.result.bytes.length}` : null);

  const change = useCallback((next: PageBox[]) => {
    setBoxes(next);
    // A finished file belongs to the boxes it was made from
    setDone(null);
    setError(null);
  }, []);

  const take = async (picked: File) => {
    setBusy('Reading the file…');
    setError(null);
    try {
      const bytes = new Uint8Array(await picked.arrayBuffer());
      const glyphs = await readGlyphs(bytes);
      const doc = await (await pdfjs()).getDocument({ data: bytes.slice(), ...baseOptions() }).promise;
      setFile({ name: picked.name, bytes, doc, glyphs });
      setPage(0);
      setPlans([]);
      setFound(null);
      change([]);
    } catch (e) {
      setFile(null);
      setError(e instanceof Error ? e.message : 'The file could not be read');
    }
    setBusy(null);
  };
  useEffect(() => () => void file?.doc.loadingTask.destroy(), [file]);
  useEffect(() => () => void done?.doc.loadingTask.destroy(), [done]);

  // What each box would do, worked out again shortly after the last change
  useEffect(() => {
    if (!file) return;
    let stale = false;
    const timer = setTimeout(() => {
      planRedaction(file.bytes, boxes).then(
        (next) => !stale && setPlans(next),
        (e: Error) => !stale && setError(e.message),
      );
    }, 120);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [file, boxes]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !phrase.trim()) return;
    const hits = findText(file.glyphs, phrase);
    const fresh = hits.filter((h) => !boxes.some((b) => b.page === h.page && Math.abs(b.x - h.x) < 0.5 && Math.abs(b.y - h.y) < 0.5 && Math.abs(b.width - h.width) < 0.5));
    const pages = new Set(hits.map((h) => h.page)).size;
    setFound(hits.length ? `${hits.length === 1 ? '1 box' : `${hits.length.toLocaleString('en-US')} boxes`} on ${plural(pages, 'page')}. Look through them: a different spelling, or words inside a picture, are not found.` : 'Not found. It may be spelled differently, split by a line break or be part of a picture.');
    if (fresh.length) {
      change([...boxes, ...fresh]);
      setPage(fresh[0]!.page);
    }
  };

  const blocked = plans.filter((p) => p.mode === 'blocked');
  const pictures = plans.filter((p) => p.mode === 'picture');
  const nothing = plans.filter((p) => p.mode === 'text' && !p.removed.length);
  const current = useMemo(() => plans.length === new Set(boxes.map((b) => b.page)).size, [plans, boxes]);

  const redact = async () => {
    if (!file) return;
    setBusy('Removing the text, then opening the result to check it…');
    setError(null);
    setDone(null);
    try {
      const reader = await browserReader();
      const result = await redactPdf(file.bytes, boxes, pictureOf(reader, file.bytes, jpeg));
      const check = await checkRedaction(reader, file.bytes, result);
      if (!check.ok) throw new Error(`The result did not pass its check, so there is no file to download. ${check.problems.join('. ')}.`);
      setDone({ result, check, doc: await (await pdfjs()).getDocument({ data: result.bytes.slice(), ...baseOptions() }).promise });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The PDF could not be redacted');
    }
    setBusy(null);
  };

  if (!file) {
    return (
      <>
        <ToolBar onExample={async () => take(await sampleLetter())} />
        <div className="p-4">
          <div
            onDragOver={(e) => {
              if (![...e.dataTransfer.types].includes('Files')) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }}
            onDrop={(e) => {
              e.preventDefault();
              const picked = [...e.dataTransfer.files].find((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
              if (picked) void take(picked);
              else toast.error('Drop a PDF file');
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center"
          >
            <FileUp className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-[13.5px]">
              Drop a PDF here, or{' '}
              <label className="cursor-pointer font-medium underline underline-offset-4">
                choose a file
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="sr-only"
                  aria-label="Choose a PDF"
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    if (picked) void take(picked);
                  }}
                />
              </label>
            </p>
            <LinkInput onFile={take} hint="Paste a direct link to a PDF." />
            <p className="font-mono text-[11.5px] text-faint">PDF only · read on your device</p>
          </div>
        </div>
        {error && <StatusLine tone="error">{error}</StatusLine>}
        {busy && <StatusLine tone="muted">{busy}</StatusLine>}
      </>
    );
  }

  const total = file.doc.numPages;
  const onPage = boxes.filter((b) => b.page === page);
  return (
    <>
      <ToolBar onExample={async () => take(await sampleLetter())}>
        <form onSubmit={search} className="flex min-w-0 items-center gap-2" role="search">
          <input
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            aria-label="Find text to redact"
            placeholder="A name, number or address"
            autoComplete="off"
            className="h-8 w-[220px] min-w-0 rounded-md border bg-background px-2.5 text-[13px] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
          <Button type="submit" variant="outline" size="sm" disabled={!phrase.trim()}>
            <Search /> Box every match
          </Button>
        </form>
      </ToolBar>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 font-mono text-[12.5px]">
        <span className="min-w-0 truncate">{file.name}</span>
        <span className="flex items-center gap-1">
          <IconButton label="Previous page" onClick={() => setPage(page - 1)} disabled={page === 0}>
            <ChevronLeft />
          </IconButton>
          <span aria-live="polite">
            Page {page + 1} of {total}
          </span>
          <IconButton label="Next page" onClick={() => setPage(page + 1)} disabled={page === total - 1}>
            <ChevronRight />
          </IconButton>
        </span>
        <span className="ml-auto flex items-center gap-2">
          {done ? (
            <Button variant="ghost" size="sm" onClick={() => setDone(null)}>
              Back to the boxes
            </Button>
          ) : (
            boxes.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => change([])}>
                <Trash2 /> Clear boxes
              </Button>
            )
          )}
          <Button size="sm" onClick={() => void redact()} disabled={!boxes.length || !!busy || blocked.length > 0 || !current || !!done}>
            Redact
          </Button>
          <IconButton label="Choose another PDF" onClick={() => setFile(null)}>
            <X />
          </IconButton>
        </span>
      </div>

      {error ? (
        <StatusLine tone="error">{error}</StatusLine>
      ) : busy ? (
        <StatusLine tone="muted">{busy}</StatusLine>
      ) : done ? (
        <StatusLine
          tone="ok"
          action={
            <Button size="sm" onClick={() => downloadFile(new Blob([done.result.bytes as unknown as BlobPart], { type: 'application/pdf' }), `${file.name.replace(/\.pdf$/i, '')}-redacted.pdf`, 'application/pdf')}>
              <Download /> Download redacted PDF
            </Button>
          }
        >
          Done, and checked. This is the new file: the text under the boxes is not in it.
        </StatusLine>
      ) : (
        <StatusLine tone="muted">{found ?? (boxes.length ? 'Red shows every letter that will go. A letter a box only touches goes whole.' : 'Drag a box over anything that should go, or type it above to box every match.')}</StatusLine>
      )}

      {plans.length > 0 && boxes.length > 0 && (
        <section aria-label={done ? 'What was done' : 'What will happen'} className="border-b px-4 py-3 text-[13px]">
          <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto">
            {plans.map((plan) => (
              <li key={plan.page} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <button type="button" onClick={() => setPage(plan.page)} className="font-mono font-semibold underline-offset-4 hover:underline">
                  Page {plan.page + 1}
                </button>
                <span className={cn(plan.mode === 'text' ? 'text-muted-foreground' : plan.mode === 'picture' ? 'text-amber-700 dark:text-amber-400' : 'text-del')}>
                  {plan.mode === 'text'
                    ? plan.removed.length
                      ? done ? 'Text removed:' : 'Text to remove:'
                      : 'No text under the box. Lines and shapes wholly inside it go, and it is painted black.'
                    : plan.mode === 'picture'
                      ? `${plan.reasons.join('. ')}, so the whole page ${done ? 'was turned' : 'will be turned'} into a picture with the boxes burnt in. None of its text can be selected afterwards.`
                      : `Cannot be redacted. ${plan.reasons.join('. ')}.`}
                </span>
                {plan.mode === 'text' && plan.removed.map((line, i) => <code key={i} className="rounded bg-muted px-1.5 py-0.5 text-[12px] break-all">{line}</code>)}
              </li>
            ))}
          </ul>
          {blocked.length > 0 && <p className="mt-2 text-muted-foreground">Remove the boxes on {blocked.length === 1 ? 'that page' : 'those pages'} to redact the rest.</p>}
          {!done && pictures.length > 0 && nothing.length === 0 && <p className="mt-2 text-muted-foreground">A picture page is not text redaction. It is the only safe choice where a drawing, a scan or an unusual font is involved.</p>}
          {done && done.result.cleaned.length > 0 && <p className="mt-2 text-muted-foreground">Also taken out of the file: {done.result.cleaned.join(', ')}.</p>}
          {done && done.check.alsoOn.length > 0 && (
            <div className="mt-2 text-amber-700 dark:text-amber-400" role="note">
              Still readable elsewhere, where there is no box:{' '}
              {done.check.alsoOn.slice(0, 8).map(({ text, pages }) => `“${text.length > 60 ? `${text.slice(0, 60)}…` : text}” on page ${pages.map((p) => p + 1).join(', ')}`).join('; ')}.
            </div>
          )}
        </section>
      )}

      <div className="bg-muted/40 p-3 sm:p-5">
        <PageView
          key={`${page} ${done ? 'after' : 'before'}`}
          // Once it is done, the page shown is the page in the new file, not a preview of it
          doc={done?.doc ?? file.doc}
          page={page}
          boxes={done ? [] : onPage}
          plan={boxes.length && !done ? plans.find((p) => p.page === page) : undefined}
          onAdd={done ? null : (box) => change([...boxes, { ...box, page }])}
          onRemove={(box) => change(boxes.filter((b) => b !== box))}
        />
      </div>
    </>
  );
}
