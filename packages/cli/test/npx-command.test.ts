import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { renderWorkspaceFiles, type WorkspaceConfig } from '@colletframe/core';
import { currentRelease } from '../src/release.js';

/**
 * ColletFrame is not installed globally, so a bare `colletframe <command>` does not exist on
 * the PATH. Everything shipped or generated must call `npx @colletframe/cli <command>`.
 */
const BARE_COMMAND = /(^|[^/@\w-])colletframe (init|status|doctor|sync|update|help|version|workflow)\b/m;

const packagesDir = fileURLToPath(new URL('../../', import.meta.url));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith('.ts') ? [path] : [];
  });
}

function bareCalls(text: string): string[] {
  return text.split('\n').filter((line) => BARE_COMMAND.test(line));
}

describe('the CLI is called through npx', () => {
  it('recognises a bare command and accepts the npx form', () => {
    expect(bareCalls('run `colletframe doctor --json`')).toHaveLength(1);
    expect(bareCalls('colletframe sync')).toHaveLength(1);
    expect(bareCalls('run `npx @colletframe/cli doctor --json`')).toHaveLength(0);
    expect(bareCalls('the `colletframe` skill')).toHaveLength(0);
  });

  it('shipped skills never call a bare colletframe command', () => {
    for (const skill of currentRelease().skills) {
      expect(bareCalls(skill.body), `skill ${skill.id}`).toEqual([]);
    }
  });

  it('generated files never call a bare colletframe command', () => {
    const config: WorkspaceConfig = { configVersion: 1, agents: ['claude-code'], channel: 'beta', updates: { check: false } };
    const files = renderWorkspaceFiles(mkdtempSync(join(tmpdir(), 'colletframe-npx-')), config, currentRelease());
    expect(files.length).toBeGreaterThan(1);
    for (const file of files) expect(bareCalls(file.content), file.path).toEqual([]);
  });

  it('CLI messages and doctor hints never call a bare colletframe command', () => {
    for (const pkg of ['cli', 'core', 'driver-claude-code', 'skills']) {
      for (const path of sourceFiles(join(packagesDir, pkg, 'src'))) {
        expect(bareCalls(readFileSync(path, 'utf8')), path).toEqual([]);
      }
    }
  });
});
