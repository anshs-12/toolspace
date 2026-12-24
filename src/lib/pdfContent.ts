/** The parts of a PDF content stream every tool that rewrites one needs: its bytes, its tokens and its matrices. */

/**
 * Bytes as text, one character each. Not TextDecoder('latin1'): that is windows-1252, which turns
 * 0x80-0x9F into other characters, so curly quotes and two-byte glyph codes would not survive the way back.
 */
export function latin1(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return out;
}

export function bytesOf(text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 0xff;
  return out;
}

const isSpace = (c: string) => c === ' ' || c === '\n' || c === '\r' || c === '\t' || c === '\f' || c === '\0';
const isDelim = (c: string) => isSpace(c) || '()<>[]{}/%'.includes(c);

export interface Token {
  t: 'num' | 'op' | 'name' | 'str' | 'hex' | 'arro' | 'arrc' | 'dictopen' | 'dictclose' | 'comment' | 'data' | 'junk';
  raw: string;
  s: number;
  e: number;
  v?: number;
}

/** Where an inline image's bytes stop: at an EI on its own that is followed by readable instructions again. */
function inlineImageEnd(src: string, from: number): number {
  const mark = /[\s\0]EI(?=[\s\0]|$)/g;
  mark.lastIndex = from;
  for (let m = mark.exec(src); m; m = mark.exec(src)) {
    if (!/[^\t\n\f\r\0 -~]/.test(src.slice(m.index + 3, m.index + 24))) return m.index;
  }
  return src.length;
}

/** The stream, cut into the pieces a content stream is made of. */
export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (isSpace(c)) {
      i++;
      continue;
    }
    if (c === '%') {
      let j = i;
      while (j < src.length && src[j] !== '\n' && src[j] !== '\r') j++;
      tokens.push({ t: 'comment', raw: src.slice(i, j), s: i, e: j });
      i = j;
      continue;
    }
    if (c === '(') {
      let j = i + 1;
      let depth = 1;
      while (j < src.length && depth > 0) {
        const ch = src[j]!;
        if (ch === '\\') {
          j += 2;
          continue;
        }
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        j++;
      }
      tokens.push({ t: 'str', raw: src.slice(i, j), s: i, e: j });
      i = j;
      continue;
    }
    if (c === '<' && src[i + 1] === '<') {
      tokens.push({ t: 'dictopen', raw: '<<', s: i, e: i + 2 });
      i += 2;
      continue;
    }
    if (c === '>' && src[i + 1] === '>') {
      tokens.push({ t: 'dictclose', raw: '>>', s: i, e: i + 2 });
      i += 2;
      continue;
    }
    if (c === '<') {
      const close = src.indexOf('>', i);
      const j = close < 0 ? src.length : close + 1;
      tokens.push({ t: 'hex', raw: src.slice(i, j), s: i, e: j });
      i = j;
      continue;
    }
    if (c === '[' || c === ']') {
      tokens.push({ t: c === '[' ? 'arro' : 'arrc', raw: c, s: i, e: i + 1 });
      i++;
      continue;
    }
    if (c === '/') {
      let j = i + 1;
      while (j < src.length && !isDelim(src[j]!)) j++;
      tokens.push({ t: 'name', raw: src.slice(i, j), s: i, e: j });
      i = j;
      continue;
    }
    if (c === '{' || c === '}' || c === ')' || c === '>') {
      tokens.push({ t: 'junk', raw: c, s: i, e: i + 1 });
      i++;
      continue;
    }
    let j = i;
    while (j < src.length && !isDelim(src[j]!)) j++;
    const raw = src.slice(i, j);
    const v = Number(raw);
    tokens.push(raw !== '' && Number.isFinite(v) ? { t: 'num', raw, s: i, e: j, v } : { t: 'op', raw, s: i, e: j });
    i = j;
    // The bytes of an inline image are not drawing instructions, whatever they look like
    if (raw === 'ID') {
      const end = inlineImageEnd(src, j + 1);
      tokens.push({ t: 'data', raw: '', s: j + 1, e: end });
      i = end;
    }
  }
  return tokens;
}

export type Matrix = [number, number, number, number, number, number];

/** m × n, the way a PDF applies one matrix inside another. */
export function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[1] * n[2],
    m[0] * n[1] + m[1] * n[3],
    m[2] * n[0] + m[3] * n[2],
    m[2] * n[1] + m[3] * n[3],
    m[4] * n[0] + m[5] * n[2] + n[4],
    m[4] * n[1] + m[5] * n[3] + n[5],
  ];
}

export function apply(m: Matrix, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}
