import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ColletError } from '../src/errors.js';
import { readLock } from '../src/lock.js';
import type { Migration } from '../src/model.js';
import { doctorWorkspace, initWorkspace, inspectWorkspace, syncWorkspace } from '../src/workspace.js';
import { commitAll, git, gitInit, read, release, skill, tempDir, write } from './helpers.js';

const v1 = release('0.1.0', [skill('hello', 'Say hello.'), skill('legacy', 'Old skill.')]);

describe('workspace lifecycle', () => {
  it('init creates project folders, config, lock and driver files', () => {
    const root = tempDir();
    const report = initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    expect(report.written).toEqual(['.agent/hello.md', '.agent/legacy.md']);
    for (const dir of ['conventions', 'collet.kb/rules/process', 'collet.kb/rules/application', 'collet.kb/knowledge', 'tasks/active', 'tasks/archive', 'overrides']) {
      expect(existsSync(join(root, dir, '.gitkeep'))).toBe(true);
    }
    expect(read(join(root, '.gitignore'))).toContain('colletframe.targets.json\ncolletframe.git.json\n');
    expect(readLock(root).colletframe).toBe('0.1.0');
    expect(doctorWorkspace(root, v1)).toMatchObject({ ok: true, problems: [{ code: 'CF_NOT_ONBOARDED', severity: 'warning' }] });
  });

  it('refuses to init twice and rejects unknown agents', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    expect(() => initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' })).toThrow(ColletError);
    expect(() => initWorkspace(tempDir(), v1, { agents: ['nope'], channel: 'beta' })).toThrowError(/Unknown agent/);
  });

  it('detects hand edits and never overwrites them silently', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    write(join(root, '.agent/hello.md'), 'my local change');

    expect(inspectWorkspace(root, v1).files).toContainEqual({ path: '.agent/hello.md', state: 'modified' });
    const doctor = doctorWorkspace(root, v1);
    expect(doctor.ok).toBe(false);
    expect(doctor.problems[0]).toMatchObject({ code: 'CF_FILE_MODIFIED' });

    expect(() => syncWorkspace(root, v1)).toThrowError(expect.objectContaining({ code: 'CF_CONFLICT' }));
    expect(read(join(root, '.agent/hello.md'))).toBe('my local change');

    syncWorkspace(root, v1, { force: true });
    expect(read(join(root, '.agent/hello.md'))).toContain('Say hello.');
  });

  it('ignores CRLF line endings introduced by git on checkout', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    const path = join(root, '.agent/hello.md');
    write(path, read(path).replace(/\n/g, '\r\n'));
    expect(doctorWorkspace(root, v1).ok).toBe(true);
  });

  it('uses project overrides instead of shipped skills', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    mkdirSync(join(root, 'overrides/skills/hello'), { recursive: true });
    writeFileSync(join(root, 'overrides/skills/hello/SKILL.md'), '---\ntier: deep\n---\n\nSay hello like a pirate.\n');
    expect(inspectWorkspace(root, v1).files).toContainEqual({ path: '.agent/hello.md', state: 'outdated' });
    syncWorkspace(root, v1);
    expect(read(join(root, '.agent/hello.md'))).toContain('pirate');
    expect(doctorWorkspace(root, v1).ok).toBe(true);
  });

  it('flags files the release wants when the path is already taken', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    const v2 = release('0.2.0', [...v1.skills, skill('extra', 'New.')]);
    write(join(root, '.agent/extra.md'), 'someone else wrote this');
    expect(() => syncWorkspace(root, v2)).toThrowError(expect.objectContaining({ code: 'CF_CONFLICT' }));
  });
});

describe('update and rollback', () => {
  it('updates to a new release with a migration and rolls back with git revert', () => {
    const root = tempDir();
    gitInit(root);
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    write(join(root, 'collet.kb/knowledge/product.json'), '{"name":"billing"}\n');
    commitAll(root, 'install colletframe 0.1.0');

    const renameKnowledge: Migration = {
      id: '0002-knowledge-title',
      description: 'Rename "name" to "title" in collet.kb/knowledge/product.json',
      up({ root: dir }) {
        const path = join(dir, 'collet.kb/knowledge/product.json');
        const data = JSON.parse(read(path)) as Record<string, unknown>;
        write(path, `${JSON.stringify({ title: data.name })}\n`);
      },
    };
    const v2 = release('0.2.0', [skill('hello', 'Say hello, politely.'), skill('fresh', 'A new skill.')], [renameKnowledge]);

    const report = syncWorkspace(root, v2);
    expect(report.migrationsApplied).toEqual(['0002-knowledge-title']);
    expect(report.written.sort()).toEqual(['.agent/fresh.md', '.agent/hello.md']);
    expect(report.deleted).toEqual(['.agent/legacy.md']);
    expect(readLock(root)).toMatchObject({ colletframe: '0.2.0', migrations: ['0002-knowledge-title'] });
    expect(JSON.parse(read(join(root, 'collet.kb/knowledge/product.json')))).toEqual({ title: 'billing' });
    expect(doctorWorkspace(root, v2).ok).toBe(true);
    commitAll(root, 'update colletframe to 0.2.0');

    // Project data is never touched by an update apart from migrations.
    expect(existsSync(join(root, 'tasks/active/.gitkeep'))).toBe(true);

    git(root, 'revert', '--no-edit', 'HEAD');
    expect(readLock(root).colletframe).toBe('0.1.0');
    expect(JSON.parse(read(join(root, 'collet.kb/knowledge/product.json')))).toEqual({ name: 'billing' });
    expect(read(join(root, '.agent/legacy.md'))).toContain('Old skill.');
    expect(doctorWorkspace(root, v1).ok).toBe(true);
  });

  it('reports a version mismatch when another version runs', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    const v2 = release('0.2.0', v1.skills);
    const doctor = doctorWorkspace(root, v2);
    expect(doctor.ok).toBe(false);
    expect(doctor.problems.map((p) => p.code)).toContain('CF_VERSION_MISMATCH');
  });
});
