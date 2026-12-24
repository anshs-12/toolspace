import { useId } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { compactValue, valueClass, type ColumnChoice } from '@/lib/jsonTable';
import type { CsvResult } from '@/lib/jsonTools';

/** More than this and the preview would be slower to draw than the CSV is to make. */
const PREVIEW_COLUMNS = 60;

/** Which columns go in the CSV and in what order, with the first rows as they will be written. */
export default function CsvColumns({
  columns,
  result,
  changed,
  onChange,
}: {
  columns: { name: string; on: boolean }[];
  result: CsvResult;
  /** Whether anything differs from the file's own order. */
  changed: boolean;
  onChange: (choice: ColumnChoice) => void;
}) {
  const id = useId();
  const save = (next: { name: string; on: boolean }[]) => onChange({ order: next.map((c) => c.name), off: next.filter((c) => !c.on).map((c) => c.name) });
  const move = (i: number, by: -1 | 1) => {
    const next = [...columns];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    save(next);
  };
  const setAll = (on: boolean) => save(columns.map((c) => ({ ...c, on })));
  const shown = result.columns.slice(0, PREVIEW_COLUMNS);

  return (
    <section aria-label="Columns and preview" className="border-t">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 pt-3">
        <h2 className="text-[13px] font-semibold">Columns</h2>
        <span className="text-[12.5px] text-muted-foreground">
          {result.columns.length} of {columns.length} in the CSV
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="xs" onClick={() => setAll(true)}>
            All
          </Button>
          <Button variant="ghost" size="xs" onClick={() => setAll(false)}>
            None
          </Button>
          <Button variant="ghost" size="xs" disabled={!changed} onClick={() => onChange({ order: [], off: [] })}>
            <RotateCcw /> Reset
          </Button>
        </span>
      </div>
      <ul className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto px-3 py-2.5" aria-label="Columns, in order">
        {columns.map((c, i) => (
          <li key={c.name} className="flex max-w-full items-center rounded-md border bg-background" data-off={!c.on || undefined}>
            <button
              type="button"
              aria-label={`Move ${c.name} left`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
              className="grid h-8 w-7 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-25"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <label htmlFor={`${id}-${i}`} className={`flex min-w-0 cursor-pointer items-center gap-1.5 font-mono text-[12.5px] ${c.on ? '' : 'text-faint line-through'}`}>
              <input
                id={`${id}-${i}`}
                type="checkbox"
                aria-label={c.name}
                checked={c.on}
                onChange={() => save(columns.map((x, k) => (k === i ? { ...x, on: !x.on } : x)))}
                className="size-3.5 shrink-0 accent-foreground"
              />
              <span className="max-w-[220px] truncate" title={c.name}>
                {c.name}
              </span>
            </label>
            <button
              type="button"
              aria-label={`Move ${c.name} right`}
              disabled={i === columns.length - 1}
              onClick={() => move(i, 1)}
              className="grid h-8 w-7 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-25"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      {shown.length > 0 && (
        <>
          <p className="border-t px-3 py-2 text-[12.5px] text-muted-foreground">
            {result.rows > result.preview.length ? `Preview of the first ${result.preview.length} of ${result.rows.toLocaleString()} rows` : 'Preview'}
            {result.columns.length > shown.length && `, first ${shown.length} columns`}
            {(result.rows > result.preview.length || result.columns.length > shown.length) && '. The CSV has all of them.'}
          </p>
          <div className="max-h-[360px] overflow-auto border-t" tabIndex={0} role="region" aria-label="Preview table">
            <table className="w-max min-w-full border-collapse font-mono text-[12.5px]" aria-label="CSV preview">
              <thead className="sticky top-0 z-[1] bg-background">
                <tr className="border-b">
                  {shown.map((name) => (
                    <th key={name} scope="col" className="max-w-[280px] truncate px-3 py-1.5 text-left font-medium text-muted-foreground" title={name}>
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.preview.map((row, r) => (
                  <tr key={r} className="border-b last:border-b-0 hover:bg-[var(--bg-hover)]">
                    {shown.map((name, k) => {
                      const v = row[k];
                      // null is an empty cell in the CSV, so it is one here
                      return (
                        <td key={name} className={`max-w-[280px] truncate px-3 py-1 ${v == null ? '' : valueClass(v)}`} title={v == null ? undefined : compactValue(v, 500)}>
                          {v == null ? '' : compactValue(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
