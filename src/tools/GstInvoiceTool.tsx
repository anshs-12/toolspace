import { useMemo, useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { GST_STATES, amountInWords, computeGst, gstinStateCode, inr, type GstItem } from '@/lib/gstInvoice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IconButton } from './shared';
import ToolBar from './ToolBar';
import { useSaved } from './saved';
import { useToolRun } from '@/lib/analytics';

const SLABS = [0, 5, 12, 18, 28];
const blank = (): GstItem => ({ description: '', hsn: '', qty: 1, rate: 0, gstRate: 18, inclusive: false });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export default function GstInvoiceTool() {
  const [seller, setSeller] = useSaved('seller', '');
  const [sellerGstin, setSellerGstin] = useSaved('sellerGstin', '');
  const [sellerState, setSellerState] = useSaved('sellerState', 'Maharashtra');
  const [buyer, setBuyer] = useState('');
  const [buyerGstin, setBuyerGstin] = useState('');
  const [place, setPlace] = useState('Maharashtra');
  const [number, setNumber] = useState('INV-001');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<GstItem[]>([blank()]);
  const totals = useMemo(() => computeGst(items, sellerState, place), [items, sellerState, place]);
  useToolRun(items.some((i) => i.description && i.rate > 0) ? String(totals.grandTotal) : null);

  const setItem = (idx: number, patch: Partial<GstItem>) =>
    setItems((xs) => xs.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

  const onSellerGstin = (v: string) => {
    setSellerGstin(v.toUpperCase());
    const code = gstinStateCode(v);
    if (code && GST_STATES[code]) setSellerState(GST_STATES[code]);
  };

  const print = () => {
    const rows = totals.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.description)}</td><td>${esc(l.hsn)}</td><td>${l.qty}</td><td>${inr(l.rate)}</td><td>${inr(l.taxable)}</td><td>${l.gstRate}%</td><td>${inr(l.cgst + l.sgst + l.igst)}</td><td>${inr(l.total)}</td></tr>`).join('');
    const html = `<!doctype html><html><head><title>${esc(number)}</title><style>body{font-family:Arial,sans-serif;margin:40px;color:#111}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border:1px solid #ccc;padding:6px 8px;text-align:right;font-size:13px}td:nth-child(2){text-align:left}th{background:#f5f5f5}.r{text-align:right}</style></head><body>
<h2>Tax Invoice</h2><p><b>${esc(seller || 'Seller')}</b>${sellerGstin ? `<br>GSTIN: ${esc(sellerGstin)}` : ''}<br>${esc(sellerState)}</p>
<p>Invoice: <b>${esc(number)}</b> · Date: ${esc(date)}<br>Bill to: <b>${esc(buyer || 'Buyer')}</b>${buyerGstin ? `<br>GSTIN: ${esc(buyerGstin)}` : ''}<br>Place of supply: ${esc(place)}</p>
<table><tr><th>#</th><th>Description</th><th>HSN/SAC</th><th>Qty</th><th>Rate</th><th>Taxable</th><th>GST</th><th>Tax</th><th>Total</th></tr>${rows}</table>
<p class="r">Taxable: ₹${inr(totals.taxable)}<br>${totals.interState ? `IGST: ₹${inr(totals.igst)}` : `CGST: ₹${inr(totals.cgst)}<br>SGST: ₹${inr(totals.sgst)}`}<br>Round off: ₹${inr(totals.roundOff)}<br><b>Grand total: ₹${inr(totals.grandTotal)}</b></p>
<p>${amountInWords(totals.grandTotal)}</p><p style="color:#666;font-size:12px">Generated with toolspace.tech/gst-invoice-generator — check details before issuing. Not an e-invoice (no IRN).</p>
<script>window.onload=()=>window.print()<\/script></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
  };

  const field = (label: string, value: string, onChange: (v: string) => void, ph = '') => (
    <div>
      <Label className="mb-1 block text-[12.5px] font-normal text-muted-foreground">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} autoComplete="off" />
    </div>
  );
  const stateSelect = (label: string, value: string, onChange: (v: string) => void) => (
    <div>
      <Label className="mb-1 block text-[12.5px] font-normal text-muted-foreground">{label}</Label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-sm" aria-label={label}>
        {Object.values(GST_STATES).map((s) => <option key={s}>{s}</option>)}
      </select>
    </div>
  );

  return (
    <>
      <ToolBar onExample={() => {
        setSeller('Acme Studio'); setSellerGstin('27ABCDE1234F1Z5'); setSellerState('Maharashtra');
        setBuyer('Client Pvt Ltd'); setPlace('Karnataka');
        setItems([{ description: 'Website design services', hsn: '9983', qty: 1, rate: 50000, gstRate: 18, inclusive: false }]);
      }} />
      <div className="flex min-w-0 flex-col gap-5 p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {field('Your business name', seller, setSeller)}
          {field('Your GSTIN', sellerGstin, onSellerGstin, '27ABCDE1234F1Z5')}
          {stateSelect('Your state', sellerState, setSellerState)}
          {field('Buyer name', buyer, setBuyer)}
          {field('Buyer GSTIN (optional)', buyerGstin, (v) => setBuyerGstin(v.toUpperCase()))}
          {stateSelect('Place of supply', place, setPlace)}
          {field('Invoice number', number, setNumber)}
          <div>
            <Label className="mb-1 block text-[12.5px] font-normal text-muted-foreground">Invoice date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[2fr_1fr_0.6fr_1fr_0.8fr_auto]">
              {field('Description', item.description, (v) => setItem(idx, { description: v }))}
              {field('HSN/SAC', item.hsn, (v) => setItem(idx, { hsn: v }))}
              {field('Qty', String(item.qty), (v) => setItem(idx, { qty: Number(v) || 0 }))}
              {field('Rate ₹', String(item.rate), (v) => setItem(idx, { rate: Number(v) || 0 }))}
              <div>
                <Label className="mb-1 block text-[12.5px] font-normal text-muted-foreground">GST %</Label>
                <select value={item.gstRate} onChange={(e) => setItem(idx, { gstRate: Number(e.target.value) })} className="h-9 w-full rounded-md border bg-background px-2 text-sm" aria-label="GST rate">
                  {SLABS.map((s) => <option key={s} value={s}>{s}%</option>)}
                </select>
              </div>
              <IconButton label="Remove item" onClick={() => setItems((xs) => xs.filter((_, i) => i !== idx))} disabled={items.length === 1}><Trash2 /></IconButton>
              <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                <input type="checkbox" checked={item.inclusive} onChange={(e) => setItem(idx, { inclusive: e.target.checked })} /> rate includes GST
              </label>
            </div>
          ))}
          <Button variant="outline" size="sm" className="w-fit" onClick={() => setItems((xs) => [...xs, blank()])}><Plus className="size-4" /> Add item</Button>
        </div>
        <div className="rounded-lg border p-4 text-sm">
          <p>Taxable value: ₹{inr(totals.taxable)}</p>
          {totals.interState
            ? <p>IGST: ₹{inr(totals.igst)} <span className="text-muted-foreground">(different state)</span></p>
            : <p>CGST: ₹{inr(totals.cgst)} · SGST: ₹{inr(totals.sgst)} <span className="text-muted-foreground">(same state)</span></p>}
          <p>Round off: ₹{inr(totals.roundOff)}</p>
          <p className="mt-2 text-base font-semibold">Grand total: ₹{inr(totals.grandTotal)}</p>
          <p className="text-muted-foreground">{amountInWords(totals.grandTotal)}</p>
        </div>
        <Button onClick={print} className="w-fit"><Printer className="size-4" /> Print / save as PDF</Button>
      </div>
    </>
  );
}
