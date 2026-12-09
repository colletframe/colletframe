import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, writeConfig } from '../src/config.js';
import { writeText as write } from '../src/fs-utils.js';
import { migrations } from '../src/migrations/index.js';
import type { Workflow } from '../src/model.js';
import { checkWorkflow, installedSkills, resolveWorkflows, workflowFiles } from '../src/workflows.js';
import { initWorkspace, syncWorkspace } from '../src/workspace.js';
import { read, release, skill, tempDir } from './helpers.js';

const feature: Workflow = {
  name: 'feature',
  package: '@colletframe/workflow-feature',
  stages: [
    { skill: 'task.new', done: 'requirements exist' },
    { skill: 'plan', done: 'plan exists' },
    { skill: 'task.done', done: 'archived' },
  ],
  skills: [skill('plan', 'Plan it.')],
  vendor: [{ path: 'lib.min.js', content: 'lib();' }],
};
const migration: Workflow = {
  name: 'migration',
  package: '@colletframe/workflow-migration',
  extends: 'feature',
  stages: [
    { skill: 'task.new', done: 'requirements exist' },
    { skill: 'reverse', done: 'reversed' },
    { skill: 'plan', done: 'plan exists' },
    { skill: 'task.done', done: 'archived' },
  ],
  skills: [skill('reverse', 'Reverse it.')],
};
const v1 = { ...release('0.1.0', [skill('task.new', 'New.'), skill('task.done', 'Done.')]), workflows: [feature, migration] };

describe('workflow packages', () => {
  it('install the base skills plus the chosen workflows and what they build on', () => {
    expect(resolveWorkflows(v1, ['migration']).map((w) => w.name)).toEqual(['feature', 'migration']);
    expect(resolveWorkflows(v1, ['feature', 'migration']).map((w) => w.name)).toEqual(['feature', 'migration']);
    const config = { configVersion: 1, agents: ['test-agent'], workflows: ['migration'], channel: 'beta' as const, updates: { check: false } };
    expect(installedSkills(v1, config).map((s) => s.id)).toEqual(['task.new', 'task.done', 'plan', 'reverse']);
    expect(installedSkills(v1, { ...config, workflows: [] }).map((s) => s.id)).toEqual(['task.new', 'task.done']);
    expect(workflowFiles(v1, config).map((f) => f.path)).toEqual(['.colletframe/workflows/feature.json', '.colletframe/workflows/migration.json', '.colletframe/vendor/lib.min.js']);
    expect(JSON.parse(workflowFiles(v1, config)[1]!.content)).toMatchObject({ workflow: 'migration', extends: 'feature', stages: migration.stages });
  });

  it('refuse an unknown workflow and a workflow that builds on itself', () => {
    expect(() => resolveWorkflows(v1, ['bugfix'])).toThrow(/Unknown workflow "bugfix"/);
    const loop = { ...v1, workflows: [{ ...feature, extends: 'feature' }] };
    expect(() => resolveWorkflows(loop, ['feature'])).toThrow(/builds on itself/);
  });

  it('check that every stage has a shipped skill', () => {
    expect(checkWorkflow(v1, feature)).toEqual([]);
    expect(checkWorkflow(v1, migration)).toEqual([]);
    const broken = { ...feature, stages: [...feature.stages, { skill: 'docs', done: '' }] };
    expect(checkWorkflow({ ...v1, workflows: [broken] }, broken)).toEqual([
      'workflow "feature": stage skill "docs" is not shipped',
      'workflow "feature": stage "docs" does not say when it is done',
    ]);
  });

  it('are recorded at init, synced and removed with their files', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta', workflows: ['feature'] });
    expect(readConfig(root).workflows).toEqual(['feature']);
    expect(existsSync(join(root, '.agent/plan.md'))).toBe(true);
    expect(JSON.parse(read(join(root, '.colletframe/workflows/feature.json'))).stages).toHaveLength(3);
    expect(read(join(root, '.colletframe/vendor/lib.min.js'))).toBe('lib();');

    writeConfig(root, { ...readConfig(root), workflows: [] });
    const report = syncWorkspace(root, v1);
    expect(report.deleted).toEqual(['.agent/plan.md', '.colletframe/vendor/lib.min.js', '.colletframe/workflows/feature.json']);
    expect(() => initWorkspace(tempDir(), v1, { agents: ['test-agent'], channel: 'beta', workflows: ['nope'] })).toThrow(/Unknown workflow/);
  });
});

describe('migration 0006-workflows-in-config', () => {
  const up = migrations.find((m) => m.id === '0006-workflows-in-config')!.up;

  it('installs the feature workflow in workspaces made before workflow packages', () => {
    const root = tempDir();
    write(join(root, 'colletframe.json'), JSON.stringify({ configVersion: 1, agents: ['claude-code'], channel: 'beta', updates: { check: true } }));
    const log: string[] = [];
    up({ root, log: (m) => log.push(m) });
    expect(read(join(root, 'colletframe.json'))).toBe(
      '{\n  "configVersion": 1,\n  "agents": [\n    "claude-code"\n  ],\n  "workflows": [\n    "feature"\n  ],\n  "channel": "beta",\n  "updates": {\n    "check": true\n  }\n}\n',
    );
    expect(log).toHaveLength(1);
  });

  it('keeps a choice already made', () => {
    const root = tempDir();
    write(join(root, 'colletframe.json'), JSON.stringify({ configVersion: 1, agents: [], workflows: [], channel: 'beta', updates: { check: true } }));
    const log: string[] = [];
    up({ root, log: (m) => log.push(m) });
    expect(JSON.parse(read(join(root, 'colletframe.json'))).workflows).toEqual([]);
    expect(log).toEqual([]);
  });
});
