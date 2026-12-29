/**
 * What every /mcp tool module shares: the tool shape, the argument readers that
 * turn a bad argument into a clear -32602, and the output size guard. Keeping
 * them here lets each group of tools live in its own module without importing
 * the registry that assembles them.
 */
import { checkJson } from '../lib/json';
import { parseJson } from '../lib/jsonValue';
import { LIMITS } from './limits';

/** A tool result: the text handed back to the caller, and whether it reports a failure. */
export interface ToolResult {
  text: string;
  isError?: boolean;
}

/** The arguments a tool was called with, as JSON-RPC delivered them. */
export type ToolArgs = Record<string, unknown>;

export interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  /** JSON Schema for the arguments, published by tools/list. */
  inputSchema: Record<string, unknown>;
  /**
   * True when the tool never runs here: it needs something that must not reach
   * a server, so /mcp answers with the page that does the work in the browser.
   * llms.txt marks these, so an agent knows before calling.
   */
  handoff?: boolean;
  /**
   * MCP tool annotations published by tools/list. Every tool here is a pure
   * function of its arguments (handoff tools process nothing), so the default
   * in the server is read-only, non-destructive, idempotent, closed-world;
   * a tool that ever breaks that must say so here.
   */
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };
  run(args: ToolArgs): ToolResult;
}

/** Thrown when the arguments don't match the tool's schema; the server turns it into -32602. */
export class InvalidParams extends Error {}

export const isRecord = (value: unknown): value is ToolArgs => typeof value === 'object' && value !== null && !Array.isArray(value);

/** True when the value can be passed as a tool's arguments object. */
export const isArgs = isRecord;

export function textArg(args: ToolArgs, key = 'text'): string {
  const value = args[key];
  if (typeof value !== 'string') throw new InvalidParams(`"${key}" must be a string`);
  if (value.length > LIMITS.textChars) {
    throw new InvalidParams(`"${key}" is ${value.length} characters, over the ${LIMITS.textChars} character limit`);
  }
  return value;
}

/** An optional string argument with its own ceiling (a pattern, a date, a URL). */
export function strArg(args: ToolArgs, key: string, max: number, fallback?: string): string | undefined {
  const value = args[key];
  if (value === undefined) return fallback;
  if (typeof value !== 'string') throw new InvalidParams(`"${key}" must be a string`);
  if (value.length > max) throw new InvalidParams(`"${key}" is ${value.length} characters, over the ${max} character limit`);
  return value;
}

export function enumArg<T extends string>(args: ToolArgs, key: string, allowed: readonly T[], fallback: T): T {
  const value = args[key];
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new InvalidParams(`"${key}" must be one of: ${allowed.join(', ')}`);
  }
  return value as T;
}

export function boolArg(args: ToolArgs, key: string, fallback: boolean): boolean {
  const value = args[key];
  if (value === undefined) return fallback;
  if (typeof value !== 'boolean') throw new InvalidParams(`"${key}" must be true or false`);
  return value;
}

export function intArg(args: ToolArgs, key: string, fallback: number, min: number, max: number): number {
  const value = args[key];
  if (value === undefined) return fallback;
  if (typeof value !== 'number' || !Number.isInteger(value)) throw new InvalidParams(`"${key}" must be a whole number`);
  if (value < min || value > max) throw new InvalidParams(`"${key}" must be between ${min} and ${max}`);
  return value;
}

/** A required number that may be a whole number or a decimal (money, percentages, prices). */
export function numArg(args: ToolArgs, key: string): number {
  const value = args[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new InvalidParams(`"${key}" must be a number`);
  return value;
}

/** Refuses a result past the output ceiling, and passes anything else through. */
export function sized(text: string): ToolResult {
  if (text.length > LIMITS.outputChars) {
    return { text: `The result would be ${text.length} characters, over the ${LIMITS.outputChars} character limit. Send less text.`, isError: true };
  }
  return { text };
}

/** Parse JSON, reporting the library's own message when it isn't valid. */
export function readJson(text: string): { ok: true; value: unknown } | { ok: false; message: string } {
  const check = checkJson(text);
  if (check.status === 'valid') return { ok: true, value: parseJson(text) };
  if (check.status === 'empty') return { ok: false, message: 'The text is empty' };
  const where = check.line !== null && check.column !== null ? ` at line ${check.line}, column ${check.column}` : '';
  return { ok: false, message: `${check.message}${where}` };
}
