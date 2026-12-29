import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { toast } from 'sonner';
import { pdfPageTotal } from '@/lib/pdfRender';
import { compressToTarget, fits, parseSize, sizedName, type Attempt } from '@/lib/pdfTargetSize';
import { showSize } from '@/lib/pdfRaster';
import { Button } from '@/components/ui/button';
import { IconButton, StatusLine, downloadFile } from './shared';
import ToolBar from './ToolBar';
import PdfDrop from './pdfDrop';
import { Choice } from './imageShared';
import { useSaved } from './saved';
import { useToolRun } from '@/lib/analytics';
import { sampleScanPdf } from './pdfSample';

const LIMITS = ['100 KB', '200 KB', '500 KB', '1 MB', '2 MB'];

export default function ResizeToSizePdfTool({ preset }: { preset?: string } = {}) {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState(0);
  const [savedTarget, setSavedTarget] = useSaved<string>('target', '500 KB', (v) => typeof v === 'string');
  // A variant page (compress-pdf-to-100kb) opens already aimed at its limit, whatever was saved here before
  const [presetTarget, setPresetTarget] = useState(preset ?? '');
  const target = preset ? presetTarget : savedTarget;
  const setTarget = preset ? setPresetTarget : setSavedTarget;
  const [result, setResult] = useState<{ best: Attempt; bytes: Uint8Array } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const take = async (picked: File) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const data = new Uint8Array(await picked.arrayBuffer());
      const count = await pdfPageTotal(data);
      if (!count) throw new Error('no pages');
      setFile(picked);
      setBytes(data);
      setPages(count);
    } catch {
      setFile(null);
      setBytes(null);
      setError(`${picked.name} is password-protected or not a PDF`);
    }
    setBusy(false);
  };

  const limit = parseSize(target);
  /** Another limit makes the last result an answer to a different question. */
  const aim = (next: string) => {
    setTarget(next);
    setResult(null);
  };
  const reached = result && limit ? fits({ ...result.best, bytes: result.bytes.length }, limit) : false;

  const go = async () => {
    if (!bytes || !limit) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const out = await compressToTarget(bytes, limit);
      setResult({ best: out.best, bytes: out.result });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be rebuilt');
    }
    setBusy(false);
  };

  useToolRun(file ? target : null);

  return (
    <>
      <ToolBar
        onExample={async () => {
          try {
            await take(await sampleScanPdf());
          } catch {
            toast.error('Couldn’t build the sample PDF');
          }
        }}
      />

      {!file ? (
        <PdfDrop onPick={(picked) => void take(picked)} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 border-y px-4 py-2 font-mono text-[12.5px]" data-testid="target-source">
            <span>
              {file.name} · {pages.toLocaleString()} page{pages === 1 ? '' : 's'} · {showSize(file.size)}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <IconButton label="Choose another PDF" onClick={() => { setFile(null); setResult(null); }}>
                <X />
              </IconButton>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 border-b px-4 py-3">
            <label className="flex flex-col gap-1 text-[13px] text-muted-foreground">
              Get it under
              <input
                value={target}
                onChange={(e) => aim(e.target.value)}
                aria-label="Target size"
                placeholder="500 KB"
                className="h-9 w-[140px] rounded-lg border bg-background px-2 text-center font-mono text-[14px] outline-none focus-visible:border-ring"
              />
            </label>
            <Choice label="Common limits" value={target} onChange={aim} options={LIMITS.map((value) => ({ value, label: value }))} disabled={busy} />
            <Button size="sm" onClick={() => void go()} disabled={busy || !limit || !bytes || bytes.length <= limit}>
              Try it
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (!result || !file) return;
                downloadFile(new Blob([result.bytes as unknown as BlobPart], { type: 'application/pdf' }), sizedName(file.name), 'application/pdf');
              }}
              disabled={!result}
            >
              <Download /> Save PDF
            </Button>
          </div>

          <StatusLine tone={result && !reached ? 'warn' : 'muted'}>
            {busy
              ? 'Trying smaller settings until it fits…'
              : limit && bytes && bytes.length <= limit
                ? `This file is ${showSize(file.size)}, already under ${target}. Upload it as it is: nothing here would make it better.`
              : !limit
                ? 'Type a size like 500 KB or 2 MB.'
                : !result
                  ? 'The pages are redrawn at a series of lower resolutions until the file fits. That means the text stops being selectable, so this is for scans and print, not for forms.'
                  : reached
                    ? `Fits: ${showSize(file.size)} became ${showSize(result.bytes.length)} at ${result.best.dpi} dpi and quality ${Math.round(result.best.quality * 100)}. The text is now part of a picture.`
                    : `Even the smallest setting came out at ${showSize(result.bytes.length)}, over your ${target}. A file that is mostly text does not shrink this way; keep the original or split it.`}
          </StatusLine>
        </>
      )}

      {error && <StatusLine tone="error">{error}</StatusLine>}
    </>
  );
}
