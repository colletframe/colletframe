import { readFileSync } from 'node:fs';

/** The brand assets shipped in `brand/` next to `dist/` (see `brand/LICENSE.md`). */
const BRAND_DIR = new URL('../brand/', import.meta.url);

export type Role = 'accent' | 'success' | 'warning' | 'error' | 'info' | 'muted';

interface PaletteEntry {
  truecolor: { dark: string; light: string };
  ansi256: { dark: number; light: number };
  ansi16: number;
}

type Palette = Record<Role, PaletteEntry>;

interface Banner {
  /** Rows of pixels, two per terminal line: `none`, `ring` or `dot`. */
  pixels: string[][];
}

const readAsset = <T>(name: string): T => JSON.parse(readFileSync(new URL(name, BRAND_DIR), 'utf8')) as T;

/** Colours a piece of text in a brand role. Without colour it returns the text unchanged. */
export type Paint = (role: Role, text: string) => string;

export const plain: Paint = (_role, text) => text;

/**
 * Colour follows the usual terminal conventions: only when the output is a terminal,
 * never with --json, and never when NO_COLOR is set to a non-empty value (no-color.org).
 */
export function colourEnabled(options: { isTTY: boolean; json: boolean; env: NodeJS.ProcessEnv }): boolean {
  if (!options.isTTY || options.json) return false;
  if (options.env.NO_COLOR) return false;
  return options.env.TERM !== 'dumb';
}

export type ColourDepth = 'truecolor' | 'ansi256' | 'ansi16';

/** The colour depth the terminal declares; the brand palette has a value for each. */
export function colourDepth(env: NodeJS.ProcessEnv): ColourDepth {
  const colorterm = (env.COLORTERM ?? '').toLowerCase();
  if (colorterm === 'truecolor' || colorterm === '24bit') return 'truecolor';
  if ((env.TERM ?? '').includes('256')) return 'ansi256';
  return 'ansi16';
}

function sgr(entry: PaletteEntry, depth: ColourDepth): string {
  // The terminal background is unknown: dark values for 256 colours and truecolor, as the palette advises;
  // the 16 basic colours follow the terminal's own theme.
  if (depth === 'truecolor') {
    const hex = entry.truecolor.dark.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `38;2;${r};${g};${b}`;
  }
  if (depth === 'ansi256') return `38;5;${entry.ansi256.dark}`;
  return String(entry.ansi16);
}

/** A painter in the brand colours, or `plain` when colour is off. */
export function painter(enabled: boolean, env: NodeJS.ProcessEnv): Paint {
  if (!enabled) return plain;
  const palette = readAsset<Palette>('ansi.json');
  const depth = colourDepth(env);
  return (role, text) => (text === '' ? text : `\u001b[${sgr(palette[role], depth)}m${text}\u001b[39m`);
}

/** One terminal character for a top and a bottom pixel. */
function cell(top: string, bottom: string): string {
  const t = top !== 'none';
  const b = bottom !== 'none';
  return t && b ? '█' : t ? '▀' : b ? '▄' : ' ';
}

/**
 * The CLI banner: the collet mark from the brand's `banner.json`, the name and version beside it.
 * The ring takes the terminal's text colour and the centre dot the accent, as in the brand's banner.
 */
export function banner(version: string, paint: Paint, tagline = 'engineering process for AI agents'): string[] {
  const { pixels } = readAsset<Banner>('banner.json');
  const lines: string[] = [];
  for (let row = 0; row < pixels.length; row += 2) {
    const top = pixels[row]!;
    const bottom = pixels[row + 1] ?? top.map(() => 'none');
    let line = '';
    for (let col = 0; col < top.length; col++) {
      const char = cell(top[col]!, bottom[col]!);
      line += top[col] === 'dot' || bottom[col] === 'dot' ? paint('accent', char) : char;
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  const width = Math.max(...pixels.map((p) => p.length));
  const pad = (line: string, visible: number) => line + ' '.repeat(Math.max(0, width - visible));
  const visibleLength = (line: string) => line.replace(/\u001b\[[0-9;]*m/g, '').length;
  const middle = Math.floor(lines.length / 2) - 1;
  lines[middle] = `${pad(lines[middle]!, visibleLength(lines[middle]!))}   ${paint('accent', 'ColletFrame')} ${version}`;
  lines[middle + 1] = `${pad(lines[middle + 1]!, visibleLength(lines[middle + 1]!))}   ${paint('muted', tagline)}`;
  return lines;
}
