#!/usr/bin/env node
// Moves a task folder between tasks/active/ and tasks/archive/ of a ColletFrame workspace.
// Shipped with the task.done and task.reopen skills. Needs only Node.js.
//
//   node move-task.mjs done <task-id>     tasks/active/<id>  -> tasks/archive/<id>
//   node move-task.mjs reopen <task-id>   tasks/archive/<id> -> tasks/active/<id>
//
// Run it from anywhere inside the workspace. The folder is moved whole; when git tracks
// any file in it, `git mv` is used so history follows the files. Nothing inside is changed.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const DIRECTIONS = {
  done: { from: 'tasks/active', to: 'tasks/archive' },
  reopen: { from: 'tasks/archive', to: 'tasks/active' },
};

function fail(message) {
  process.stderr.write(`error: ${message}\n`);
  process.exit(1);
}

function findWorkspaceRoot(start) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, 'colletframe.json')) || existsSync(join(dir, 'colletframe.lock.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

function git(root, args) {
  return spawnSync('git', args, { cwd: root, encoding: 'utf8' });
}

const [direction, id] = process.argv.slice(2);
const move = DIRECTIONS[direction];
if (!move || !id) fail('usage: node move-task.mjs done|reopen <task-id>');
if (id.includes('/') || id.includes('\\') || id === '.' || id === '..') fail(`"${id}" is not a task id`);

const root = findWorkspaceRoot(process.cwd());
if (!root) fail('not inside a ColletFrame workspace (no colletframe.json found)');

const from = `${move.from}/${id}`;
const to = `${move.to}/${id}`;
const source = join(root, from);
const target = join(root, to);
if (!existsSync(source) || !statSync(source).isDirectory()) fail(`${from}/ does not exist`);
if (existsSync(target)) fail(`${to}/ already exists; nothing was moved`);
mkdirSync(join(root, move.to), { recursive: true });

const tracked = git(root, ['ls-files', '--', from]);
const useGit = tracked.status === 0 && tracked.stdout.trim() !== '';
if (useGit) {
  const result = git(root, ['mv', '--', from, to]);
  if (result.status !== 0) fail(`git mv failed: ${result.stderr.trim()}`);
} else {
  renameSync(source, target);
}
process.stdout.write(`moved ${from}/ to ${to}/${useGit ? ' with git mv' : ''}\n`);
