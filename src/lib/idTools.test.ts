import { describe, expect, it } from 'vitest';
import { findIdMatches, idPageLayout, passportSheet } from './idTools';

describe('findIdMatches', () => {
  it('hides the first 8 digits of a spaced Aadhaar number', () => {
    const text = 'Aadhaar 2345 6789 0123 issued';
    const [m] = findIdMatches(text);
    expect(m?.kind).toBe('Aadhaar');
    expect(text.slice(m!.from, m!.to)).toBe('2345 6789');
  });

  it('handles an unspaced Aadhaar number', () => {
    const text = '234567890123';
    const [m] = findIdMatches(text);
    expect(text.slice(m!.from, m!.to)).toBe('23456789');
  });

  it('does not treat a 16-digit VID as an Aadhaar number', () => {
    const text = 'VID 2345 6789 0123 4567';
    const matches = findIdMatches(text);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.kind).toBe('VID');
    expect(text.slice(matches[0]!.from, matches[0]!.to)).toBe('2345 6789 0123');
  });

  it('hides all but the last 4 characters of a PAN', () => {
    const text = 'PAN ABCDE1234F';
    const [m] = findIdMatches(text);
    expect(m?.kind).toBe('PAN');
    expect(text.slice(m!.from, m!.to)).toBe('ABCDE1');
  });

  it('ignores phone numbers and dates', () => {
    expect(findIdMatches('Call 9876543210 on 29/12/2026')).toHaveLength(0);
  });
});

describe('passportSheet', () => {
  it('fits a full grid on A4 and 6 on 4x6 inch', () => {
    expect(passportSheet(210, 297).cells).toHaveLength(30); // 5 cols x 6 rows at 35x45 + gaps
    const fourBySix = passportSheet(101.6, 152.4);
    expect(fourBySix.cols).toBe(2);
    expect(fourBySix.rows).toBe(3);
  });

  it('keeps every cell inside the sheet', () => {
    for (const cell of passportSheet(210, 297).cells) {
      expect(cell.x).toBeGreaterThanOrEqual(0);
      expect(cell.y).toBeGreaterThanOrEqual(0);
      expect(cell.x + 35).toBeLessThanOrEqual(210);
      expect(cell.y + 45).toBeLessThanOrEqual(297);
    }
  });
});

describe('idPageLayout', () => {
  it('stacks both sides inside A4 with signing room below', () => {
    const l = idPageLayout();
    expect(l.front.x).toBeGreaterThan(0);
    expect(l.back.y + l.cardH).toBeLessThan(297 - 40);
  });
});
