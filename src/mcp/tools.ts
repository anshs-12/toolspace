/**
 * The curated tools behind /mcp: JSON validate/format/convert, Base64, URL
 * encoding, text cleanup and timestamps. Each one calls the same library code
 * the site's pages use, so the MCP answer and the page answer can't drift.
 *
 * Everything here is pure and stateless: no storage, no network, no logging.
 * Inputs are bounded by ./limits, and every argument is checked before use, so
 * a bad request becomes a clear error instead of a crash.
 */
import { bytesToText, decodeBase64, encodeText, hexPreview } from '../lib/base64';
import { csvToJson } from '../lib/csvJson';
import { jsonToCsv, jsonToYaml, stringifyJson, type Delimiter, type Indent } from '../lib/jsonTools';
import { parseJson } from '../lib/jsonValue';
import { checkJson } from '../lib/json';
import { cleanLines, LINE_SORTS, type LineSort } from '../lib/lines';
import { isoWithOffset, parseTime, relative, rfc2822, toUnits, zoneOffset, type TimeUnit } from '../lib/timestamp';
import { urlDecode, urlEncode, type UrlMode } from '../lib/urlCodec';
import { yamlToJson } from '../lib/yamlJson';
import { jsonToToml, parseToml } from '../lib/toml';
import { LIMITS } from './limits';

import {
  InvalidParams,
  boolArg,
  enumArg,
  isArgs,
  isRecord,
  readJson,
  sized,
  textArg,
  type ToolArgs,
  type ToolDefinition,
  type ToolResult,
} from './kit';
import { HANDOFF_TOOLS } from './handoff';
import { TEXT_JSON_TOOLS } from './groups/textJson';

// The tool shape and the argument readers live in ./kit; re-exported here so the
// server and the tests keep importing them from the registry they belong to.
export { InvalidParams, isArgs } from './kit';
export type { ToolArgs, ToolDefinition, ToolResult } from './kit';

const INDENTS: readonly Indent[] = [2, 4, 'tab', 'minify'];

function indentArg(args: ToolArgs): Indent {
  const value = args.indent;
  if (value === undefined) return 2;
  if (value === 'tab' || value === 'minify' || value === 4) return value;
  if (value === 2) return 2;
  throw new InvalidParams('"indent" must be 2, 4, "tab" or "minify"');
}

const DELIMITERS: readonly Delimiter[] = [',', ';', '\t'];

function delimiterArg(args: ToolArgs): Delimiter {
  const value = args.delimiter;
  if (value === undefined) return ',';
  if (value === 'comma') return ',';
  if (value === 'semicolon') return ';';
  if (value === 'tab') return '\t';
  if (typeof value === 'string' && DELIMITERS.includes(value as Delimiter)) return value as Delimiter;
  throw new InvalidParams('"delimiter" must be ",", ";", "tab", "comma" or "semicolon"');
}

const URL_MODES: readonly UrlMode[] = ['component', 'uri', 'form'];
const TIME_UNITS: readonly (TimeUnit | 'auto')[] = ['auto', 's', 'ms', 'us', 'ns'];
const CONVERT_FORMATS = ['json', 'csv', 'yaml', 'toml'] as const;
type ConvertFormat = (typeof CONVERT_FORMATS)[number];

/** Turn any of the formats into a JS value, or report why it can't be read. */
function toValue(text: string, from: ConvertFormat, delimiter: Delimiter): { ok: true; value: unknown } | { ok: false; message: string } {
  if (from === 'json') return readJson(text);
  if (from === 'csv') {
    // types: numbers, true/false and null convert when they read back exactly; anything else stays text
    const read = csvToJson(text, { delimiter, header: true, types: true });
    return read.ok ? { ok: true, value: read.value } : { ok: false, message: `${read.message} at line ${read.line}, column ${read.column}` };
  }
  if (from === 'toml') {
    const read = parseToml(text);
    return read.ok ? { ok: true, value: read.value } : { ok: false, message: `${read.message} at line ${read.line}` };
  }
  const read = yamlToJson(text, 2);
  if (read.ok) return { ok: true, value: read.value };
  const where = read.line !== null && read.column !== null ? ` at line ${read.line}, column ${read.column}` : '';
  return { ok: false, message: `${read.message}${where}` };
}

/** Exactly one final line break, whether or not the formatter already wrote one. */
function withFinalNewline(text: string): string {
  return text.endsWith('\n') ? text : `${text}\n`;
}

function fromValue(value: unknown, to: ConvertFormat, delimiter: Delimiter): ToolResult {
  if (to === 'json') return sized(withFinalNewline(stringifyJson(value, 2, false)));
  if (to === 'yaml') return sized(jsonToYaml(value));
  if (to === 'toml') {
    try {
      return sized(jsonToToml(value));
    } catch (e) {
      return { text: `Could not write TOML: ${e instanceof Error ? e.message : 'unsupported value'}`, isError: true };
    }
  }
  const csv = jsonToCsv(value, { delimiter });
  if (csv.rows > LIMITS.csvRows) {
    return { text: `That would write ${csv.rows} CSV rows, over the ${LIMITS.csvRows} row limit.`, isError: true };
  }
  return sized(csv.csv);
}

const CORE_TOOLS: ToolDefinition[] = [
  {
    name: 'json_validate',
    title: 'Validate JSON',
    description: 'Check whether text is valid JSON. Reports the error message with its line and column when it is not.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The JSON text to check.', maxLength: LIMITS.textChars },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      const check = checkJson(textArg(args));
      if (check.status === 'empty') return { text: 'The text is empty.', isError: true };
      if (check.status === 'valid') return { text: 'Valid JSON.' };
      const where = check.line !== null && check.column !== null ? ` at line ${check.line}, column ${check.column}` : '';
      return { text: `Invalid JSON: ${check.message}${where}`, isError: true };
    },
  },
  {
    name: 'json_format',
    title: 'Format JSON',
    description: 'Pretty-print JSON with a chosen indentation, optionally sorting object keys so key order never shows up as a change.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The JSON text to format.', maxLength: LIMITS.textChars },
        indent: {
          // anyOf rather than type: ['integer', 'string']: a client that maps schemas onto a
          // single-type dialect (Gemini function declarations) can reject an array-typed "type".
          anyOf: [
            { type: 'integer', enum: [2, 4] },
            { type: 'string', enum: ['tab', 'minify'] },
          ],
          description: 'Spaces, "tab", or "minify" for one line. Default 2.',
        },
        sortKeys: { type: 'boolean', description: 'Sort object keys. Default true.' },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      const read = readJson(textArg(args));
      if (!read.ok) return { text: `Invalid JSON: ${read.message}`, isError: true };
      return sized(withFinalNewline(stringifyJson(read.value, indentArg(args), boolArg(args, 'sortKeys', true))));
    },
  },
  {
    name: 'json_convert',
    title: 'Convert between JSON, CSV, YAML and TOML',
    description: 'Convert text between JSON, CSV, YAML and TOML. CSV reads with a header row and keeps values that a number would change as text.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The text to convert.', maxLength: LIMITS.textChars },
        from: { type: 'string', enum: CONVERT_FORMATS, description: 'Format of the input.' },
        to: { type: 'string', enum: CONVERT_FORMATS, description: 'Format to produce; must differ from "from".' },
        delimiter: { type: 'string', enum: [',', ';', '\t', 'tab', 'comma', 'semicolon'], description: 'CSV delimiter. Default ",".' },
      },
      required: ['text', 'from', 'to'],
      additionalProperties: false,
    },
    run(args) {
      const text = textArg(args);
      const from = enumArg(args, 'from', CONVERT_FORMATS, 'json');
      const to = enumArg(args, 'to', CONVERT_FORMATS, 'json');
      if (from === to) throw new InvalidParams('"from" and "to" must be different formats');
      const delimiter = delimiterArg(args);
      const read = toValue(text, from, delimiter);
      if (!read.ok) return { text: `Could not read the ${from}: ${read.message}`, isError: true };
      return fromValue(read.value, to, delimiter);
    },
  },
  {
    name: 'base64_encode',
    title: 'Base64 encode',
    description: 'Encode UTF-8 text as Base64, standard or URL-safe.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The text to encode.', maxLength: LIMITS.textChars },
        urlSafe: { type: 'boolean', description: 'Use the URL-safe alphabet without padding. Default false.' },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      return sized(encodeText(textArg(args), boolArg(args, 'urlSafe', false)));
    },
  },
  {
    name: 'base64_decode',
    title: 'Base64 decode',
    description: 'Decode Base64 back to text. Accepts both alphabets, missing padding and line breaks; binary data comes back as a hex preview and a byte count.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The Base64 text to decode.', maxLength: LIMITS.textChars },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      const read = decodeBase64(textArg(args));
      if (!read.ok) {
        const where = read.index !== null ? ` at character ${read.index}` : '';
        return { text: `Invalid Base64: ${read.message}${where}`, isError: true };
      }
      const decoded = bytesToText(read.bytes);
      if (decoded !== null) return sized(decoded);
      return sized(`${hexPreview(read.bytes, 256)}\n\n${read.bytes.length} bytes, not valid UTF-8 text; showing the first ${Math.min(read.bytes.length, 256)} bytes as hex.`);
    },
  },
  {
    name: 'url_encode',
    title: 'URL encode',
    description: 'Percent-encode text for a URL, as a query component, a whole URI, or form data.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The text to encode.', maxLength: LIMITS.textChars },
        mode: { type: 'string', enum: URL_MODES, description: '"component" (default), "uri" or "form".' },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      return sized(urlEncode(textArg(args), enumArg(args, 'mode', URL_MODES, 'component')));
    },
  },
  {
    name: 'url_decode',
    title: 'URL decode',
    description: 'Decode percent-encoded text, as a query component, a whole URI, or form data where + means a space.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The text to decode.', maxLength: LIMITS.textChars },
        mode: { type: 'string', enum: URL_MODES, description: '"component" (default), "uri" or "form".' },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      const read = urlDecode(textArg(args), enumArg(args, 'mode', URL_MODES, 'component'));
      if (!read.ok) return { text: `Invalid percent-encoding: ${read.message} at character ${read.index}`, isError: true };
      return sized(read.text);
    },
  },
  {
    name: 'text_cleanup',
    title: 'Clean up a list of lines',
    description: 'Tidy lines of text: trim, drop empty lines, remove duplicates, then sort or reverse. Reports what changed.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'The lines to clean.', maxLength: LIMITS.textChars },
        trim: { type: 'boolean', description: 'Trim whitespace from each line. Default true.' },
        dropEmpty: { type: 'boolean', description: 'Drop empty lines. Default true.' },
        dedupe: { type: 'boolean', description: 'Remove duplicate lines, keeping the first. Default true.' },
        ignoreCase: { type: 'boolean', description: 'Treat lines that differ only in case as duplicates. Default false.' },
        sort: { type: 'string', enum: LINE_SORTS, description: 'Sort order. Default "none".' },
        reverse: { type: 'boolean', description: 'Reverse the final order. Default false.' },
      },
      required: ['text'],
      additionalProperties: false,
    },
    run(args) {
      const sort = enumArg<LineSort>(args, 'sort', LINE_SORTS, 'none');
      const result = cleanLines(textArg(args), {
        trim: boolArg(args, 'trim', true),
        dropEmpty: boolArg(args, 'dropEmpty', true),
        dedupe: boolArg(args, 'dedupe', true),
        ignoreCase: boolArg(args, 'ignoreCase', false),
        sort,
        reverse: boolArg(args, 'reverse', false),
      });
      if (result.lines.length > LIMITS.lines) {
        return { text: `That is ${result.lines.length} lines, over the ${LIMITS.lines} line limit.`, isError: true };
      }
      const { stats } = result;
      const note =
        `${stats.linesBefore} lines in, ${stats.linesAfter} out; ` +
        `${stats.removedDuplicates} duplicates and ${stats.removedEmpty} empty lines removed.`;
      return sized(`${result.text}\n\n${note}`);
    },
  },
  {
    name: 'timestamp_convert',
    title: 'Convert a timestamp',
    description: 'Turn a Unix timestamp or a date into ISO 8601, epoch seconds, epoch milliseconds, RFC 2822 and a relative time, with an optional time zone.',
    inputSchema: {
      type: 'object',
      properties: {
        value: {
          // anyOf for the same reason as json_format's indent: no array-typed "type".
          anyOf: [{ type: 'string' }, { type: 'number' }],
          description: 'A Unix timestamp or a date such as 2026-12-10T09:00:00Z.',
        },
        unit: { type: 'string', enum: TIME_UNITS, description: 'Unit of a numeric timestamp. Default "auto".' },
        timeZone: { type: 'string', description: 'IANA time zone for the local line, such as Asia/Kolkata.' },
      },
      required: ['value'],
      additionalProperties: false,
    },
    run(args) {
      const raw = args.value;
      if (typeof raw !== 'string' && typeof raw !== 'number') throw new InvalidParams('"value" must be a string or a number');
      if (typeof raw === 'string' && raw.length > 100) throw new InvalidParams('"value" is longer than a date or timestamp can be');
      const unit = enumArg<TimeUnit | 'auto'>(args, 'unit', TIME_UNITS, 'auto');
      const parsed = parseTime(String(raw), unit);
      if (!parsed.ok) return { text: parsed.message, isError: true };
      const { ms } = parsed;
      const units = toUnits(ms);
      const lines = [
        `ISO 8601 (UTC): ${isoWithOffset(ms, 0)}`,
        `Unix seconds: ${units.s}`,
        `Unix milliseconds: ${units.ms}`,
        `RFC 2822: ${rfc2822(ms)}`,
        `Relative: ${relative(ms, Date.now())}`,
      ];
      const zone = args.timeZone;
      if (zone !== undefined) {
        if (typeof zone !== 'string') throw new InvalidParams('"timeZone" must be a string');
        try {
          lines.push(`Local (${zone}): ${isoWithOffset(ms, zoneOffset(ms, zone))}`);
        } catch {
          throw new InvalidParams(`"timeZone" is not a time zone this tool knows: ${zone}`);
        }
      }
      return { text: lines.join('\n') };
    },
  },
];

/**
 * Everything /mcp publishes: the JSON, Base64, URL, text and timestamp tools
 * first, then the tools that hand the work back to their page, then each group
 * of tools that runs here. llms.txt lists this array, so it can't go stale.
 */
export const TOOLS: ToolDefinition[] = [...CORE_TOOLS, ...HANDOFF_TOOLS, ...TEXT_JSON_TOOLS];

/** The tool with this name, or undefined. */
export function toolByName(name: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.name === name);
}

