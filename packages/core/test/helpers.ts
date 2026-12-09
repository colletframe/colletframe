import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stringifyFrontmatter } from '../src/frontmatter.js';
import type { AgentDriver, Migration, Release, Skill } from '../src/model.js';

export function tempDir(prefix = 'colletframe-'): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

export function skill(id: string, body: string): Skill {
  return { id, title: id, description: `Use for ${id}`, tier: 'fast', body, files: [], source: 'framework' };
}

/** A tiny driver that writes one file per skill, enough to test ownership rules. */
export const testDriver: AgentDriver = {
  id: 'test-agent',
  title: 'Test agent',
  render: (skills) =>
    skills.map((s) => ({ path: `.agent/${s.id}.md`, content: stringifyFrontmatter({ name: s.id }, `${s.body}\n`) })),
};

export function release(version: string, skills: Skill[], migrations: Migration[] = []): Release {
  return { version, skills, workflows: [], migrations, drivers: [testDriver] };
}

export function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

export function gitInit(cwd: string): void {
  git(cwd, 'init', '-q', '-b', 'main');
  git(cwd, 'config', 'user.email', 'test@example.com');
  git(cwd, 'config', 'user.name', 'Test');
  git(cwd, 'config', 'core.autocrlf', 'false');
}

export function commitAll(cwd: string, message: string): void {
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-q', '-m', message);
}

export const read = (path: string) => readFileSync(path, 'utf8');
export const write = (path: string, text: string) => writeFileSync(path, text);
