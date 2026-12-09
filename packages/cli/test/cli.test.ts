import { describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from '../src/args.js';
import { decideLaunch } from '../src/launcher.js';
import { main } from '../src/main.js';
import { selfVersion } from '../src/release.js';
import { parseVersion } from '@colletframe/core';

function workspaceAt(version: string): string {
  const root = mkdtempSync(join(tmpdir(), 'colletframe-cli-'));
  writeFileSync(join(root, 'colletframe.lock.json'), JSON.stringify({ lockVersion: 1, colletframe: version, migrations: [], files: {} }));
  return root;
}

function io(cwd: string) {
  const out: string[] = [];
  const err: string[] = [];
  return { out, err, io: { cwd, env: { COLLETFRAME_NO_UPDATE_CHECK: '1' }, out: (t: string) => out.push(t), err: (t: string) => err.push(t) } };
}

describe('args', () => {
  it('parses commands, values, booleans and repeatable flags', () => {
    expect(parseArgs(['update', '--to', '0.2.0', '--yes', '--agent=claude-code,cursor', '--agent', 'copilot'])).toEqual({
      command: 'update',
      positionals: [],
      flags: { to: '0.2.0', yes: true, agent: ['claude-code', 'cursor', 'copilot'] },
    });
  });
});

describe('launcher', () => {
  it('delegates to the pinned version', () => {
    const root = workspaceAt('0.3.0');
    expect(decideLaunch(['status'], root, {}, '0.2.0')).toEqual({ delegate: true, version: '0.3.0', root });
  });

  it('runs locally when versions match, outside a workspace and for local commands', () => {
    const root = workspaceAt('0.2.0');
    expect(decideLaunch(['status'], root, {}, '0.2.0')).toEqual({ delegate: false });
    expect(decideLaunch(['status'], tmpdir(), {}, '0.2.0')).toEqual({ delegate: false });
    expect(decideLaunch(['update'], workspaceAt('0.3.0'), {}, '0.2.0')).toEqual({ delegate: false });
    expect(decideLaunch(['status'], workspaceAt('0.3.0'), { COLLETFRAME_NO_DELEGATE: '1' }, '0.2.0')).toEqual({ delegate: false });
  });

  it('warns instead of delegating in dev mode', () => {
    const decision = decideLaunch(['status'], workspaceAt('0.3.0'), { COLLETFRAME_DEV: '1' }, '0.2.0');
    expect(decision).toMatchObject({ delegate: false, warning: expect.stringContaining('pinned 0.3.0') });
  });
});

describe('main', () => {
  it('prints its version for the command and the usual flags', async () => {
    const t = io(tmpdir());
    for (const argv of [['version'], ['--version'], ['-v']]) {
      expect(await main(argv, t.io)).toBe(0);
      expect(t.out.pop()).toBe(selfVersion());
    }
    expect(await main(['--version', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toEqual({ version: selfVersion() });
    expect(t.err).toEqual([]);
  });

  it('reports errors as JSON for agents', async () => {
    const t = io(tmpdir());
    expect(await main(['status', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.join('\n'))).toMatchObject({ error: { code: 'CF_NOT_WORKSPACE', hint: expect.any(String) } });
  });

  it('initializes a workspace and reports a healthy doctor', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ agents: ['claude-code'], written: expect.arrayContaining(['CLAUDE.md', '.claude/skills/colletframe/SKILL.md', '.claude/skills/colletframe-onboarding/SKILL.md']) });
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ ok: true });
  });

  it('installs the feature workflow by default and changes workflows with the workflow command', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ workflows: ['feature'], written: expect.arrayContaining(['.colletframe/workflows/feature.json']) });
    expect(await main(['workflow', 'list', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ installed: ['feature'], available: [
        { name: 'feature', package: '@colletframe/workflow-feature', installed: true },
        { name: 'reverse', package: '@colletframe/workflow-reverse', installed: false },
      ],
    });
    expect(await main(['workflow', 'add', 'bugfix', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_UNKNOWN_WORKFLOW' } });
    expect(await main(['workflow', 'remove', 'feature', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ workflows: [], deleted: expect.arrayContaining(['.colletframe/workflows/feature.json']) });
    expect(await main(['workflow', 'add', 'feature', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ workflows: ['feature'], written: expect.arrayContaining(['.colletframe/workflows/feature.json']) });
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
  });

  it('installs the reverse workflow with the feature workflow it builds on', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--workflow', 'reverse', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({
      workflows: ['reverse'],
      written: expect.arrayContaining([
        '.colletframe/workflows/feature.json',
        '.colletframe/workflows/reverse.json',
        '.claude/skills/colletframe-reverse/SKILL.md',
        '.claude/skills/colletframe-gap-analysis/SKILL.md',
        '.claude/skills/colletframe-reverse-guide/SKILL.md',
        '.claude/skills/colletframe-plan/SKILL.md',
      ]),
    });
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    t.out.pop();
    expect(await main(['workflow', 'remove', 'reverse', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ deleted: expect.arrayContaining(['.claude/skills/colletframe-reverse/SKILL.md']) });
    expect(await main(['workflow', 'add', 'reverse', '--json'], t.io)).toBe(0);
  });

  it('initializes with the workflows it is given', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--workflow', 'nope', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_UNKNOWN_WORKFLOW' } });
    expect(existsSync(join(dir, 'colletframe.json'))).toBe(false);
  });

  it('plans an update without applying it until approved', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    await main(['init'], t.io);
    // Targets are relative to the CLI's own version, so the test survives releases.
    const v = parseVersion(selfVersion())!;
    const patch = `${v.major}.${v.minor}.${v.patch + 1}`;
    const major = v.major === 0 ? `0.${v.minor + 1}.0` : `${v.major + 1}.0.0`;
    expect(await main(['update', '--to', patch, '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ applied: false, approvalRequired: true, plan: { target: patch } });
    expect(await main(['update', '--to', major, '--yes', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_MAJOR_UPDATE' } });
  });
});
