import { describe, expect, it } from 'vitest';
import { JSON_MESSAGES } from '@/guides/content';
import { htmlToMarkdown } from './md/html';

describe('the JSON error guide', () => {
  it.each(JSON_MESSAGES)('%s gives the Chrome message the guide quotes', (wrote, chrome) => {
    let message = '';
    try {
      JSON.parse(wrote);
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message.startsWith(chrome)).toBe(true);
  });
});

describe('tables in the markdown pages', () => {
  it('keeps the rows, the header line and a "|" inside a cell', () => {
    const html = '<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>x|y</td><td><strong>z</strong></td></tr></tbody></table>';
    expect(htmlToMarkdown(html)).toBe('| A | B |\n| --- | --- |\n| x\\|y | **z** |');
  });
});
