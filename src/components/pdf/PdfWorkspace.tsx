import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Crop, Download, Droplet, FileArchive, FileImage, FilePlus2, FileText, FileUp, Files, Grid2x2, Highlighter, ImagePlus, Images, Move as MoveIcon, Pencil, Hash, Layers, PanelTop, RotateCcw, RotateCw, Scaling, Scissors, Split, Square, Stamp, Trash2, Type, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { defaultSlots, organizePdf, type Slot } from '@/lib/pdfOrganize';
import { pdfErrorMessage } from '@/lib/pdfError';
import { nUpPdf, type Order } from '@/lib/pdfNup';
import { rasterizePdf, showSize, sizeChange } from '@/lib/pdfRaster';
import { flattenPdf } from '@/lib/pdfFlatten';
import { mergePdfs } from '@/lib/pdfMerge';
import { PDFDocument } from 'pdf-lib';
import { canvasOf, ctx2d, decodeImage } from '@/tools/imageShared';
import { cropPdf } from '@/lib/pdfCrop';
import { fillTokens } from '@/lib/pdfHeader';
import { extractJpegs, imageName, type EmbeddedImage } from '@/lib/pdfImages2';
import { SHEETS, resizePdf, type SheetName } from '@/lib/pdfResize';
import { baseOptions, pdfjs, renderPdfPages, type RenderedPage, type RenderFormat } from '@/lib/pdfRender';
import { downloadFile } from '@/tools/shared';
import { samplePdf } from '@/tools/pdfSample';
import { cn } from '@/lib/utils';
import { applyMarks, applyNumbers, applyRunningHeads, applyWatermark, type Mark, type Numbering, type RunningHeads, type Watermark } from './marks';
import { moveTextInPdf, type TextMove } from '@/lib/pdfMoveText';

/** The operation the page arrived with; the proof ships rotate, delete and reorder. */
export type PdfOperation = 'rotate' | 'delete' | 'reorder';

type Doc = import('pdfjs-dist').PDFDocumentProxy;

/** A line of text that is already on the page, where the page itself puts it. */
interface LineItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A page's lines, and the viewport that turns its points into places on screen. */
interface LineSheet {
  items: LineItem[];
  unit: import('pdfjs-dist').PageViewport;
}

/** A line the user picked up and dropped somewhere else. */
interface LineMove extends TextMove {
  id: string;
  label: string;
}

/** "12 points right and 30 points up", for the row that names the move. */
function describeLineMove(move: TextMove): string {
  const across = Math.round(move.dx);
  const down = Math.round(move.dy);
  if (!across && !down) return 'Drag it to where it should go.';
  const parts = [across ? `${Math.abs(across)} points ${across > 0 ? 'right' : 'left'}` : '', down ? `${Math.abs(down)} points ${down > 0 ? 'up' : 'down'}` : ''];
  return `Moved ${parts.filter(Boolean).join(' and ')}.`;
}

/**
 * One page of a document, drawn by pdf.js. The rotation is the page's own turn plus
 * whatever the workspace has applied, so a turned page shows turned at once.
 */
function PageCanvas({ doc, pageNumber, rotation, width, className, preview }: { doc: Doc; pageNumber: number; rotation: number; width: number; className?: string; preview?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await doc.getPage(pageNumber);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const unit = page.getViewport({ scale: 1, rotation });
      const scale = (width / unit.width) * dpr;
      const viewport = page.getViewport({ scale, rotation });
      const canvas = ref.current;
      if (!canvas || cancelled) return;
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      setHeight(Math.round(viewport.height / dpr));
      const context = canvas.getContext('2d');
      if (!context) return;
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: context, viewport }).promise;
      page.cleanup();
    })().catch(() => {
      // A page that will not draw leaves its blank frame; the rest of the document still works
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNumber, rotation, width]);

  return (
    <>
      <canvas ref={ref} className={className} style={{ width, height: height || undefined }} aria-label={`Page ${pageNumber}`} />
      {/* A page whose text has been moved shows the page as it will be saved, not as it arrived. */}
      {preview && <img src={preview} alt="" className="pointer-events-none absolute inset-0 size-full" />}
    </>
  );
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * One mark on a page: drag it to move, drag its corner to resize. It is drawn over
 * the page at the place the download draws it, so what is on screen is what the file gets.
 */
function MarkBox({ mark, selected, onSelect, onChange }: { mark: Mark; selected: boolean; onSelect: () => void; onChange: (patch: Partial<Mark>) => void }) {
  const drag = useRef<{ mode: 'move' | 'resize'; px: number; py: number; x: number; y: number; w: number; h: number; rect: DOMRect } | null>(null);

  const begin = (mode: 'move' | 'resize') => (event: React.PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    const box = (event.currentTarget as HTMLElement).closest('[data-page-box]');
    if (!box) return;
    drag.current = { mode, px: event.clientX, py: event.clientY, x: mark.x, y: mark.y, w: mark.w, h: mark.h, rect: box.getBoundingClientRect() };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    onSelect();
  };

  const move = (event: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = (event.clientX - d.px) / d.rect.width;
    const dy = (event.clientY - d.py) / d.rect.height;
    if (d.mode === 'move') onChange({ x: clamp01(Math.min(d.x + dx, 1 - d.w)), y: clamp01(Math.min(d.y + dy, 1 - d.h)) });
    else onChange({ w: Math.max(0.05, Math.min(1 - d.x, d.w + dx)), h: Math.max(0.02, Math.min(1 - d.y, d.h + dy)) });
  };

  return (
    <span
      role="presentation"
      onPointerDown={begin('move')}
      onPointerMove={move}
      onPointerUp={() => (drag.current = null)}
      className={cn('absolute cursor-move touch-none', mark.kind === 'cover' ? 'bg-white' : 'text-left', selected ? 'ring-2 ring-sky-500' : 'ring-1 ring-transparent hover:ring-sky-400/60')}
      style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%`, width: `${mark.w * 100}%`, height: `${mark.h * 100}%`, color: mark.color, fontSize: mark.size, lineHeight: 1.25, overflow: 'hidden', whiteSpace: 'pre-wrap' }}
    >
      {mark.kind === 'text' && selected ? (
        <textarea
          autoFocus
          value={mark.text}
          onChange={(event) => onChange({ text: event.target.value })}
          placeholder="Type here"
          aria-label="Text on the page"
          className="size-full resize-none bg-transparent p-0 outline-none"
          style={{ color: mark.color, fontSize: mark.size, lineHeight: 1.25 }}
          onPointerDown={(event) => event.stopPropagation()}
        />
      ) : mark.kind === 'text' ? (
        mark.text
      ) : null}
      {selected && (
        <span
          onPointerDown={begin('resize')}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
          className="absolute -right-1 -bottom-1 size-3 cursor-nwse-resize rounded-sm border border-white bg-sky-500"
        />
      )}
    </span>
  );
}

/**
 * The PDF workspace: the document is opened once, its pages are on screen, and the
 * operations act on those pages in place. Nothing is written until Download.
 */
/** What the page arrives with open: the operation, or one of the actions in the toolbar. */
export type WorkspaceStart =
  | PdfOperation
  | 'nup'
  | 'gray'
  | 'flat'
  | 'resize'
  | 'img'
  | 'merge'
  | 'watermark'
  | 'heads'
  | 'split'
  | 'numbers'
  | 'text'
  | 'extract'
  | 'compress'
  | 'crop'
  | 'images'
  | 'addImages';

export default function PdfWorkspace({ operation = 'rotate', startWith }: { operation?: PdfOperation; startWith?: WorkspaceStart }) {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState('document.pdf');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [past, setPast] = useState<Slot[][]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [numbering, setNumbering] = useState<Numbering>({ on: startWith === 'numbers', position: 'bottom-center', start: 1, size: 10 });
  const [showNumbering, setShowNumbering] = useState(startWith === 'numbers');
  const [splitMode, setSplitMode] = useState(startWith === 'split');
  const [watermark, setWatermark] = useState<Watermark>({ on: startWith === 'watermark', text: 'DRAFT', scale: 0.6, opacity: 0.15 });
  const [heads, setHeads] = useState<RunningHeads>({ on: startWith === 'heads', header: '', footer: '', size: 9 });
  const [panel, setPanel] = useState<null | 'watermark' | 'heads' | 'nup' | 'gray' | 'flat' | 'resize' | 'img' | 'merge' | 'text' | 'extract' | 'compress' | 'crop' | 'images' | 'addImages'>(
    startWith && ['nup', 'gray', 'flat', 'resize', 'img', 'merge', 'watermark', 'heads', 'text', 'extract', 'compress', 'crop', 'images', 'addImages'].includes(startWith)
      ? (startWith as 'nup' | 'gray' | 'flat' | 'resize' | 'img' | 'merge' | 'watermark' | 'heads' | 'text' | 'extract' | 'compress' | 'crop' | 'images' | 'addImages')
      : null,
  );
  const [merging, setMerging] = useState(false);
  const [pending, setPending] = useState<{ name: string; bytes: Uint8Array }[]>([]);
  const [compressDpi, setCompressDpi] = useState(96);
  const [compressQuality, setCompressQuality] = useState(0.7);
  const [cropMargin, setCropMargin] = useState({ top: 18, right: 18, bottom: 18, left: 18 });
  const [embedded, setEmbedded] = useState<EmbeddedImage[] | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [building, setBuilding] = useState(false);
  /** What a click or drag on a page does: pick pages, or draw on them. */
  const [tool, setTool] = useState<'select' | 'type' | 'ink' | 'highlight' | 'move'>('select');
  const [inkColor, setInkColor] = useState('#111111');
  const [inkWidth, setInkWidth] = useState(2);
  const stroke = useRef<{ page: number; points: { x: number; y: number }[] } | null>(null);
  /** Lines already on the page, read when the move tool opens; and the ones dragged so far. */
  const [lineSheets, setLineSheets] = useState<Map<number, LineSheet>>(new Map());
  const [lineMoves, setLineMoves] = useState<LineMove[]>([]);
  /** Pages drawn from the document as it will be saved, once a line has been moved on them. */
  const [linePreviews, setLinePreviews] = useState<Map<number, string>>(new Map());
  const [activeLine, setActiveLine] = useState<string | null>(null);
  const lineDrag = useRef<{ id: string; vx: number; vy: number; scale: number; unit: import('pdfjs-dist').PageViewport; rect: DOMRect } | null>(null);
  const [strokePoints, setStrokePoints] = useState<{ x: number; y: number }[]>([]);
  const [grayDpi, setGrayDpi] = useState(150);
  const [sheet, setSheet] = useState<SheetName>('a4');
  const [resizeMargin, setResizeMargin] = useState(0);
  const [imgFormat, setImgFormat] = useState<RenderFormat>('png');
  const [imgDpi, setImgDpi] = useState(150);
  const [images, setImages] = useState<RenderedPage[] | null>(null);
  const [nup, setNup] = useState<{ per: '2' | '4'; order: Order }>({ per: '2', order: 'straight' });
  const [splits, setSplits] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const open = useCallback(async (picked: { name: string; arrayBuffer: () => Promise<ArrayBuffer> }) => {
    setBusy(true);
    setError(null);
    try {
      const data = new Uint8Array(await picked.arrayBuffer());
      const lib = await pdfjs();
      const task = lib.getDocument({ data: data.slice(), ...baseOptions() });
      const next = await task.promise;
      setDoc(next);
      setBytes(data);
      setFileName(picked.name || 'document.pdf');
      setSlots(defaultSlots(next.numPages));
      setPast([]);
      setSelected([]);
      setCurrent(0);
      setZoom(1);
      setMarks([]);
      setActive(null);
      setSplits([]);
      // The page may have arrived in split mode; opening a document keeps that.
      setSplitMode(startWith === 'split');
    } catch {
      setDoc(null);
      setBytes(null);
      setError('That file is password-protected or not a PDF');
    }
    setBusy(false);
  }, [startWith]);

  const change = useCallback((next: Slot[]) => {
    setSlots((was) => {
      setPast((history) => [...history.slice(-24), was]);
      return next;
    });
  }, []);

  const undo = () => {
    setPast((history) => {
      if (!history.length) return history;
      setSlots(history[history.length - 1]!);
      setSelected([]);
      return history.slice(0, -1);
    });
  };

  /** The pages an operation acts on: the selection, or every page when nothing is picked. */
  const targets = selected.length ? selected : slots.map((_, i) => i);

  const rotate = (degrees: number) => {
    if (!slots.length) return;
    change(slots.map((slot, i) => (targets.includes(i) ? { ...slot, turn: (((slot.turn + degrees) % 360) + 360) % 360 } : slot)));
  };

  const removeSelected = () => {
    if (!selected.length) {
      toast('Pick the pages to delete first');
      return;
    }
    if (selected.length === slots.length) {
      toast('That would leave no pages');
      return;
    }
    change(slots.filter((_, i) => !selected.includes(i)));
    setSelected([]);
    setCurrent(0);
  };

  const move = (direction: -1 | 1) => {
    const from = selected.length === 1 ? selected[0]! : current;
    const to = from + direction;
    if (from < 0 || to < 0 || to >= slots.length) return;
    const next = slots.slice();
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    change(next);
    setSelected([to]);
    setCurrent(to);
  };

  const pick = (index: number, event: React.MouseEvent) => {
    setCurrent(index);
    if (splitMode) {
      setSplits((was) => (was.includes(index) ? was.filter((i) => i !== index) : [...was, index].sort((a, b) => a - b)));
      return;
    }
    setSelected((was) => {
      if (event.shiftKey && anchor !== null) {
        const [from, to] = anchor < index ? [anchor, index] : [index, anchor];
        return Array.from({ length: to - from + 1 }, (_, i) => from + i);
      }
      if (event.metaKey || event.ctrlKey) return was.includes(index) ? was.filter((i) => i !== index) : [...was, index];
      return was.length === 1 && was[0] === index ? [] : [index];
    });
    setAnchor(index);
  };

  /**
   * The lines of text already on each page, read when the move tool opens. A page
   * whose text will not read simply has nothing to pick up.
   */
  useEffect(() => {
    if (tool !== 'move' || !doc) return;
    let cancelled = false;
    (async () => {
      const sheets = new Map<number, LineSheet>();
      for (let index = 0; index < slots.length; index++) {
        try {
          const page = await doc.getPage(slots[index]!.source);
          const unit = page.getViewport({ scale: 1, rotation: slots[index]!.turn });
          const content = await page.getTextContent();
          const items: LineItem[] = [];
          for (const item of content.items) {
            if (!('str' in item) || !item.str.trim()) continue;
            const [, , c, d, x, y] = item.transform;
            items.push({ str: item.str, x, y, width: item.width, height: item.height || Math.hypot(c, d) });
          }
          sheets.set(index, { items, unit });
          page.cleanup();
        } catch {
          // Nothing to pick up on this page
        }
      }
      if (!cancelled) setLineSheets(sheets);
    })();
    return () => {
      cancelled = true;
    };
  }, [tool, doc, slots]);

  /**
   * A moved line is drawn onto the page itself on download, so the page is redrawn
   * from the file that download would build. What is on screen is what the file gets.
   */
  useEffect(() => {
    if (!bytes || !doc || !lineMoves.length) {
      setLinePreviews((was) => (was.size ? new Map() : was));
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const moved = lineMoves.filter((move) => Math.abs(move.dx) > 0.01 || Math.abs(move.dy) > 0.01);
      const pages = [...new Set(moved.map((move) => move.page))];
      const next = new Map<number, string>();
      const lib = await pdfjs();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const page of pages) {
        try {
          const out = await moveTextInPdf(
            bytes,
            moved.filter((move) => move.page === page).map((move) => ({ page, x: move.x, y: move.y, width: move.width, height: move.height, dx: move.dx, dy: move.dy })),
          );
          const task = lib.getDocument({ data: out.slice(), ...baseOptions() });
          const opened = await task.promise;
          const drawn = await opened.getPage(slots[page]!.source);
          const scale = (620 * zoom * dpr) / drawn.getViewport({ scale: 1, rotation: slots[page]!.turn }).width;
          const viewport = drawn.getViewport({ scale, rotation: slots[page]!.turn });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          const context = canvas.getContext('2d');
          if (!context) continue;
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          await drawn.render({ canvas, canvasContext: context, viewport }).promise;
          next.set(page, canvas.toDataURL('image/png'));
          drawn.cleanup();
          void task.destroy();
        } catch {
          // The page keeps the drawing it arrived with
        }
      }
      if (!cancelled) setLinePreviews(next);
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [bytes, doc, lineMoves, slots, zoom]);

  /** The line of text under a point on a page, with the box it covers on screen. */
  const lineUnder = (index: number, rect: DOMRect, clientX: number, clientY: number) => {
    const sheet = lineSheets.get(index);
    if (!sheet) return null;
    const scale = rect.width / sheet.unit.width;
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best: { item: LineItem; left: number; top: number; right: number; bottom: number } | null = null;
    let nearest = 6;
    for (const item of sheet.items) {
      const [ax, ay] = sheet.unit.convertToViewportPoint(item.x, item.y + item.height);
      const [bx, by] = sheet.unit.convertToViewportPoint(item.x + item.width, item.y);
      const left = Math.min(ax, bx) * scale;
      const right = Math.max(ax, bx) * scale;
      const top = Math.min(ay, by) * scale;
      const bottom = Math.max(ay, by) * scale;
      const distance = Math.hypot(Math.max(left - px, 0, px - right), Math.max(top - py, 0, py - bottom));
      if (distance <= nearest) {
        nearest = distance;
        best = { item, left, top, right, bottom };
      }
    }
    return best;
  };

  const startLineMove = (index: number, event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const found = lineUnder(index, rect, event.clientX, event.clientY);
    if (!found) {
      setActiveLine(null);
      return;
    }
    const sheet = lineSheets.get(index)!;
    const scale = rect.width / sheet.unit.width;
    event.stopPropagation();
    const move: LineMove = {
      id: `line-${Date.now()}`,
      page: index,
      x: found.item.x,
      y: found.item.y,
      width: Math.max(1, found.item.width),
      height: Math.max(1, found.item.height),
      dx: 0,
      dy: 0,
      label: found.item.str.trim().slice(0, 60),
    };
    setLineMoves((was) => [...was, move]);
    setActive(null);
    // The row that names the line is added on release: adding it mid-drag would shift
    // the page under the pointer and spoil the distance the drag is measuring.
    lineDrag.current = { id: move.id, vx: (event.clientX - rect.left) / scale, vy: (event.clientY - rect.top) / scale, scale, unit: sheet.unit, rect };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  /**
   * The drag is measured in page points from the box as it stood when the line was
   * picked up, so the line lands where it is dropped at any zoom, and nothing that
   * happens to the layout mid-drag can move it.
   */
  const dragLine = (event: React.PointerEvent<HTMLDivElement>) => {
    const live = lineDrag.current;
    if (!live) return;
    const [x0, y0] = live.unit.convertToPdfPoint(live.vx, live.vy);
    const [x1, y1] = live.unit.convertToPdfPoint((event.clientX - live.rect.left) / live.scale, (event.clientY - live.rect.top) / live.scale);
    setLineMoves((was) => was.map((m) => (m.id === live.id ? { ...m, dx: x1 - x0, dy: y1 - y0 } : m)));
  };

  const endLineMove = () => {
    const live = lineDrag.current;
    lineDrag.current = null;
    if (live) setActiveLine(live.id);
  };

  const addMark = (kind: Mark['kind'], at?: { x: number; y: number; page?: number }) => {
    const id = `${kind}-${Date.now()}`;
    const page = at?.page ?? Math.min(current, Math.max(slots.length - 1, 0));
    const mark: Mark =
      kind === 'text'
        ? { id, page, kind, x: at ? clamp01(at.x) : 0.12, y: at ? clamp01(at.y) : 0.12, w: 0.5, h: 0.12, text: '', size: 14, color: '#111111' }
        : { id, page, kind, x: at ? clamp01(at.x) : 0.1, y: at ? clamp01(at.y) : 0.1, w: 0.4, h: 0.08, text: '', size: 14, color: '#ffffff' };
    setMarks((was) => [...was, mark]);
    setActive(id);
    setActiveLine(null);
    return id;
  };

  /** Where a pointer sits on a page, as fractions of that page's box. */
  const pointIn = (box: HTMLElement, clientX: number, clientY: number) => {
    const rect = box.getBoundingClientRect();
    return { x: clamp01((clientX - rect.left) / rect.width), y: clamp01((clientY - rect.top) / rect.height) };
  };

  const startDraw = (index: number) => (event: React.PointerEvent<HTMLDivElement>) => {
    if (tool === 'select') return;
    const box = event.currentTarget;
    const at = pointIn(box, event.clientX, event.clientY);
    if (tool === 'type') {
      event.stopPropagation();
      addMark('text', { ...at, page: index });
      setTool('select');
      return;
    }
    event.stopPropagation();
    box.setPointerCapture(event.pointerId);
    stroke.current = { page: index, points: [at] };
    setStrokePoints([at]);
  };

  const moveDraw = (event: React.PointerEvent<HTMLDivElement>) => {
    const live = stroke.current;
    if (!live) return;
    const at = pointIn(event.currentTarget, event.clientX, event.clientY);
    live.points.push(at);
    setStrokePoints([...live.points]);
  };

  const endDraw = () => {
    const live = stroke.current;
    stroke.current = null;
    setStrokePoints([]);
    if (!live || live.points.length < 2) return;
    if (tool === 'highlight') {
      const xs = live.points.map((p) => p.x);
      const ys = live.points.map((p) => p.y);
      const x = Math.min(...xs);
      const y = Math.min(...ys);
      const mark: Mark = { id: `highlight-${Date.now()}`, page: live.page, kind: 'highlight', x, y, w: Math.max(0.01, Math.max(...xs) - x), h: Math.max(0.008, Math.max(...ys) - y), text: '', size: 14, color: '#fde047' };
      setMarks((was) => [...was, mark]);
      setActive(mark.id);
      return;
    }
    const mark: Mark = { id: `ink-${Date.now()}`, page: live.page, kind: 'ink', x: 0, y: 0, w: 1, h: 1, text: '', size: inkWidth, color: inkColor, points: live.points };
    setMarks((was) => [...was, mark]);
    setActive(mark.id);
  };

  const updateMark = (id: string, patch: Partial<Mark>) => setMarks((was) => was.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  /** The page ranges the split points carve the document into. */
  const parts = (() => {
    const bounds = [0, ...splits.map((index) => index + 1).filter((start) => start < slots.length), slots.length];
    return bounds.slice(0, -1).map((start, i) => ({ start, end: bounds[i + 1]! - 1 }));
  })();

  const downloadPart = async (start: number, end: number, part: number) => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      // The part is cut from the document as it stands, so the watermark, header and
      // footer, moved lines and numbers on screen come with it.
      const range = Array.from({ length: end - start + 1 }, (_, i) => start + i);
      const out = await organizePdf(await buildCurrent(), range.map((index) => ({ source: index + 1, turn: 0 })));
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-part-${part}.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'That part could not be built'));
    }
    setBusy(false);
  };

  /** The words on the pages, as a text file. Selected pages only when some are picked. */
  const downloadText = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const lib = await pdfjs();
      const task = lib.getDocument({ data: bytes.slice(), ...baseOptions() });
      const opened = await task.promise;
      const wanted = selected.length ? selected.map((index) => slots[index]!.source).sort((a, b) => a - b) : slots.map((slot) => slot.source);
      let text = '';
      for (const number of wanted) {
        const page = await opened.getPage(number);
        const content = await page.getTextContent();
        const line = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
        text += `${line.replace(/\s+/g, ' ').trim()}\n\n`;
        page.cleanup();
      }
      void task.destroy();
      if (!text.trim()) {
        // A scan has pictures of words, not words: an empty file would look like a fault.
        setError('No text found on these pages. They are probably scanned pictures of text; OCR PDF can read the words off them.');
      } else {
        downloadFile(new Blob([text], { type: 'text/plain' }), `${fileName.replace(/\.pdf$/i, '')}-text.txt`, 'text/plain');
      }
    } catch (e) {
      setError(pdfErrorMessage(e, 'The text could not be read out'));
    }
    setBusy(false);
  };

  const extract = async () => {
    if (!bytes || !selected.length) return;
    setBusy(true);
    setError(null);
    try {
      const chosen = selected.slice().sort((a, b) => a - b);
      // Taken from the document as it stands, so every mark, watermark, header and number
      // on those pages comes with them.
      const out = await organizePdf(await buildCurrent(), chosen.map((index) => ({ source: index + 1, turn: 0 })));
      const label = chosen.length === 1 ? `page-${chosen[0]! + 1}` : `pages-${chosen[0]! + 1}-${chosen[chosen.length - 1]! + 1}`;
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-${label}.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'Those pages could not be pulled out'));
    }
    setBusy(false);
  };

  /**
   * The document as it stands on screen: page order, marks, watermark, heads, numbers.
   * Page order is rebuilt by copying pages into a new document, and that copy does not
   * carry form fields across, so anything that needs the fields works on the source
   * bytes before they get here.
   */
  const buildFrom = async (source: Uint8Array) => {
    const arranged = await organizePdf(source, slots);
    const shifted = await moveTextInPdf(
      arranged,
      lineMoves
        .filter((move) => Math.abs(move.dx) > 0.01 || Math.abs(move.dy) > 0.01)
        .map((move) => ({ page: move.page, x: move.x, y: move.y, width: move.width, height: move.height, dx: move.dx, dy: move.dy })),
    );
    const marked = await applyMarks(shifted, marks);
    const stamped = await applyWatermark(marked, watermark);
    const headed = await applyRunningHeads(stamped, heads);
    return applyNumbers(headed, numbering);
  };

  const buildCurrent = async () => {
    if (!bytes) throw new Error('No PDF is open');
    return buildFrom(bytes);
  };

  const download = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const out = await buildCurrent();
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-edited.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The PDF could not be built'));
    }
    setBusy(false);
  };

  /** N pages on one sheet. The pages stay vector: this lays them out, it does not rasterise. */
  const downloadNup = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const out = await nUpPdf(edited, { columns: 2, rows: nup.per === '4' ? 2 : 1, order: nup.order, margin: 18, gap: 12 });
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-${nup.per}up.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The pages could not be put on sheets'));
    }
    setBusy(false);
  };

  /**
   * Greyscale. The pages are drawn and re-encoded as pictures, so the text stops
   * being selectable and the file is rebuilt rather than filtered.
   */
  const downloadGray = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const out = await rasterizePdf(edited, { dpi: grayDpi, quality: 0.85, gray: true });
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-grey.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The PDF could not be turned grey'));
    }
    setBusy(false);
  };

  /**
   * Flatten: the answers written in form fields are drawn into the page and the
   * fields are removed. Text and pictures are already fixed, so nothing else moves.
   */
  const downloadFlat = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      // The fields live in the source document, not in the rebuilt page order, so flatten
      // first and lay the result out afterwards.
      const { bytes: flat, report } = await flattenPdf(bytes);
      if (!report.fields) {
        toast('This PDF has no form fields, so there is nothing to flatten');
      } else {
        const out = await buildFrom(flat);
        downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-flat.pdf`, 'application/pdf');
      }
    } catch (e) {
      setError(pdfErrorMessage(e, 'The PDF could not be flattened'));
    }
    setBusy(false);
  };

  /** Resize: every page is scaled onto the chosen sheet, centred, keeping its own way round. */
  const downloadResized = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const out = await resizePdf(edited, { sheet, margin: resizeMargin });
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-${sheet}.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The pages could not be resized'));
    }
    setBusy(false);
  };

  /**
   * Pages as pictures. Each page is drawn at the chosen resolution and encoded as a
   * PNG or JPEG, one file per page: the page stops being a page and becomes an image.
   */
  const renderImages = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      setImages(await renderPdfPages(edited, { dpi: imgDpi, format: imgFormat }, fileName));
    } catch (e) {
      setImages(null);
      setError(pdfErrorMessage(e, 'The pages could not be drawn as pictures'));
    }
    setBusy(false);
  };

  /**
   * Merge: files picked here are listed first, so the order can be changed and a file
   * dropped before anything is joined. Then the open document and the list become one
   * document, which replaces what is on screen so the rest of the workspace works on it.
   */
  const pickForMerge = async (picked: FileList | null) => {
    if (!picked || !picked.length) return;
    setError(null);
    const added = await Promise.all(
      Array.from(picked).map(async (file) => ({ name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) })),
    );
    setPending((was) => [...was, ...added]);
  };

  const movePending = (index: number, by: number) => {
    setPending((was) => {
      const to = index + by;
      if (to < 0 || to >= was.length) return was;
      const next = was.slice();
      const [moved] = next.splice(index, 1);
      next.splice(to, 0, moved!);
      return next;
    });
  };

  const mergeInto = async () => {
    if (!bytes || !pending.length) return;
    setMerging(true);
    setError(null);
    try {
      const { bytes: joined, pageCount } = await mergePdfs([{ name: fileName, bytes }, ...pending]);
      const buffer = joined.buffer.slice(joined.byteOffset, joined.byteOffset + joined.byteLength) as ArrayBuffer;
      setPending([]);
      await open({ name: fileName, arrayBuffer: async () => buffer });
      toast(`Merged into one PDF of ${pageCount} pages`);
    } catch (e) {
      setError(pdfErrorMessage(e, 'Those files could not be merged'));
    }
    setMerging(false);
  };

  /**
   * Compress: the pages are redrawn at a lower resolution and encoded as JPEGs, which is
   * where the saving comes from. The text stops being selectable, and the row says so.
   */
  const downloadCompressed = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const out = await rasterizePdf(edited, { dpi: compressDpi, quality: compressQuality });
      const change = sizeChange(edited.byteLength, out.byteLength);
      toast(change.smaller ? `Smaller: ${showSize(edited.byteLength)} to ${showSize(out.byteLength)}` : `Not smaller: ${showSize(edited.byteLength)} to ${showSize(out.byteLength)}. Try a lower resolution.`);
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-compressed.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The PDF could not be compressed'));
    }
    setBusy(false);
  };

  /**
   * Crop: the same margin comes off every page, measured in points from the edge the
   * reader sees. The content is not deleted, it is outside the visible box.
   */
  const downloadCropped = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const out = await cropPdf(edited, cropMargin);
      downloadFile(new Blob([out as unknown as BlobPart], { type: 'application/pdf' }), `${fileName.replace(/\.pdf$/i, '')}-cropped.pdf`, 'application/pdf');
    } catch (e) {
      setError(pdfErrorMessage(e, 'The pages could not be cropped'));
    }
    setBusy(false);
  };

  /** Pull out the pictures already inside the document, one file each. */
  const findImages = async () => {
    if (!bytes) return;
    setBusy(true);
    setError(null);
    try {
      const edited = await buildCurrent();
      const found = await extractJpegs(edited);
      setEmbedded(found);
      if (!found.length) toast('No pictures found in this PDF. Vector drawings and text are not pictures.');
    } catch (e) {
      setEmbedded(null);
      setError(pdfErrorMessage(e, 'The pictures could not be read'));
    }
    setBusy(false);
  };

  const example = async () => {
    try {
      await open(await samplePdf());
    } catch {
      setError('The example could not be loaded');
    }
  };

  /**
   * Pictures in, one page each. A page is the picture's own size at 72 dpi, and a picture
   * bigger than A4 is scaled down to fit it rather than making a giant page.
   */
  const buildFromImages = async (files: File[]) => {
    const pdf = await PDFDocument.create();
    const A4 = { width: 595.28, height: 841.89 };
    for (const file of files) {
      const raw = new Uint8Array(await file.arrayBuffer());
      const embedded = /jpe?g$/i.test(file.name) || file.type === 'image/jpeg'
        ? await pdf.embedJpg(raw)
        : await (async () => {
            const bitmap = await decodeImage(file);
            const canvas = canvasOf(bitmap.width, bitmap.height);
            ctx2d(canvas).drawImage(bitmap, 0, 0);
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error(`${file.name} could not be read as a picture`);
            return pdf.embedPng(new Uint8Array(await blob.arrayBuffer()));
          })();
      const scale = Math.min(1, A4.width / embedded.width, A4.height / embedded.height);
      const width = embedded.width * scale;
      const height = embedded.height * scale;
      const page = pdf.addPage([width, height]);
      page.drawImage(embedded, { x: 0, y: 0, width, height });
    }
    const out = new Uint8Array(await pdf.save());
    return { bytes: out, name: files.length === 1 ? files[0]!.name.replace(/\.[^.]+$/, '') + '.pdf' : 'pictures.pdf' };
  };

  const makePdfFromImages = async (files: File[]) => {
    setBuilding(true);
    setError(null);
    try {
      const built = await buildFromImages(files);
      const buffer = built.bytes.buffer.slice(built.bytes.byteOffset, built.bytes.byteOffset + built.bytes.byteLength) as ArrayBuffer;
      setImageFiles([]);
      await open({ name: built.name, arrayBuffer: async () => buffer });
    } catch (e) {
      setError(pdfErrorMessage(e, 'Those pictures could not be turned into a PDF'));
    }
    setBuilding(false);
  };

  const moveImage = (index: number, by: number) => {
    setImageFiles((was) => {
      const to = index + by;
      if (to < 0 || to >= was.length) return was;
      const next = was.slice();
      const [moved] = next.splice(index, 1);
      next.splice(to, 0, moved!);
      return next;
    });
  };

  const activeMark = active ? marks.find((m) => m.id === active) ?? null : null;
  const activeLineMove = activeLine ? lineMoves.find((m) => m.id === activeLine) ?? null : null;

  const viewerWidth = Math.round(620 * zoom);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="relative flex flex-nowrap items-center gap-0.5 overflow-x-auto border-b p-2 [&_button]:relative [&_button]:px-1.5">
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf,image/*"
          aria-label="Open a PDF or an image"
          tabIndex={-1}
          className="sr-only"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (!picked.length) return;
            if (picked.every((f) => f.type.startsWith('image/'))) void makePdfFromImages(picked);
            else void open(picked[0]!);
          }}
        />
        <span className="sticky left-0 z-10 flex shrink-0 items-center gap-1.5 bg-card pr-1">
          <Button variant="outline" size="sm" onClick={() => input.current?.click()} title="Open a PDF or pictures">
            <FileUp className="size-4" aria-hidden="true" />
            Open
          </Button>
          <span className="hidden whitespace-nowrap text-[12.5px] text-muted-foreground 2xl:inline">PDF or pictures</span>
        </span>
        {!doc && (
          <Button variant="ghost" size="sm" onClick={example}>
            Load example
          </Button>
        )}
        <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
        <Button variant="ghost" size="sm" onClick={() => rotate(-90)} disabled={!doc} title="Turn left">
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="sr-only">Turn left</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => rotate(90)} disabled={!doc} title="Turn right">
          <RotateCw className="size-4" aria-hidden="true" />
          <span className="sr-only">Turn right</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={removeSelected} disabled={!doc} title="Delete the selected pages">
          <Trash2 className="size-4" aria-hidden="true" />
          <span className="sr-only">Delete pages</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => move(-1)} disabled={!doc} title="Move the page earlier">
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span className="sr-only">Move earlier</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => move(1)} disabled={!doc} title="Move the page later">
          <ArrowRight className="size-4" aria-hidden="true" />
          <span className="sr-only">Move later</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={undo} disabled={!past.length} title="Undo">
          <Undo2 className="size-4" aria-hidden="true" />
          <span className="sr-only">Undo</span>
        </Button>
        <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
        <Button variant="ghost" size="sm" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))} disabled={!doc} title="Zoom out">
          <ZoomOut className="size-4" aria-hidden="true" />
          <span className="sr-only">Zoom out</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(2)))} disabled={!doc} title="Zoom in">
          <ZoomIn className="size-4" aria-hidden="true" />
          <span className="sr-only">Zoom in</span>
        </Button>
        <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
        <Button variant={tool === 'type' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTool(tool === 'type' ? 'select' : 'type')} disabled={!doc} title="Click the page and type">
          <Type className="size-4" aria-hidden="true" />
          <span className="sr-only">Type on the page</span>
        </Button>
        <Button variant={tool === 'ink' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTool(tool === 'ink' ? 'select' : 'ink')} disabled={!doc} title="Draw on the page">
          <Pencil className="size-4" aria-hidden="true" />
          <span className="sr-only">Draw on the page</span>
        </Button>
        <Button variant={tool === 'highlight' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTool(tool === 'highlight' ? 'select' : 'highlight')} disabled={!doc} title="Drag a band to highlight">
          <Highlighter className="size-4" aria-hidden="true" />
          <span className="sr-only">Highlight</span>
        </Button>
        <Button variant={tool === 'move' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTool(tool === 'move' ? 'select' : 'move')} disabled={!doc} title="Drag a line of text to move it">
          <MoveIcon className="size-4" aria-hidden="true" />
          <span className="sr-only">Move a line of text</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => addMark('cover')} disabled={!doc} title="Cover an area of this page">
          <Square className="size-4" aria-hidden="true" />
          <span className="sr-only">Cover an area</span>
        </Button>
        <Button variant={panel === 'extract' ? 'secondary' : 'ghost'} size="sm" onClick={selected.length ? extract : () => setPanel(panel === 'extract' ? null : 'extract')} disabled={!doc} title="Save the selected pages as their own PDF">
          <Scissors className="size-4" aria-hidden="true" />
          <span className="sr-only">Extract pages</span>
        </Button>
        <Button
          variant={splitMode ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setSplitMode((was) => !was)}
          disabled={!doc}
          title="Split the document into parts"
        >
          <Split className="size-4" aria-hidden="true" />
          <span className="sr-only">Split</span>
        </Button>
        <Button variant={panel === 'watermark' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'watermark' ? null : 'watermark')} disabled={!doc} title="Watermark the pages">
          <Stamp className="size-4" aria-hidden="true" />
          <span className="sr-only">Watermark</span>
        </Button>
        <Button variant={panel === 'heads' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'heads' ? null : 'heads')} disabled={!doc} title="Header and footer">
          <PanelTop className="size-4" aria-hidden="true" />
          <span className="sr-only">Header and footer</span>
        </Button>
        <Button variant={panel === 'addImages' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'addImages' ? null : 'addImages')} title="Turn pictures into pages">
          <ImagePlus className="size-4" aria-hidden="true" />
          <span className="sr-only">Add pictures</span>
        </Button>
        <Button variant={panel === 'images' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'images' ? null : 'images')} disabled={!doc} title="Pull the pictures out of the PDF">
          <Images className="size-4" aria-hidden="true" />
          <span className="sr-only">Extract images</span>
        </Button>
        <Button variant={panel === 'crop' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'crop' ? null : 'crop')} disabled={!doc} title="Crop the edges of every page">
          <Crop className="size-4" aria-hidden="true" />
          <span className="sr-only">Crop</span>
        </Button>
        <Button variant={panel === 'compress' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'compress' ? null : 'compress')} disabled={!doc} title="Make the file smaller">
          <FileArchive className="size-4" aria-hidden="true" />
          <span className="sr-only">Compress</span>
        </Button>
        <Button variant={panel === 'merge' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'merge' ? null : 'merge')} disabled={!doc} title="Merge more PDFs into this one">
          <Files className="size-4" aria-hidden="true" />
          <span className="sr-only">Merge</span>
        </Button>
        <Button variant={panel === 'img' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'img' ? null : 'img')} disabled={!doc} title="Save each page as a picture">
          <FileImage className="size-4" aria-hidden="true" />
          <span className="sr-only">Pages as images</span>
        </Button>
        <Button variant={panel === 'resize' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'resize' ? null : 'resize')} disabled={!doc} title="Put the pages on a different paper size">
          <Scaling className="size-4" aria-hidden="true" />
          <span className="sr-only">Resize</span>
        </Button>
        <Button variant={panel === 'flat' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'flat' ? null : 'flat')} disabled={!doc} title="Flatten the form fields">
          <Layers className="size-4" aria-hidden="true" />
          <span className="sr-only">Flatten</span>
        </Button>
        <Button variant={panel === 'gray' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'gray' ? null : 'gray')} disabled={!doc} title="Turn the pages grey">
          <Droplet className="size-4" aria-hidden="true" />
          <span className="sr-only">Greyscale</span>
        </Button>
        <Button variant={panel === 'nup' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'nup' ? null : 'nup')} disabled={!doc} title="Put several pages on one sheet">
          <Grid2x2 className="size-4" aria-hidden="true" />
          <span className="sr-only">Pages per sheet</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setShowNumbering((was) => !was)} disabled={!doc} title="Number the pages">
          <Hash className="size-4" aria-hidden="true" />
          <span className="sr-only">Page numbers</span>
        </Button>
        <Button variant={panel === 'text' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPanel(panel === 'text' ? null : 'text')} disabled={!doc} title="Download the text of the pages">
          <FileText className="size-4" aria-hidden="true" />
          <span className="sr-only">Download text</span>
        </Button>
        <span className="sticky right-0 z-10 ml-auto shrink-0 bg-card pl-1 before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-8 before:bg-linear-to-l before:from-card before:to-transparent">
          <Button onClick={download} disabled={!doc || busy}>
            <Download className="size-4" aria-hidden="true" />
            Download PDF
          </Button>
        </span>
      </div>

      {panel === 'watermark' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={watermark.on} onChange={(event) => setWatermark({ ...watermark, on: event.target.checked })} aria-label="Watermark the pages" />
            Watermark
          </label>
          <input
            value={watermark.text}
            onChange={(event) => setWatermark({ ...watermark, on: watermark.on || event.target.value.trim() !== '', text: event.target.value })}
            aria-label="Watermark text"
            className="h-8 w-40 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          />
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Size
            <input type="range" min={20} max={100} value={Math.round(watermark.scale * 100)} onChange={(event) => setWatermark({ ...watermark, scale: Number(event.target.value) / 100 })} aria-label="Watermark size" />
          </label>
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Faint
            <input type="range" min={5} max={60} value={Math.round(watermark.opacity * 100)} onChange={(event) => setWatermark({ ...watermark, opacity: Number(event.target.value) / 100 })} aria-label="Watermark opacity" />
          </label>
        </div>
      )}

      {panel === 'heads' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={heads.on} onChange={(event) => setHeads({ ...heads, on: event.target.checked })} aria-label="Header and footer" />
            Header and footer
          </label>
          <input value={heads.header} onChange={(event) => setHeads({ ...heads, on: heads.on || event.target.value.trim() !== '', header: event.target.value })} placeholder="Header" aria-label="Header text" className="h-8 w-40 rounded-md border bg-background px-2 outline-none focus-visible:border-ring" />
          <input value={heads.footer} onChange={(event) => setHeads({ ...heads, on: heads.on || event.target.value.trim() !== '', footer: event.target.value })} placeholder="Footer" aria-label="Footer text" className="h-8 w-40 rounded-md border bg-background px-2 outline-none focus-visible:border-ring" />
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Size
            <input type="number" min={6} max={18} value={heads.size} onChange={(event) => setHeads({ ...heads, size: Math.min(18, Math.max(6, Number(event.target.value) || 9)) })} aria-label="Header size" className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring" />
          </label>
        </div>
      )}

      {panel === 'text' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <button
            type="button"
            onClick={downloadText}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download the text
          </button>
          <span className="text-muted-foreground">Every page's text is read from the file and saved as a plain .txt, in page order. A scan has no words to read out; OCR PDF reads those.</span>
        </div>
      )}

      {panel === 'extract' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="text-muted-foreground">
            {selected.length
              ? `${selected.length} page${selected.length === 1 ? '' : 's'} picked. Extract pages in the toolbar saves just those.`
              : 'Click the pages you want to keep, then Extract pages in the toolbar saves them as their own PDF.'}
          </span>
        </div>
      )}

      {activeMark && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="font-medium">{activeMark.kind === 'text' ? 'Text box' : activeMark.kind === 'ink' ? 'Drawing' : activeMark.kind === 'highlight' ? 'Highlight' : 'White cover'}</span>
          <span className="text-muted-foreground">
            {activeMark.kind === 'text'
              ? 'Text you type, drawn into the page at the size and colour set.'
              : activeMark.kind === 'ink'
                ? 'A stroke you drew, at the width and colour set.'
                : activeMark.kind === 'highlight'
                  ? 'A translucent band over what is underneath.'
                  : 'A white block painted over the page. It covers what is underneath; it does not take it out of the document, so it is not redaction.'}
          </span>
          {activeMark.kind === 'text' && (
            <>
              <label className="flex items-center gap-1.5 text-muted-foreground">
                Size
                <input
                  type="number"
                  min={6}
                  max={72}
                  value={activeMark.size}
                  onChange={(event) => updateMark(activeMark.id, { size: Math.min(72, Math.max(6, Number(event.target.value) || 12)) })}
                  aria-label="Text size"
                  className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring"
                />
              </label>
              <label className="flex items-center gap-1.5 text-muted-foreground">
                Colour
                <input
                  type="color"
                  value={activeMark.color}
                  onChange={(event) => updateMark(activeMark.id, { color: event.target.value })}
                  aria-label="Text colour"
                  className="h-8 w-10 rounded-md border bg-background p-0.5"
                />
              </label>
            </>
          )}
          {activeMark.kind === 'ink' && (
            <>
              <label className="flex items-center gap-1.5 text-muted-foreground">
                Width
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={activeMark.size}
                  onChange={(event) => updateMark(activeMark.id, { size: Number(event.target.value) })}
                  aria-label="Pen width"
                />
              </label>
              <label className="flex items-center gap-1.5 text-muted-foreground">
                Colour
                <input
                  type="color"
                  value={activeMark.color}
                  onChange={(event) => updateMark(activeMark.id, { color: event.target.value })}
                  aria-label="Pen colour"
                  className="h-8 w-10 rounded-md border bg-background p-0.5"
                />
              </label>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setMarks((was) => was.filter((m) => m.id !== activeMark.id));
              setActive(null);
            }}
            className="rounded-md border bg-background px-2 py-1 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
          >
            Remove
          </button>
          {/* Wide screens have room for the sentence; narrower ones keep the row on one line. */}
          <span className="hidden text-muted-foreground xl:inline">It is drawn onto the page on download, so it prints with the file.</span>
        </div>
      )}

      {activeLineMove && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="font-medium">Moved line</span>
          <span className="max-w-[24rem] truncate text-muted-foreground">{activeLineMove.label}</span>
          <span className="text-muted-foreground">{describeLineMove(activeLineMove)}</span>
          <button
            type="button"
            onClick={() => {
              setLineMoves((was) => was.filter((m) => m.id !== activeLineMove.id));
              setActiveLine(null);
            }}
            className="rounded-md border bg-background px-2 py-1 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
          >
            Put it back
          </button>
          <span className="hidden text-muted-foreground xl:inline">Its position is rewritten in the page itself, so it stays text and still searches.</span>
        </div>
      )}

      {panel === 'addImages' && (
        <div className="border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30">
              <FilePlus2 className="size-3.5" aria-hidden="true" />
              Add pictures
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                aria-label="Add pictures to turn into pages"
                onChange={(event) => {
                  const picked = Array.from(event.target.files ?? []);
                  event.target.value = '';
                  if (picked.length) setImageFiles((was) => [...was, ...picked]);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => makePdfFromImages(imageFiles)}
              disabled={building || !imageFiles.length}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
            >
              <Download className="size-3.5" aria-hidden="true" />
              {building ? 'Building…' : `Make a PDF from ${imageFiles.length || 'the'} picture${imageFiles.length === 1 ? '' : 's'}`}
            </button>
            <span className="text-muted-foreground">
              One page per picture, in this order, sized to the picture at 72 dpi. Anything bigger than A4 is scaled down to fit A4.
            </span>
          </div>
          {imageFiles.length > 0 && (
            <ol className="mt-1.5 flex flex-col gap-1">
              {imageFiles.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex items-center gap-2">
                  <span className="w-6 shrink-0 tabular-nums text-muted-foreground">{index + 1}.</span>
                  <span className="max-w-[28ch] truncate">{file.name}</span>
                  <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} aria-label={`Move ${file.name} up`} className="rounded border px-1 leading-none disabled:opacity-40">↑</button>
                  <button type="button" onClick={() => moveImage(index, 1)} disabled={index === imageFiles.length - 1} aria-label={`Move ${file.name} down`} className="rounded border px-1 leading-none disabled:opacity-40">↓</button>
                  <button type="button" onClick={() => setImageFiles((was) => was.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`} className="rounded border px-1 leading-none text-muted-foreground hover:text-foreground">✕</button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {panel === 'images' && doc && (
        <div className="border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={findImages}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
            >
              <Images className="size-3.5" aria-hidden="true" />
              Find the pictures
            </button>
            <span className="text-muted-foreground">
              The pictures embedded in the file come out as they were stored, one file each. Text and vector drawings are not pictures, so they do not come out.
            </span>
          </div>
          {embedded && embedded.length > 0 && (
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {embedded.map((image) => (
                <li key={image.index}>
                  <button
                    type="button"
                    onClick={() => downloadFile(new Blob([image.bytes as unknown as BlobPart], { type: 'image/jpeg' }), imageName(fileName, image.index), 'image/jpeg')}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    {imageName(fileName, image.index)} · {image.width}x{image.height} · {showSize(image.bytes.byteLength)} · page {image.pages.join(', ')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {panel === 'crop' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <label key={side} className="flex items-center gap-1.5 capitalize text-muted-foreground">
              {side}
              <input
                type="number"
                min={0}
                max={200}
                value={cropMargin[side]}
                onChange={(event) => setCropMargin({ ...cropMargin, [side]: Math.min(200, Math.max(0, Number(event.target.value) || 0)) })}
                aria-label={`Crop ${side} in points`}
                className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring"
              />
            </label>
          ))}
          <span className="text-muted-foreground">pt</span>
          <button
            type="button"
            onClick={downloadCropped}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download cropped PDF
          </button>
          <span className="text-muted-foreground">The same margin comes off every page, and it is a crop box: what is outside it is hidden, not deleted, and the text stays text.</span>
        </div>
      )}

      {panel === 'compress' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="text-muted-foreground">Resolution</span>
          <select
            value={String(compressDpi)}
            onChange={(event) => setCompressDpi(Number(event.target.value))}
            aria-label="Compress resolution"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            <option value="72">72 dpi</option>
            <option value="96">96 dpi</option>
            <option value="150">150 dpi</option>
          </select>
          <span className="text-muted-foreground">Quality</span>
          <select
            value={String(compressQuality)}
            onChange={(event) => setCompressQuality(Number(event.target.value))}
            aria-label="Compress quality"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            <option value="0.5">Smaller</option>
            <option value="0.7">Balanced</option>
            <option value="0.85">Sharper</option>
          </select>
          <button
            type="button"
            onClick={downloadCompressed}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download compressed PDF
          </button>
          <span className="text-muted-foreground">Each page is redrawn as a JPEG at this resolution, so the text stops being selectable and a scan can come out larger.</span>
        </div>
      )}

      {panel === 'merge' && doc && (
        <div className="border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30">
              <FileUp className="size-3.5" aria-hidden="true" />
              Add PDFs
              <input
                type="file"
                accept="application/pdf"
                multiple
                className="sr-only"
                aria-label="Add PDFs and merge"
                onChange={(event) => {
                  void pickForMerge(event.target.files);
                  event.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={mergeInto}
              disabled={busy || !pending.length}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
            >
              <Download className="size-3.5" aria-hidden="true" />
              {merging ? 'Merging…' : `Merge ${pending.length ? pending.length + 1 : ''} files`}
            </button>
            <span className="text-muted-foreground">
              This document comes first, then the files below in this order. Pages are copied as they are.
            </span>
          </div>
          {pending.length > 0 && (
            <ol className="mt-1.5 flex flex-col gap-1">
              <li className="flex items-center gap-2 text-muted-foreground">
                <span className="w-6 shrink-0 tabular-nums">1.</span>
                <span className="truncate">{fileName}</span>
                <span className="shrink-0">(open now)</span>
              </li>
              {pending.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex items-center gap-2">
                  <span className="w-6 shrink-0 tabular-nums text-muted-foreground">{index + 2}.</span>
                  <span className="max-w-[28ch] truncate">{file.name}</span>
                  <button type="button" onClick={() => movePending(index, -1)} disabled={index === 0} aria-label={`Move ${file.name} up`} className="rounded border px-1 leading-none disabled:opacity-40">
                    ↑
                  </button>
                  <button type="button" onClick={() => movePending(index, 1)} disabled={index === pending.length - 1} aria-label={`Move ${file.name} down`} className="rounded border px-1 leading-none disabled:opacity-40">
                    ↓
                  </button>
                  <button type="button" onClick={() => setPending((was) => was.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`} className="rounded border px-1 leading-none text-muted-foreground hover:text-foreground">
                    ✕
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {panel === 'img' && doc && (
        <div className="border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={imgFormat}
              onChange={(event) => { setImgFormat(event.target.value === 'jpeg' ? 'jpeg' : 'png'); setImages(null); }}
              aria-label="Image format"
              className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPEG</option>
            </select>
            <select
              value={String(imgDpi)}
              onChange={(event) => { setImgDpi(Number(event.target.value)); setImages(null); }}
              aria-label="Image resolution"
              className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
            >
              <option value="96">96 dpi</option>
              <option value="150">150 dpi</option>
              <option value="200">200 dpi</option>
            </select>
            <button
              type="button"
              onClick={renderImages}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
            >
              <FileImage className="size-3.5" aria-hidden="true" />
              Draw the pages
            </button>
            <span className="text-muted-foreground">Each page becomes a picture at this resolution, so its text stops being selectable. One file per page.</span>
          </div>
          {images && images.length > 0 && (
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {images.map((image) => (
                <li key={image.name}>
                  <button
                    type="button"
                    onClick={() => downloadFile(image.blob, image.name, image.blob.type)}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    {image.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {panel === 'resize' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="text-muted-foreground">Paper</span>
          <select
            value={sheet}
            onChange={(event) => setSheet(event.target.value as SheetName)}
            aria-label="Paper size"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            {(Object.keys(SHEETS) as SheetName[]).map((key) => (
              <option key={key} value={key}>
                {SHEETS[key].label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Margin
            <input
              type="number"
              min={0}
              max={72}
              value={resizeMargin}
              onChange={(event) => setResizeMargin(Math.min(72, Math.max(0, Number(event.target.value) || 0)))}
              aria-label="Margin in points"
              className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring"
            />
            pt
          </label>
          <button
            type="button"
            onClick={downloadResized}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download resized PDF
          </button>
          <span className="text-muted-foreground">Each page is scaled to fit, centred and keeps its own way round. The text stays text.</span>
        </div>
      )}

      {panel === 'flat' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <button
            type="button"
            onClick={downloadFlat}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download flattened PDF
          </button>
          <span className="text-muted-foreground">What is typed in the form fields is drawn into the page and the fields are removed. Text and pictures are untouched.</span>
        </div>
      )}

      {panel === 'gray' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="text-muted-foreground">Resolution</span>
          <select
            value={String(grayDpi)}
            onChange={(event) => setGrayDpi(Number(event.target.value))}
            aria-label="Greyscale resolution"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            <option value="72">72 dpi</option>
            <option value="150">150 dpi</option>
            <option value="200">200 dpi</option>
          </select>
          <button
            type="button"
            onClick={downloadGray}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download greyscale PDF
          </button>
          <span className="text-muted-foreground">Each page is redrawn as a grey picture at this resolution, so the text is no longer selectable.</span>
        </div>
      )}

      {panel === 'nup' && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <span className="text-muted-foreground">Pages a sheet</span>
          <select
            value={nup.per}
            onChange={(event) => setNup({ ...nup, per: event.target.value === '4' ? '4' : '2' })}
            aria-label="Pages a sheet"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            <option value="2">2</option>
            <option value="4">4</option>
          </select>
          <select
            value={nup.order}
            onChange={(event) => setNup({ ...nup, order: event.target.value === 'booklet' ? 'booklet' : 'straight' })}
            aria-label="Sheet order"
            className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
          >
            <option value="straight">In order</option>
            <option value="booklet">Booklet (folded)</option>
          </select>
          <button
            type="button"
            onClick={downloadNup}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30 disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Download {nup.per}-up PDF
          </button>
          <span className="text-muted-foreground">Pages stay vector; nothing is rasterised.</span>
        </div>
      )}

      {splitMode && doc && (
        <div className="border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <p className="text-muted-foreground">
            {splits.length ? 'Click a page to move or remove a split. Each part downloads on its own.' : 'Click the page the first part should end on. Click again to remove the split.'}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {parts.map((part, index) => (
              <li key={`${part.start}-${part.end}`}>
                <button
                  type="button"
                  onClick={() => downloadPart(part.start, part.end, index + 1)}
                  className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 hover:border-foreground/30"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Part {index + 1}: pages {part.start + 1}-{part.end + 1}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showNumbering && doc && (
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-2 py-1.5 text-[13px]">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={numbering.on} onChange={(event) => setNumbering({ ...numbering, on: event.target.checked })} aria-label="Number the pages" />
            Number the pages
          </label>
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Where
            <select
              value={numbering.position}
              onChange={(event) => setNumbering({ ...numbering, position: event.target.value as Numbering['position'] })}
              aria-label="Number position"
              className="h-8 rounded-md border bg-background px-2 outline-none focus-visible:border-ring"
            >
              <option value="bottom-center">Bottom centre</option>
              <option value="bottom-right">Bottom right</option>
              <option value="top-center">Top centre</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Start at
            <input type="number" min={1} value={numbering.start} onChange={(event) => setNumbering({ ...numbering, start: Math.max(1, Number(event.target.value) || 1) })} aria-label="First page number" className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring" />
          </label>
          <label className="flex items-center gap-1.5 text-muted-foreground">
            Size
            <input type="number" min={6} max={36} value={numbering.size} onChange={(event) => setNumbering({ ...numbering, size: Math.min(36, Math.max(6, Number(event.target.value) || 10)) })} aria-label="Number size" className="h-8 w-16 rounded-md border bg-background px-2 tabular-nums outline-none focus-visible:border-ring" />
          </label>
        </div>
      )}

      {!doc ? (
        <div
          className="grid place-items-center px-6 py-16 text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) void open(file);
          }}
        >
          <div className="max-w-[42ch]">
            <p className="text-[15px] font-semibold">Open a PDF to work on it here</p>
            <p className="mt-1 text-[14px] text-muted-foreground">
              The pages appear as thumbnails and in the viewer, and the operations act on them. The file stays in this tab.
            </p>
            <Button className="mt-4" onClick={() => input.current?.click()}>
              <FileUp className="size-4" aria-hidden="true" />
              Open PDF
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[128px_minmax(0,1fr)]">
          <div className="max-h-[70vh] overflow-y-auto border-r p-2" aria-label="Pages">
            <ul className="flex flex-col gap-2">
              {slots.map((slot, index) => {
                const isSelected = selected.includes(index);
                return (
                  <li key={`${slot.source}-${index}`}>
                    <button
                      type="button"
                      onClick={(event) => pick(index, event)}
                      aria-pressed={isSelected}
                      aria-label={`Page ${index + 1}${isSelected ? ', selected' : ''}`}
                      className={cn(
                        'block w-full rounded-md border p-1 text-left transition-colors',
                        isSelected ? 'border-foreground/40 bg-muted' : 'border-transparent hover:border-foreground/20',
                      )}
                    >
                      <span className="relative block overflow-hidden rounded-sm bg-white">
                        <PageCanvas doc={doc} pageNumber={slot.source} rotation={slot.turn} width={104} className="block h-auto w-full" preview={linePreviews.get(index)} />
                      </span>
                      <span className="mt-1 block text-center font-mono text-[11px] tabular-nums text-muted-foreground">{index + 1}</span>
                    </button>
                    {splits.includes(index) && index < slots.length - 1 && (
                      <span className="mt-1 flex items-center gap-1 text-[10.5px] text-muted-foreground" aria-label="Split here">
                        <Scissors className="size-3" aria-hidden="true" />
                        <span className="h-px flex-1 border-t border-dashed border-foreground/40" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="max-h-[70vh] overflow-auto bg-muted/30 p-4">
            <div className="mx-auto flex flex-col items-center gap-4" style={{ width: viewerWidth }}>
              {slots.map((slot, index) => (
                <div
                  key={`${slot.source}-${index}-view`}
                  data-page-box
                  className={cn('relative w-full overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-black/5', selected.includes(index) && 'ring-2 ring-foreground/30')}
                  onClick={(event) => {
                    if (tool === 'select') pick(index, event);
                  }}
                  onPointerDown={(event) => {
                    if (tool === 'move') startLineMove(index, event);
                    else startDraw(index)(event);
                  }}
                  onPointerMove={(event) => {
                    if (tool === 'move') dragLine(event);
                    else moveDraw(event);
                  }}
                  onPointerUp={tool === 'move' ? endLineMove : endDraw}
                  onPointerCancel={tool === 'move' ? endLineMove : endDraw}
                  style={{ cursor: tool === 'move' ? 'move' : tool === 'select' ? undefined : 'crosshair' }}
                >
                  <PageCanvas doc={doc} pageNumber={slot.source} rotation={slot.turn} width={viewerWidth} className="block h-auto w-full" preview={linePreviews.get(index)} />
                  {lineMoves
                    .filter((move) => move.page === index && move.id === activeLine)
                    .map((move) => {
                      const sheet = lineSheets.get(index);
                      if (!sheet) return null;
                      const [ax, ay] = sheet.unit.convertToViewportPoint(move.x + move.dx, move.y + move.height + move.dy);
                      const [bx, by] = sheet.unit.convertToViewportPoint(move.x + move.width + move.dx, move.y + move.dy);
                      return (
                        <span
                          key={move.id}
                          aria-hidden="true"
                          className="pointer-events-none absolute border-2 border-dashed border-sky-500/80"
                          style={{
                            left: `${(Math.min(ax, bx) / sheet.unit.width) * 100}%`,
                            top: `${(Math.min(ay, by) / sheet.unit.height) * 100}%`,
                            width: `${(Math.abs(bx - ax) / sheet.unit.width) * 100}%`,
                            height: `${(Math.abs(by - ay) / sheet.unit.height) * 100}%`,
                          }}
                        />
                      );
                    })}
                  {watermark.on && watermark.text.trim() && (
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 font-bold whitespace-nowrap" style={{ color: '#737373', opacity: watermark.opacity, transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: watermark.scale * 34 }}>
                      {watermark.text}
                    </span>
                  )}
                  {heads.on && heads.header.trim() && (
                    <span aria-hidden="true" className="pointer-events-none absolute top-[3%] left-[6%]" style={{ color: '#404040', fontSize: heads.size }}>
                      {fillTokens(heads.header, index + 1, slots.length)}
                    </span>
                  )}
                  {heads.on && heads.footer.trim() && (
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-[3%] left-[6%]" style={{ color: '#404040', fontSize: heads.size }}>
                      {fillTokens(heads.footer, index + 1, slots.length)}
                    </span>
                  )}
                  {numbering.on && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute tabular-nums"
                      style={{
                        color: '#262626',
                        left: numbering.position === 'bottom-right' ? undefined : '50%',
                        right: numbering.position === 'bottom-right' ? '6%' : undefined,
                        transform: numbering.position === 'bottom-right' ? undefined : 'translateX(-50%)',
                        top: numbering.position === 'top-center' ? '3%' : undefined,
                        bottom: numbering.position === 'top-center' ? undefined : '3%',
                        fontSize: numbering.size * (620 / 612),
                      }}
                    >
                      {numbering.start + index}
                    </span>
                  )}
                  {marks
                    .filter((mark) => mark.page === index)
                    .map((mark) => (
                      <Fragment key={mark.id}>
                      {mark.kind === 'ink' && mark.points ? (
                        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <polyline
                            points={mark.points.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                            fill="none"
                            stroke={mark.color}
                            strokeWidth={Math.max(0.4, mark.size / 2)}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : mark.kind === 'highlight' ? (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute rounded-sm"
                          style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%`, width: `${mark.w * 100}%`, height: `${mark.h * 100}%`, background: mark.color, opacity: 0.35 }}
                        />
                      ) : (
                        <MarkBox key={mark.id} mark={mark} selected={active === mark.id} onSelect={() => setActive(mark.id)} onChange={(patch) => updateMark(mark.id, patch)} />
                      )}
                      </Fragment>
                    ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-3 py-2 text-[13px] text-muted-foreground">
        {doc ? (
          <>
            <span className="tabular-nums" data-testid="workspace-pages">
              {slots.length} {slots.length === 1 ? 'page' : 'pages'}
            </span>
            <span className="tabular-nums">{selected.length ? `${selected.length} selected` : 'nothing selected: operations apply to every page'}</span>
            <span className="tabular-nums">
              page {Math.min(current + 1, slots.length)} of {slots.length}
            </span>
        <span className="ml-auto">
              {operation === 'rotate' ? 'Turn a page, or select several' : operation === 'delete' ? 'Select the pages to remove' : 'Select a page and move it'}
            </span>
          </>
        ) : (
          <span>Nothing is uploaded: the PDF is read and written in this tab.</span>
        )}
      </div>
      {error && (
        <p className="border-t bg-destructive/10 px-3 py-2 text-[13px] text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
