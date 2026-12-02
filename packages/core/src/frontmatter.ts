import { normalizeText } from './fs-utils.js';

export interface ParsedDocument {
  data: Record<string, string>;
  body: string;
}

/**
 * Parses a Markdown document with flat YAML frontmatter (`key: value` lines).
 * Nested YAML is deliberately not supported: skill metadata stays flat and the
 * runtime has no third-party dependencies.
 */
export function parseFrontmatter(source: string): ParsedDocument {
  const text = normalizeText(source);
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 4);
  if (end === -1) throw new Error('Unterminated frontmatter: missing closing ---');
  const data: Record<string, string> = {};
  for (const [index, raw] of text.slice(4, end).split('\n').entries()) {
    const line = raw.trimEnd();
    if (line === '' || line.trimStart().startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon <= 0) throw new Error(`Invalid frontmatter line ${index + 2}: "${line}"`);
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  const afterClose = text.indexOf('\n', end + 4);
  const body = afterClose === -1 ? '' : text.slice(afterClose + 1);
  return { data, body: body.replace(/^\n+/, '') };
}

/** Serializes flat frontmatter; values are double-quoted when YAML would otherwise misread them. */
export function stringifyFrontmatter(data: Record<string, string>, body: string): string {
  const lines = Object.entries(data).map(([key, value]) => {
    const needsQuotes = /^[\s'"[\]{}>|*&!%@`#,?-]|:\s|\s#|\s$/.test(value) || value === '';
    return `${key}: ${needsQuotes ? JSON.stringify(value) : value}`;
  });
  return `---\n${lines.join('\n')}\n---\n\n${body.replace(/^\n+/, '')}`;
}
