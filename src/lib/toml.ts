/**
 * TOML to JSON and back, for the config files people actually paste: tables,
 * arrays of tables, dotted and quoted keys, strings (basic, literal and
 * multiline), integers in every base, floats, booleans, dates, arrays and
 * inline tables. Dates come out as strings, because JSON has no date type.
 * Written here rather than pulled in as a dependency, like the YAML converter.
 */

export type TomlResult = { ok: true; value: Record<string, unknown> } | { ok: false; message: string; line: number };

class TomlError extends Error {
  constructor(
    message: string,
    readonly line: number,
  ) {
    super(message);
  }
}

const BARE_KEY = /^[A-Za-z0-9_-]+/;

class Parser {
  private pos = 0;
  private line = 1;

  constructor(private readonly text: string) {}

  private peek(): string {
    return this.text[this.pos] ?? '';
  }

  private advance(n = 1): string {
    const taken = this.text.slice(this.pos, this.pos + n);
    this.line += (taken.match(/\n/g) ?? []).length;
    this.pos += n;
    return taken;
  }

  private fail(message: string): never {
    throw new TomlError(message, this.line);
  }

  /** Spaces and tabs, not newlines. */
  private spaces(): void {
    while (this.peek() === ' ' || this.peek() === '\t') this.advance();
  }

  /** Blank lines and comment lines between entries. */
  private blankLines(): void {
    for (;;) {
      this.spaces();
      if (this.peek() === '#') while (this.peek() && this.peek() !== '\n') this.advance();
      if (this.peek() === '\n' || this.peek() === '\r') {
        this.advance();
        continue;
      }
      return;
    }
  }

  parse(): Record<string, unknown> {
    const root: Record<string, unknown> = {};
    let table = root;
    for (;;) {
      this.blankLines();
      if (this.pos >= this.text.length) return root;
      if (this.peek() === '[') {
        table = this.tableHeader(root);
      } else {
        const keys = this.keyPath();
        this.spaces();
        if (this.advance() !== '=') this.fail('Expected "=" after the key');
        this.spaces();
        const value = this.value();
        this.assign(table, keys, value);
      }
      this.spaces();
      if (this.peek() === '#') while (this.peek() && this.peek() !== '\n') this.advance();
      if (this.pos < this.text.length && this.peek() !== '\n' && this.peek() !== '\r') {
        this.fail(`Unexpected "${this.peek()}" after the value`);
      }
    }
  }

  private tableHeader(root: Record<string, unknown>): Record<string, unknown> {
    const array = this.text.startsWith('[[', this.pos);
    this.advance(array ? 2 : 1);
    this.spaces();
    const keys = this.keyPath();
    this.spaces();
    if (array) {
      if (!this.text.startsWith(']]', this.pos)) this.fail('Expected "]]" to close the array of tables');
      this.advance(2);
    } else if (this.advance() !== ']') {
      this.fail('Expected "]" to close the table name');
    }
    let node: Record<string, unknown> = root;
    for (const key of keys.slice(0, -1)) node = this.childTable(node, key);
    const last = keys[keys.length - 1]!;
    if (array) {
      const existing = node[last];
      if (existing === undefined) node[last] = [];
      if (!Array.isArray(node[last])) this.fail(`"${last}" is already defined and is not an array of tables`);
      const entry: Record<string, unknown> = {};
      (node[last] as unknown[]).push(entry);
      return entry;
    }
    return this.childTable(node, last, true);
  }

  private childTable(node: Record<string, unknown>, key: string, header = false): Record<string, unknown> {
    const existing = node[key];
    if (existing === undefined) {
      const made: Record<string, unknown> = {};
      node[key] = made;
      return made;
    }
    if (Array.isArray(existing)) {
      const last = existing[existing.length - 1];
      if (last && typeof last === 'object') return last as Record<string, unknown>;
      this.fail(`"${key}" is an array, not a table`);
    }
    if (typeof existing !== 'object' || existing === null) this.fail(`"${key}" is already defined as a value`);
    if (header && (existing as Record<string, unknown>).__defined) this.fail(`Table "${key}" is defined twice`);
    if (header) Object.defineProperty(existing, '__defined', { value: true, enumerable: false });
    return existing as Record<string, unknown>;
  }

  private assign(table: Record<string, unknown>, keys: string[], value: unknown): void {
    let node = table;
    for (const key of keys.slice(0, -1)) node = this.childTable(node, key);
    const last = keys[keys.length - 1]!;
    if (last in node) this.fail(`"${last}" is defined twice`);
    node[last] = value;
  }

  private keyPath(): string[] {
    const keys: string[] = [];
    for (;;) {
      this.spaces();
      keys.push(this.key());
      this.spaces();
      if (this.peek() !== '.') return keys;
      this.advance();
    }
  }

  private key(): string {
    const ch = this.peek();
    if (ch === '"' || ch === "'") return this.string() as string;
    const match = BARE_KEY.exec(this.text.slice(this.pos));
    if (!match) this.fail('Expected a key');
    this.advance(match[0].length);
    return match[0];
  }

  private value(): unknown {
    const ch = this.peek();
    if (ch === '"' || ch === "'") return this.string();
    if (ch === '[') return this.array();
    if (ch === '{') return this.inlineTable();
    // A bare value runs to the end of the line, a comment, or a closing bracket
    const rest = this.text.slice(this.pos);
    const match = /^[^\n#,}\]]+/.exec(rest);
    if (!match) this.fail('Expected a value');
    const raw = match[0].trim();
    this.advance(match[0].length);
    return this.bareValue(raw);
  }

  private bareValue(raw: string): unknown {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    const cleaned = raw.replace(/_/g, '');
    if (/^[+-]?0x[0-9a-fA-F]+$/.test(cleaned)) return parseInt(cleaned.replace(/^[+-]?0x/, ''), 16) * (cleaned.startsWith('-') ? -1 : 1);
    if (/^[+-]?0o[0-7]+$/.test(cleaned)) return parseInt(cleaned.replace(/^[+-]?0o/, ''), 8) * (cleaned.startsWith('-') ? -1 : 1);
    if (/^[+-]?0b[01]+$/.test(cleaned)) return parseInt(cleaned.replace(/^[+-]?0b/, ''), 2) * (cleaned.startsWith('-') ? -1 : 1);
    if (/^[+-]?(inf|nan)$/.test(cleaned)) this.fail('Infinity and NaN have no JSON form');
    if (/^[+-]?(\d+\.\d*|\d+)([eE][+-]?\d+)?$/.test(cleaned) && /\d/.test(cleaned)) {
      const num = Number(cleaned);
      if (Number.isFinite(num)) return num;
    }
    // Dates and times: kept as the string the file wrote
    if (/^\d{4}-\d{2}-\d{2}([Tt ]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})?)?$/.test(raw)) return raw;
    if (/^\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(raw)) return raw;
    this.fail(`"${raw}" is not a TOML value (strings need quotes)`);
  }

  private string(): string {
    const quote = this.peek();
    const triple = this.text.startsWith(quote.repeat(3), this.pos);
    if (triple) {
      this.advance(3);
      if (this.peek() === '\n') this.advance();
      const end = this.text.indexOf(quote.repeat(3), this.pos);
      if (end === -1) this.fail('This multiline string never closes');
      const raw = this.text.slice(this.pos, end);
      this.advance(end - this.pos + 3);
      return quote === '"' ? this.unescape(raw.replace(/\\\n\s*/g, '')) : raw;
    }
    this.advance();
    let out = '';
    for (;;) {
      const ch = this.peek();
      if (!ch || ch === '\n') this.fail('This string never closes');
      if (ch === quote) {
        this.advance();
        return out;
      }
      if (ch === '\\' && quote === '"') {
        out += this.escape();
        continue;
      }
      out += this.advance();
    }
  }

  private escape(): string {
    this.advance(); // the backslash
    const ch = this.advance();
    const simple: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', b: '\b', f: '\f', e: '\u001b' };
    if (ch in simple) return simple[ch]!;
    if (ch === 'u' || ch === 'U') {
      const digits = ch === 'u' ? 4 : 8;
      const hex = this.text.slice(this.pos, this.pos + digits);
      if (!new RegExp(`^[0-9a-fA-F]{${digits}}$`).test(hex)) this.fail('Bad unicode escape');
      this.advance(digits);
      return String.fromCodePoint(parseInt(hex, 16));
    }
    this.fail(`Unknown escape "\\${ch}"`);
  }

  private unescape(raw: string): string {
    return raw.replace(/\\(u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|.)/g, (_m, esc: string) => {
      const simple: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', b: '\b', f: '\f', e: '\u001b' };
      if (esc in simple) return simple[esc]!;
      if (esc.startsWith('u') || esc.startsWith('U')) return String.fromCodePoint(parseInt(esc.slice(1), 16));
      return esc;
    });
  }

  private array(): unknown[] {
    this.advance(); // [
    const items: unknown[] = [];
    for (;;) {
      this.blankLines();
      if (this.peek() === ']') {
        this.advance();
        return items;
      }
      items.push(this.value());
      this.blankLines();
      if (this.peek() === ',') {
        this.advance();
        continue;
      }
      if (this.peek() === ']') {
        this.advance();
        return items;
      }
      this.fail('Expected "," or "]" in the array');
    }
  }

  private inlineTable(): Record<string, unknown> {
    this.advance(); // {
    const table: Record<string, unknown> = {};
    this.spaces();
    if (this.peek() === '}') {
      this.advance();
      return table;
    }
    for (;;) {
      const keys = this.keyPath();
      this.spaces();
      if (this.advance() !== '=') this.fail('Expected "=" after the key');
      this.spaces();
      this.assign(table, keys, this.value());
      this.spaces();
      if (this.peek() === ',') {
        this.advance();
        this.spaces();
        continue;
      }
      if (this.peek() === '}') {
        this.advance();
        return table;
      }
      this.fail('Expected "," or "}" in the inline table');
    }
  }
}

export function parseToml(text: string): TomlResult {
  try {
    return { ok: true, value: new Parser(text).parse() };
  } catch (e) {
    if (e instanceof TomlError) return { ok: false, message: e.message, line: e.line };
    return { ok: false, message: 'This TOML could not be read', line: 1 };
  }
}

export function tomlToJson(text: string): { ok: true; json: string } | { ok: false; message: string; line: number } {
  const parsed = parseToml(text);
  if (!parsed.ok) return parsed;
  return { ok: true, json: `${JSON.stringify(parsed.value, null, 2)}\n` };
}

const bareKey = (key: string) => (/^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key));

function scalar(value: unknown, path: string): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error(`${path} is not a finite number, and TOML has no JSON-style infinity here`);
    return Number.isInteger(value) ? String(value) : String(value);
  }
  if (value === null) throw new Error(`${path} is null, and TOML has no null: remove it or use an empty string`);
  throw new Error(`${path} cannot be written as TOML`);
}

const isTable = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isTableArray = (v: unknown): v is Record<string, unknown>[] => Array.isArray(v) && v.length > 0 && v.every(isTable);

function inline(value: unknown, path: string): string {
  if (Array.isArray(value)) return `[${value.map((v, i) => inline(v, `${path}[${i}]`)).join(', ')}]`;
  if (isTable(value)) {
    const parts = Object.entries(value).map(([k, v]) => `${bareKey(k)} = ${inline(v, `${path}.${k}`)}`);
    return `{ ${parts.join(', ')} }`;
  }
  return scalar(value, path);
}

function writeTable(table: Record<string, unknown>, path: string[], lines: string[]): void {
  const here = path.join('.');
  for (const [key, value] of Object.entries(table)) {
    if (isTable(value) || isTableArray(value)) continue;
    lines.push(`${bareKey(key)} = ${inline(value, here ? `${here}.${key}` : key)}`);
  }
  for (const [key, value] of Object.entries(table)) {
    if (isTable(value)) {
      lines.push('', `[${[...path, key].map(bareKey).join('.')}]`);
      writeTable(value, [...path, key], lines);
    } else if (isTableArray(value)) {
      for (const entry of value) {
        lines.push('', `[[${[...path, key].map(bareKey).join('.')}]]`);
        writeTable(entry, [...path, key], lines);
      }
    }
  }
}

/** JSON value (an object at the top) written as TOML. Throws with the path on null. */
export function jsonToToml(value: unknown): string {
  if (!isTable(value)) throw new Error('TOML starts with a table, so the JSON must be an object at the top');
  const lines: string[] = [];
  writeTable(value, [], lines);
  return `${lines.join('\n').replace(/^\n+/, '')}\n`;
}

export const EXAMPLE_TOML = `# Cargo-style config
title = "toolspace"
version = "1.0.0"
keywords = ["tools", "browser"]

[server]
port = 8080
debug = false

[[bin]]
name = "toolspace"
path = "src/main.rs"
`;
