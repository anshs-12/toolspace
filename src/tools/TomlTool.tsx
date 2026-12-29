import { useDeferredValue, useMemo, useRef } from 'react';
import { useToolRun } from '@/lib/analytics';
import { EXAMPLE_TOML, jsonToToml, tomlToJson } from '@/lib/toml';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import CodeEditor, { type CodeEditorHandle } from './CodeEditor';
import { InputActions, JsonStatusLine, OutputActions, Panel, StatusLine, useJsonInput } from './shared';
import ToolBar from './ToolBar';
import { useSaved } from './saved';

type Direction = 'toml-json' | 'json-toml';
const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'toml-json', label: 'TOML → JSON' },
  { value: 'json-toml', label: 'JSON → TOML' },
];

export default function TomlTool() {
  const [direction, setDirection] = useSaved<Direction>('direction', 'toml-json', (v) => DIRECTIONS.some((d) => d.value === v));
  const { text, setText, parsed } = useJsonInput();
  const [tomlText, setTomlText] = useSaved('toml', '');
  const inputRef = useRef<CodeEditorHandle>(null);
  const toToml = direction === 'json-toml';

  const toml = useMemo(() => {
    if (!toToml || parsed.status !== 'valid') return '';
    try {
      return jsonToToml(parsed.value);
    } catch {
      return '';
    }
  }, [toToml, parsed]);
  const tomlError = useMemo(() => {
    if (!toToml || parsed.status !== 'valid') return null;
    try {
      jsonToToml(parsed.value);
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : 'This JSON cannot be written as TOML';
    }
  }, [toToml, parsed]);
  const deferredToml = useDeferredValue(tomlText);
  const fromToml = useMemo(() => (!toToml && deferredToml.trim() ? tomlToJson(deferredToml) : null), [toToml, deferredToml]);
  const json = fromToml?.ok ? fromToml.json : '';
  useToolRun(toToml ? toml : json);

  const directionToggle = (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={direction}
      onValueChange={(v) => v && setDirection(v as Direction)}
      aria-label="Direction"
    >
      {DIRECTIONS.map((d) => (
        <ToggleGroupItem key={d.value} value={d.value}>
          {d.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );

  if (toToml) {
    return (
      <>
        <ToolBar onExample={() => setText('{\n  "title": "toolspace",\n  "server": { "port": 8080, "debug": false },\n  "keywords": ["tools", "browser"]\n}\n')}>{directionToggle}</ToolBar>
        <JsonStatusLine parsed={parsed} onJump={(l, c) => inputRef.current?.goToLine(l, c)} />
        {tomlError && (
          <StatusLine tone="error" label="TOML status">
            {tomlError}
          </StatusLine>
        )}
        <div className="tool-panes">
          <Panel title="json" onFile={setText} actions={<InputActions onLoad={setText} onClear={() => setText('')} canClear={!!text} />}>
            <CodeEditor
              ref={inputRef}
              value={text}
              onChange={setText}
              lang="c"
              errorLine={parsed.status === 'invalid' ? parsed.check.line : null}
              placeholder="Paste JSON here, or open a file"
              ariaLabel="JSON input"
              className="tool-editor"
            />
          </Panel>
          <Panel title="toml" actions={<OutputActions text={toml} fileName="data.toml" mime="application/toml" />}>
            <CodeEditor value={toml} readOnly lang="hash" ariaLabel="TOML output" className="tool-editor" />
          </Panel>
        </div>
      </>
    );
  }

  return (
    <>
      <ToolBar onExample={() => setTomlText(EXAMPLE_TOML)}>{directionToggle}</ToolBar>
      {!fromToml ? (
        <StatusLine tone="muted" label="TOML status">
          Paste TOML, open a file, or load the example.
        </StatusLine>
      ) : fromToml.ok ? (
        <StatusLine tone="ok" label="TOML status">
          Valid TOML
        </StatusLine>
      ) : (
        <StatusLine
          tone="error"
          label="TOML status"
          action={
            fromToml.line != null && (
              <Button variant="outline" size="xs" onClick={() => inputRef.current?.goToLine(fromToml.line!, 1)}>
                Go to error
              </Button>
            )
          }
        >
          {fromToml.message}
          {fromToml.line != null && ` at line ${fromToml.line}`}
        </StatusLine>
      )}
      <div className="tool-panes">
        <Panel
          title="toml"
          onFile={setTomlText}
          actions={<InputActions onLoad={setTomlText} onClear={() => setTomlText('')} canClear={!!tomlText} accept=".toml,application/toml,text/plain" />}
        >
          <CodeEditor
            ref={inputRef}
            value={tomlText}
            onChange={setTomlText}
            lang="hash"
            errorLine={fromToml && !fromToml.ok ? fromToml.line : null}
            placeholder="Paste TOML here, or open a file"
            ariaLabel="TOML input"
            className="tool-editor"
          />
        </Panel>
        <Panel title="json" actions={<OutputActions text={json} fileName="data.json" mime="application/json" />}>
          <CodeEditor value={json} readOnly lang="c" ariaLabel="JSON output" className="tool-editor" />
        </Panel>
      </div>
    </>
  );
}
