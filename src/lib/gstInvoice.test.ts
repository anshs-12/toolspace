import { describe, expect, it } from 'vitest';
import { amountInWords, computeGst, gstinStateCode } from './gstInvoice';

const item = { description: 'Consulting', hsn: '9983', qty: 1, rate: 10000, gstRate: 18, inclusive: false };

describe('GST invoice math', () => {
  it('splits CGST and SGST inside one state', () => {
    const t = computeGst([item], 'Maharashtra', 'Maharashtra');
    expect(t.interState).toBe(false);
    expect(t.cgst).toBe(900);
    expect(t.sgst).toBe(900);
    expect(t.igst).toBe(0);
    expect(t.grandTotal).toBe(11800);
  });

  it('charges IGST across states', () => {
    const t = computeGst([item], 'Maharashtra', 'Karnataka');
    expect(t.interState).toBe(true);
    expect(t.igst).toBe(1800);
    expect(t.cgst + t.sgst).toBe(0);
  });

  it('backs tax out of inclusive prices', () => {
    const t = computeGst([{ ...item, rate: 11800, inclusive: true }], 'Delhi', 'Delhi');
    expect(t.taxable).toBe(10000);
    expect(t.tax).toBe(1800);
    expect(t.grandTotal).toBe(11800);
  });

  it('handles mixed slabs, quantities and round-off', () => {
    const t = computeGst([
      { description: 'A', hsn: '1', qty: 3, rate: 333.33, gstRate: 5, inclusive: false },
      { description: 'B', hsn: '2', qty: 1, rate: 100, gstRate: 28, inclusive: false },
    ], 'Goa', 'Goa');
    expect(t.taxable).toBe(1099.99);
    expect(t.grandTotal).toBe(Math.round(t.subtotal));
    expect(Math.abs(t.roundOff)).toBeLessThan(0.51);
  });

  it('parses GSTIN state codes and rejects junk', () => {
    expect(gstinStateCode('27ABCDE1234F1Z5')).toBe('27');
    expect(gstinStateCode('29ABCDE1234F1Z5')).toBe('29');
    expect(gstinStateCode('hello')).toBeNull();
  });

  it('writes amounts in Indian words', () => {
    expect(amountInWords(11800)).toBe('Eleven Thousand Eight Hundred Rupees Only');
    expect(amountInWords(1234567)).toBe('Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven Rupees Only');
    expect(amountInWords(10000000)).toBe('One Crore Rupees Only');
    expect(amountInWords(0)).toBe('Zero Rupees Only');
  });
});
