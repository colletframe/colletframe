import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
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

  it('works in a folder without git, and the same after git init', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-nogit-'));
    const inside = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: dir, encoding: 'utf8' });
    expect(inside.status).not.toBe(0);
    const t = io(dir);
    expect(await main(['init', '--json'], t.io)).toBe(0);
    t.out.pop();
    expect(existsSync(join(dir, '.git'))).toBe(false);
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    const report = JSON.parse(t.out.pop()!);
    expect(report.ok).toBe(true);
    expect(JSON.stringify(report.problems)).not.toMatch(/\bgit repository\b|not a git/i);
    expect(readFileSync(join(dir, 'CLAUDE.md'), 'utf8')).toContain('A workspace may have no git.');

    expect(spawnSync('git', ['init', '-q'], { cwd: dir }).status).toBe(0);
    expect(await main(['sync', '--json'], t.io)).toBe(0);
    t.out.pop();
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ ok: true });
  });

  it('offers to commit only in a workspace that has git', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-nogit-'));
    const t = io(dir);
    expect(await main(['init'], t.io)).toBe(0);
    expect(t.out.join('\n')).not.toMatch(/commit/i);
    expect(await main(['workflow', 'add', 'video'], t.io)).toBe(0);
    expect(t.out.join('\n')).not.toMatch(/commit/i);
    expect(spawnSync('git', ['init', '-q'], { cwd: dir }).status).toBe(0);
    expect(await main(['workflow', 'remove', 'video'], t.io)).toBe(0);
    expect(t.out.at(-1)).toMatch(/Commit the change on a branch and open a pull request.$/);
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
        { name: 'video', package: '@colletframe/workflow-video', installed: false },
        { name: 'voice', package: '@colletframe/workflow-video', installed: false, partOf: 'video' },
      ],
    });
    expect(await main(['workflow', 'add', 'voice', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_UNKNOWN_WORKFLOW', message: expect.stringContaining('comes with "video"') } });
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

  it('sets a workspace up for Cursor with --agent cursor', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--agent', 'cursor', '--json'], t.io)).toBe(0);
    const report = JSON.parse(t.out.pop()!);
    expect(report).toMatchObject({
      agents: ['cursor'],
      written: expect.arrayContaining(['.cursor/rules/colletframe.mdc', '.cursor/skills/colletframe-onboarding/SKILL.md', '.cursor/skills/colletframe-docs/scripts/build-docs.mjs']),
    });
    expect(report.written.some((p: string) => p === 'CLAUDE.md' || p.startsWith('.claude/'))).toBe(false);
    expect(readFileSync(join(dir, '.gitignore'), 'utf8')).toContain('.cursor/agents/colletframe-*.md');
    expect(readFileSync(join(dir, '.gitattributes'), 'utf8')).toContain('.cursor/skills/colletframe*/** text eol=lf');
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
  });

  it('sets a workspace up for GitHub Copilot with --agent copilot, touching only its own files in .github', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    mkdirSync(join(dir, '.github/workflows'), { recursive: true });
    writeFileSync(join(dir, '.github/workflows/ci.yml'), 'name: CI\n');
    const t = io(dir);
    expect(await main(['init', '--agent', 'copilot', '--json'], t.io)).toBe(0);
    const report = JSON.parse(t.out.pop()!);
    expect(report).toMatchObject({
      agents: ['copilot'],
      written: expect.arrayContaining(['.github/copilot-instructions.md', '.github/skills/colletframe-onboarding/SKILL.md', '.github/skills/colletframe-docs/scripts/build-docs.mjs']),
    });
    for (const path of report.written as string[]) {
      if (path.startsWith('.github/')) expect(path === '.github/copilot-instructions.md' || path.startsWith('.github/skills/colletframe'), path).toBe(true);
      expect(path === 'CLAUDE.md' || path.startsWith('.claude/') || path.startsWith('.cursor/'), path).toBe(false);
    }
    expect(readFileSync(join(dir, '.github/copilot-instructions.md'), 'utf8')).toContain('run `colletframe-onboarding`');
    expect(readFileSync(join(dir, '.gitignore'), 'utf8')).toContain('.github/agents/colletframe-*.agent.md');
    expect(readFileSync(join(dir, '.gitattributes'), 'utf8')).toContain('.github/skills/colletframe*/** text eol=lf');
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    t.out.pop();

    expect(await main(['agent', 'set', 'claude-code', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ from: ['copilot'], to: 'claude-code', deleted: expect.arrayContaining(['.github/copilot-instructions.md']) });
    expect(existsSync(join(dir, '.github/skills/colletframe-onboarding/SKILL.md'))).toBe(false);
    expect(readFileSync(join(dir, '.github/workflows/ci.yml'), 'utf8')).toBe('name: CI\n');
    expect(await main(['agent', 'set', 'copilot', '--json'], t.io)).toBe(0);
    expect(existsSync(join(dir, '.github/copilot-instructions.md'))).toBe(true);
    expect(readFileSync(join(dir, '.github/workflows/ci.yml'), 'utf8')).toBe('name: CI\n');
  });

  it('refuses two agents in one workspace', async () => {
    for (const argv of [['init', '--agent', 'claude-code', '--agent', 'cursor', '--json'], ['init', '--agent', 'claude-code,cursor', '--json']]) {
      const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
      const t = io(dir);
      expect(await main(argv, t.io)).toBe(1);
      expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_ONE_AGENT' } });
      expect(existsSync(join(dir, 'colletframe.json'))).toBe(false);
    }
  });

  it('switches the agent with agent set, changing nothing else', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--json'], t.io)).toBe(0);
    mkdirSync(join(dir, 'overrides/skills/task.new'), { recursive: true });
    writeFileSync(join(dir, 'overrides/skills/task.new/SKILL.md'), '# My task.new\n');
    writeFileSync(join(dir, 'collet.kb/rules/process/keep.md'), 'a rule\n');
    mkdirSync(join(dir, 'tasks/active/T-1'), { recursive: true });
    writeFileSync(join(dir, 'tasks/active/T-1/manifest.json'), '{}\n');

    expect(await main(['agent', 'set', 'cursor', '--json'], t.io)).toBe(0);
    const report = JSON.parse(t.out.pop()!);
    expect(report).toMatchObject({ from: ['claude-code'], to: 'cursor', deleted: expect.arrayContaining(['CLAUDE.md', '.claude/skills/colletframe/SKILL.md']) });
    expect(existsSync(join(dir, 'CLAUDE.md'))).toBe(false);
    expect(readFileSync(join(dir, '.cursor/skills/colletframe-task-new/SKILL.md'), 'utf8')).toContain('# My task.new');
    expect(readFileSync(join(dir, 'overrides/skills/task.new/SKILL.md'), 'utf8')).toBe('# My task.new\n');
    expect(readFileSync(join(dir, 'collet.kb/rules/process/keep.md'), 'utf8')).toBe('a rule\n');
    expect(readFileSync(join(dir, 'tasks/active/T-1/manifest.json'), 'utf8')).toBe('{}\n');
    expect(JSON.parse(readFileSync(join(dir, 'colletframe.json'), 'utf8')).agents).toEqual(['cursor']);

    expect(await main(['agent', '--json'], t.io)).toBe(0);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ agents: ['cursor'] });
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
    expect(await main(['agent', 'set', 'windsurf', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!)).toMatchObject({ error: { code: 'CF_UNKNOWN_AGENT' } });
  });

  it('doctor reports a workspace with more than one agent', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-main-'));
    const t = io(dir);
    expect(await main(['init', '--json'], t.io)).toBe(0);
    const config = JSON.parse(readFileSync(join(dir, 'colletframe.json'), 'utf8'));
    writeFileSync(join(dir, 'colletframe.json'), JSON.stringify({ ...config, agents: ['claude-code', 'cursor'] }));
    expect(await main(['doctor', '--json'], t.io)).toBe(1);
    expect(JSON.parse(t.out.pop()!).problems).toContainEqual(expect.objectContaining({ code: 'CF_ONE_AGENT', severity: 'error' }));
    expect(await main(['agent', 'set', 'claude-code', '--json'], t.io)).toBe(0);
    t.out.pop();
    expect(await main(['doctor', '--json'], t.io)).toBe(0);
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
