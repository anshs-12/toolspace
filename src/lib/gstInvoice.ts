/** GST invoice math: CGST+SGST inside one state, IGST across states. All money in rupees, 2dp. */

export interface GstItem {
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  /** GST slab percent, e.g. 18 */
  gstRate: number;
  /** true when `rate` already includes GST */
  inclusive: boolean;
}

export interface GstLine extends GstItem {
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface GstTotals {
  lines: GstLine[];
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  subtotal: number;
  roundOff: number;
  grandTotal: number;
  interState: boolean;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function computeGst(items: GstItem[], sellerState: string, placeOfSupply: string): GstTotals {
  const interState = sellerState.trim().toLowerCase() !== placeOfSupply.trim().toLowerCase();
  const lines = items.map((item) => {
    const gross = item.qty * item.rate;
    const taxable = r2(item.inclusive ? gross / (1 + item.gstRate / 100) : gross);
    const tax = r2(taxable * (item.gstRate / 100));
    const cgst = interState ? 0 : r2(tax / 2);
    const sgst = interState ? 0 : r2(tax - cgst);
    const igst = interState ? tax : 0;
    return { ...item, taxable, cgst, sgst, igst, total: r2(taxable + tax) };
  });
  const sum = (k: 'taxable' | 'cgst' | 'sgst' | 'igst' | 'total') => r2(lines.reduce((a, l) => a + l[k], 0));
  const subtotal = sum('total');
  const grandTotal = Math.round(subtotal);
  return {
    lines,
    taxable: sum('taxable'),
    cgst: sum('cgst'),
    sgst: sum('sgst'),
    igst: sum('igst'),
    tax: r2(sum('cgst') + sum('sgst') + sum('igst')),
    subtotal,
    roundOff: r2(grandTotal - subtotal),
    grandTotal,
    interState,
  };
}

/** GSTIN: 2-digit state code, 10-char PAN, entity, Z, checksum. Format only, not a lookup. */
export function gstinStateCode(gstin: string): string | null {
  const m = /^(\d{2})[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.exec(gstin.trim().toUpperCase());
  return m ? m[1] : null;
}

export const GST_STATES: Record<string, string> = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur',
  '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal',
  '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '26': 'Dadra and Nagar Haveli and Daman and Diu', '27': 'Maharashtra', '29': 'Karnataka',
  '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry',
  '35': 'Andaman and Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh',
};

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function under1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
  const rest = n % 100;
  if (rest >= 20) parts.push(TENS[Math.floor(rest / 10)] + (rest % 10 ? ` ${ONES[rest % 10]}` : ''));
  else if (rest > 0) parts.push(ONES[rest]);
  return parts.join(' ');
}

/** Indian system: thousand, lakh, crore. */
export function amountInWords(amount: number): string {
  const rupees = Math.floor(Math.abs(amount));
  if (rupees === 0) return 'Zero Rupees Only';
  const parts: string[] = [];
  const crore = Math.floor(rupees / 10_000_000);
  const lakh = Math.floor((rupees % 10_000_000) / 100_000);
  const thousand = Math.floor((rupees % 100_000) / 1_000);
  const rest = rupees % 1_000;
  if (crore) parts.push(`${under1000(crore)} Crore`);
  if (lakh) parts.push(`${under1000(lakh)} Lakh`);
  if (thousand) parts.push(`${under1000(thousand)} Thousand`);
  if (rest) parts.push(under1000(rest));
  return `${parts.join(' ')} Rupees Only`;
}

export const inr = (n: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
