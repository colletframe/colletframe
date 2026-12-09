import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadSkills, skillsDir } from '../src/index.js';

const script = join(skillsDir, 'task.done', 'scripts', 'move-task.mjs');

function workspace(): string {
  const root = mkdtempSync(join(tmpdir(), 'colletframe-move-'));
  writeFileSync(join(root, 'colletframe.json'), '{}\n');
  return root;
}

function put(root: string, path: string, content = 'x\n'): void {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), content);
}

function run(cwd: string, ...args: string[]) {
  return spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
}

function git(root: string, ...args: string[]) {
  return spawnSync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=t', '-c', 'core.autocrlf=false', ...args], { cwd: root, encoding: 'utf8' });
}

describe('task.done and task.reopen', () => {
  it('ship the same move script', () => {
    const skills = loadSkills();
    const files = ['task.done', 'task.reopen'].map((id) => skills.find((s) => s.id === id)!.files);
    for (const list of files) expect(list.map((f) => f.path)).toEqual(['scripts/move-task.mjs']);
    expect(files[0]![0]!.content).toBe(files[1]![0]!.content);
  });

  it('moves an untracked folder whole and changes nothing inside', () => {
    const root = workspace();
    put(root, 'tasks/active/t1/manifest.json', '{"id":"t1"}\n');
    put(root, 'tasks/active/t1/requirements/source.md');
    const result = run(join(root, 'tasks'), 'done', 't1');
    expect(result.status).toBe(0);
    expect(existsSync(join(root, 'tasks/active/t1'))).toBe(false);
    expect(readFileSync(join(root, 'tasks/archive/t1/manifest.json'), 'utf8')).toBe('{"id":"t1"}\n');
    expect(existsSync(join(root, 'tasks/archive/t1/requirements/source.md'))).toBe(true);
  });

  it('uses git mv for a tracked folder and keeps untracked files with it', () => {
    const root = workspace();
    git(root, 'init', '-q');
    put(root, 'tasks/archive/t2/manifest.json');
    git(root, 'add', 'tasks');
    git(root, 'commit', '-qm', 'task');
    put(root, 'tasks/archive/t2/notes.md');
    const result = run(root, 'reopen', 't2');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('with git mv');
    expect(git(root, 'status', '--porcelain').stdout).toContain('R  tasks/archive/t2/manifest.json -> tasks/active/t2/manifest.json');
    expect(existsSync(join(root, 'tasks/active/t2/notes.md'))).toBe(true);
  });

  it('refuses to overwrite and reports a missing task', () => {
    const root = workspace();
    put(root, 'tasks/active/t3/a.md');
    put(root, 'tasks/archive/t3/b.md');
    const exists = run(root, 'done', 't3');
    expect(exists.status).toBe(1);
    expect(exists.stderr).toContain('already exists');
    expect(existsSync(join(root, 'tasks/active/t3/a.md'))).toBe(true);
    expect(run(root, 'done', 'nope').stderr).toContain('does not exist');
    expect(run(root, 'archive', 't3').status).toBe(1);
  });
});
