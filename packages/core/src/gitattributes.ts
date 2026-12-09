import { readText, resolveIn, writeText } from './fs-utils.js';

export const GITATTRIBUTES_FILE = '.gitattributes';
const BEGIN = '# >>> ColletFrame: generated files keep LF line endings (managed block, do not edit) >>>';
const END = '# <<< ColletFrame <<<';

/** Framework folders every workspace has, whatever the agent. */
const CORE_PATTERNS = ['.colletframe/**'];

/** The managed block for the given patterns: one `<pattern> text eol=lf` line each. */
export function renderAttributesBlock(patterns: string[]): string {
  const lines = [...new Set([...CORE_PATTERNS, ...patterns])].map((pattern) => `${pattern} text eol=lf`);
  return [BEGIN, ...lines, END].join('\n');
}

interface Located {
  text: string;
  /** The block as found, or undefined when the file has none. */
  block?: string;
  start: number;
  end: number;
}

function locate(root: string): Located {
  const text = (readText(resolveIn(root, GITATTRIBUTES_FILE)) ?? '').replace(/\r\n/g, '\n');
  const start = text.indexOf(BEGIN);
  if (start === -1) return { text, start: -1, end: -1 };
  const endAt = text.indexOf(END, start);
  const end = endAt === -1 ? text.length : endAt + END.length;
  return { text, block: text.slice(start, end), start, end };
}

/** State of the managed block: `ok`, `missing` or `changed`. */
export function attributesState(root: string, patterns: string[]): 'ok' | 'missing' | 'changed' {
  const { block } = locate(root);
  if (block === undefined) return 'missing';
  return block === renderAttributesBlock(patterns) ? 'ok' : 'changed';
}

/**
 * Writes the managed block to `.gitattributes`. Only the block is written; every line outside it
 * belongs to the project and is kept as it is. Returns true when the file changed.
 */
export function ensureAttributes(root: string, patterns: string[]): boolean {
  const wanted = renderAttributesBlock(patterns);
  const { text, block, start, end } = locate(root);
  if (block === wanted) return false;
  let next: string;
  if (block === undefined) {
    const prefix = text === '' || text.endsWith('\n') ? text : `${text}\n`;
    next = `${prefix}${wanted}\n`;
  } else {
    next = `${text.slice(0, start)}${wanted}${text.slice(end)}`;
    if (!next.endsWith('\n')) next += '\n';
  }
  writeText(resolveIn(root, GITATTRIBUTES_FILE), next);
  return true;
}
