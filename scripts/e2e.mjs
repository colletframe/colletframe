#!/usr/bin/env node
/**
 * Acceptance scenario for delivery: release 0.1.0 → install → release 0.2.0 with a changed
 * and a new skill → update → hand edit detected → roll back with git revert.
 *
 * Both "releases" are built from this checkout into .e2e/releases/<version>/node_modules,
 * the layout the launcher reads through COLLETFRAME_RELEASES_DIR. Real processes, real git.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = join(repo, '.e2e');
const releases = join(work, 'releases');
const workspace = join(work, 'workspace');
const PACKAGES = ['core', 'skills', 'driver-claude-code', 'driver-cursor', 'driver-copilot', 'workflow-feature', 'workflow-reverse', 'workflow-video', 'cli'];

const env = {
  ...process.env,
  COLLETFRAME_RELEASES_DIR: releases,
  COLLETFRAME_NO_UPDATE_CHECK: '1',
  COLLETFRAME_NO_DELEGATE: '',
  COLLETFRAME_DEV: '',
};

let step = 0;
function check(title, condition, details) {
  step++;
  if (!condition) {
    console.error(`✗ ${step}. ${title}`);
    if (details !== undefined) console.error(typeof details === 'string' ? details : JSON.stringify(details, null, 2));
    process.exit(1);
  }
  console.log(`✓ ${step}. ${title}`);
}

function makeRelease(version, customize) {
  const root = join(releases, version, 'node_modules', '@colletframe');
  for (const name of PACKAGES) {
    const from = join(repo, 'packages', name);
    const to = join(root, name);
    mkdirSync(to, { recursive: true });
    cpSync(join(from, 'dist'), join(to, 'dist'), { recursive: true });
    if (existsSync(join(from, 'skills'))) cpSync(join(from, 'skills'), join(to, 'skills'), { recursive: true });
    if (existsSync(join(from, 'brand'))) cpSync(join(from, 'brand'), join(to, 'brand'), { recursive: true });
    if (existsSync(join(from, 'vendor'))) cpSync(join(from, 'vendor'), join(to, 'vendor'), { recursive: true });
    if (existsSync(join(from, 'voice'))) cpSync(join(from, 'voice'), join(to, 'voice'), { recursive: true });
    if (existsSync(join(from, 'workflow.json'))) cpSync(join(from, 'workflow.json'), join(to, 'workflow.json'));
    const pkg = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8'));
    pkg.version = version;
    for (const dep of Object.keys(pkg.dependencies ?? {})) if (dep.startsWith('@colletframe/')) pkg.dependencies[dep] = version;
    writeFileSync(join(to, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
  }
  customize?.(root);
}

function cli(version, args, options = {}) {
  const bin = join(releases, version, 'node_modules', '@colletframe', 'cli', 'dist', 'bin.js');
  const result = spawnSync(process.execPath, [bin, ...args], { cwd: options.cwd ?? workspace, env, encoding: 'utf8' });
  let json;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    json = undefined;
  }
  return { code: result.status, stdout: result.stdout, stderr: result.stderr, json };
}

function git(...args) {
  return execFileSync('git', args, { cwd: workspace, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

const read = (path) => readFileSync(join(workspace, path), 'utf8');
const lockVersion = () => JSON.parse(read('colletframe.lock.json')).colletframe;
const SKILL = '.claude/skills/colletframe/SKILL.md';
const NEW_SKILL = '.claude/skills/colletframe-e2e-check/SKILL.md';

console.log('Building packages…');
execFileSync(process.execPath, [join(repo, 'node_modules', 'typescript', 'bin', 'tsc'), '-b', 'packages/cli'], { cwd: repo, stdio: 'inherit' });
rmSync(work, { recursive: true, force: true });

makeRelease('0.1.0');
makeRelease('0.2.0', (root) => {
  const skills = join(root, 'skills', 'skills');
  const skill = join(skills, 'colletframe', 'SKILL.md');
  writeFileSync(skill, `${readFileSync(skill, 'utf8').trimEnd()}\n\nRelease marker: 0.2.0.\n`);
  mkdirSync(join(skills, 'e2e-check'), { recursive: true });
  writeFileSync(
    join(skills, 'e2e-check', 'SKILL.md'),
    '---\nid: e2e-check\ntitle: E2E check\ndescription: A skill that only exists in release 0.2.0 of the acceptance test.\ntier: fast\n---\n\n# E2E check\n',
  );
});

mkdirSync(workspace, { recursive: true });
git('init', '-q', '-b', 'main');
git('config', 'user.email', 'e2e@colletframe.invalid');
git('config', 'user.name', 'ColletFrame E2E');

let r = cli('0.1.0', ['init', '--channel', 'beta', '--json']);
check('init with 0.1.0 creates a workspace', r.code === 0 && lockVersion() === '0.1.0' && existsSync(join(workspace, SKILL)), r);
git('add', '-A');
git('commit', '-q', '-m', 'Install ColletFrame 0.1.0');

r = cli('0.2.0', ['status', '--json']);
check('a newer CLI runs the pinned 0.1.0 (launcher)', r.code === 0 && r.json?.running === '0.1.0' && r.json?.pinned === '0.1.0', r);

r = cli('0.1.0', ['update', '--to', '0.2.0', '--json']);
check('update without approval only prints the plan', r.code === 0 && r.json?.approvalRequired === true && lockVersion() === '0.1.0', r);

r = cli('0.1.0', ['update', '--to', '0.2.0', '--yes', '--json']);
check('a 0.x minor update needs --allow-major', r.code === 1 && r.json?.error?.code === 'CF_MAJOR_UPDATE' && lockVersion() === '0.1.0', r);

r = cli('0.1.0', ['update', '--to', '0.2.0', '--yes', '--allow-major', '--json']);
check(
  'approved update pins 0.2.0 and 0.2.0 regenerates the files',
  r.code === 0 && r.json?.applied === true && lockVersion() === '0.2.0' && read(SKILL).includes('Release marker: 0.2.0.') && existsSync(join(workspace, NEW_SKILL)),
  r,
);
git('add', '-A');
git('commit', '-q', '-m', 'Update ColletFrame to 0.2.0');

r = cli('0.1.0', ['doctor', '--json']);
check('an older CLI runs the pinned 0.2.0 and the workspace is healthy', r.code === 0 && r.json?.ok === true && r.json?.status?.running === '0.2.0', r);

writeFileSync(join(workspace, SKILL), `${read(SKILL)}\nlocal hack\n`);
r = cli('0.2.0', ['doctor', '--json']);
check('a hand edit of a generated file is reported', r.code === 1 && r.json?.problems?.some((p) => p.code === 'CF_FILE_MODIFIED'), r);
r = cli('0.2.0', ['sync', '--json']);
check('sync refuses to overwrite the hand edit', r.code === 1 && r.json?.error?.code === 'CF_CONFLICT', r);
git('checkout', '--', SKILL);

git('revert', '--no-edit', 'HEAD');
r = cli('0.2.0', ['doctor', '--json']);
check(
  'git revert rolls back to 0.1.0 and the workspace is healthy',
  r.code === 0 && r.json?.ok === true && r.json?.status?.running === '0.1.0' && lockVersion() === '0.1.0' && !existsSync(join(workspace, NEW_SKILL)),
  r,
);

console.log(`\nAcceptance scenario passed (${step} checks).`);
