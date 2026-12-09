import { describe, expect, it } from 'vitest';
import { banner, colourDepth, colourEnabled, painter, plain } from '../src/brand.js';
import { main } from '../src/main.js';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ESC = '\u001b[';

describe('brand colours', () => {
  it.each([
    [{ isTTY: true, json: false, env: {} }, true],
    [{ isTTY: false, json: false, env: {} }, false],
    [{ isTTY: true, json: true, env: {} }, false],
    [{ isTTY: true, json: false, env: { NO_COLOR: '1' } }, false],
    [{ isTTY: true, json: false, env: { NO_COLOR: '' } }, true],
    [{ isTTY: true, json: false, env: { TERM: 'dumb' } }, false],
  ])('colour for %j is %s', (options, expected) => {
    expect(colourEnabled(options)).toBe(expected);
  });

  it('uses the brand palette at the depth the terminal declares', () => {
    expect(colourDepth({ COLORTERM: 'truecolor' })).toBe('truecolor');
    expect(colourDepth({ TERM: 'xterm-256color' })).toBe('ansi256');
    expect(colourDepth({})).toBe('ansi16');
    expect(painter(true, { COLORTERM: 'truecolor' })('accent', 'x')).toBe(`${ESC}38;2;139;123;255mx${ESC}39m`);
    expect(painter(true, { TERM: 'xterm-256color' })('error', 'x')).toBe(`${ESC}38;5;209mx${ESC}39m`);
    expect(painter(true, {})('success', 'x')).toBe(`${ESC}32mx${ESC}39m`);
    expect(painter(false, {})('success', 'x')).toBe('x');
  });

  it('draws the mark with the name and version', () => {
    const lines = banner('9.9.9', plain);
    expect(lines).toHaveLength(8);
    expect(lines.join('\n')).toContain('ColletFrame 9.9.9');
    expect(lines[0]).toBe('   ▄▄██ ██▄▄');
    expect(lines.join('')).not.toContain(ESC);
    expect(banner('9.9.9', painter(true, {})).join('')).toContain(ESC);
  });
});

describe('CLI output', () => {
  function run(argv: string[], isTTY: boolean, env: NodeJS.ProcessEnv = {}) {
    const out: string[] = [];
    const cwd = mkdtempSync(join(tmpdir(), 'colletframe-brand-'));
    return main(argv, { cwd, env: { COLLETFRAME_NO_UPDATE_CHECK: '1', ...env }, isTTY, out: (t) => out.push(t), err: () => {} }).then(
      (code) => ({ code, text: out.join('\n') }),
    );
  }

  it('greets with the banner and colours in a terminal', async () => {
    const { code, text } = await run(['init'], true);
    expect(code).toBe(0);
    expect(text).toContain('▄▄██ ██▄▄');
    expect(text).toContain(ESC);
  });

  it.each([
    ['without a terminal', ['init'], false, {}],
    ['with NO_COLOR', ['init'], true, { NO_COLOR: '1' }],
    ['with --json', ['init', '--json'], true, {}],
  ])('prints no colour %s', async (_name, argv, isTTY, env) => {
    const { code, text } = await run(argv as string[], isTTY as boolean, env);
    expect(code).toBe(0);
    expect(text).not.toContain(ESC);
  });

  it('keeps --json output one JSON document, without the banner', async () => {
    const { text } = await run(['init', '--json'], true);
    expect(() => JSON.parse(text)).not.toThrow();
  });

  it('shows the banner before the help only in a terminal', async () => {
    expect((await run(['help'], true)).text).toContain('▄▄██ ██▄▄');
    expect((await run(['help'], false)).text).not.toContain('▄▄██');
  });
});
