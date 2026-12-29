import { describe, expect, it } from 'vitest';
import { EXAMPLE_TOML, jsonToToml, parseToml, tomlToJson } from './toml';

describe('parseToml', () => {
  it('reads tables, arrays of tables and scalars', () => {
    const parsed = parseToml(EXAMPLE_TOML);
    expect(parsed).toEqual({
      ok: true,
      value: {
        title: 'toolspace',
        version: '1.0.0',
        keywords: ['tools', 'browser'],
        server: { port: 8080, debug: false },
        bin: [{ name: 'toolspace', path: 'src/main.rs' }],
      },
    });
  });

  it('reads dotted keys, inline tables, bases, dates and multiline strings', () => {
    const parsed = parseToml(
      ['a.b.c = 0xFF', 'point = { x = 1, y = 2 }', 'when = 2026-12-29T10:00:00Z', 'ratio = 1_000.5', 'text = """one', 'two"""', "path = 'C:\\tools'"].join('\n'),
    );
    expect(parsed).toEqual({
      ok: true,
      value: {
        a: { b: { c: 255 } },
        point: { x: 1, y: 2 },
        when: '2026-12-29T10:00:00Z',
        ratio: 1000.5,
        text: 'one\ntwo',
        path: 'C:\\tools',
      },
    });
  });

  it('reports the line of a mistake', () => {
    const parsed = parseToml('ok = 1\nbad = nope\n');
    expect(parsed).toMatchObject({ ok: false, line: 2 });
    expect(parseToml('a = 1\na = 2')).toMatchObject({ ok: false, line: 2 });
  });
});

describe('jsonToToml', () => {
  it('writes scalars first, then tables and arrays of tables', () => {
    const toml = jsonToToml({ title: 'x', server: { port: 80 }, bin: [{ name: 'a' }, { name: 'b' }] });
    expect(toml).toBe('title = "x"\n\n[server]\nport = 80\n\n[[bin]]\nname = "a"\n\n[[bin]]\nname = "b"\n');
    expect(parseToml(toml)).toEqual({ ok: true, value: { title: 'x', server: { port: 80 }, bin: [{ name: 'a' }, { name: 'b' }] } });
  });

  it('refuses null with its path, and a non-object top', () => {
    expect(() => jsonToToml({ a: { b: null } })).toThrow(/a\.b is null/);
    expect(() => jsonToToml([1, 2])).toThrow(/object at the top/);
  });

  it('round-trips the example', () => {
    const json = tomlToJson(EXAMPLE_TOML);
    expect(json.ok).toBe(true);
    if (json.ok) expect(parseToml(jsonToToml(JSON.parse(json.json)))).toEqual(parseToml(EXAMPLE_TOML));
  });
});
