import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'TOML to JSON converter',
  lede: 'Paste a Cargo.toml, pyproject.toml or any TOML config and get JSON, or turn a JSON object back into TOML. Tables, arrays of tables, dotted keys and dates included; it runs in your browser.',
  steps: [
    { title: 'Paste or open the file', body: 'TOML on the left, JSON on the right. Flip the direction to write TOML from JSON instead.' },
    { title: 'Read the result', body: 'Tables become nested objects, arrays of tables become arrays, and dates come out as strings because JSON has no date type.' },
    { title: 'Copy or download', body: 'Errors name the line, so a broken config points at itself.' },
  ],
  faq: [
    { q: 'What happens to dates?', a: 'They are kept exactly as written, as JSON strings: 2026-12-29T10:00:00Z stays that text. JSON has no date type, and inventing a timezone would change the value.' },
    { q: 'Why does JSON to TOML refuse null?', a: 'TOML has no null. The converter names the path that holds one instead of silently dropping it, so you can remove it or use an empty string.' },
    { q: 'Does it handle arrays of tables?', a: 'Yes: [[bin]] entries become a JSON array of objects, and a JSON array of objects becomes [[bin]] entries again.' },
    { q: 'Is my config uploaded?', a: 'No. Conversion happens in this tab; config files often hold paths and settings worth keeping on your own machine.' },
  ],
  example: {
    intro: 'A small config with a table and an array of tables.',
    inputLabel: 'toml',
    input: 'title = "toolspace"\n\n[server]\nport = 8080\n\n[[bin]]\nname = "toolspace"',
    outputLabel: 'json',
    output: '{\n  "title": "toolspace",\n  "server": {\n    "port": 8080\n  },\n  "bin": [\n    {\n      "name": "toolspace"\n    }\n  ]\n}',
  },
  mistakes: [
    { title: 'Unquoted strings', body: 'TOML strings need quotes. title = toolspace is an error; title = "toolspace" is a string.' },
    { title: 'Keys after a table header', body: 'Everything after [server] belongs to that table until the next header. A top-level key written below it lands inside server.' },
  ],
  sources: [
    { title: 'TOML specification', url: 'https://toml.io/en/v1.0.0', about: 'the format this converter reads and writes' },
  ],
  related: ['json-to-yaml', 'json-formatter', 'yaml-validator', 'json-validator'],
};

export default content;
