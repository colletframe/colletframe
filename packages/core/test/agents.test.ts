import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DELEGATED_AGENTS, delegationText, expandAgents } from '../src/agents.js';
import { writeText as write } from '../src/fs-utils.js';
import { migrations } from '../src/migrations/index.js';
import { checkModels } from '../src/project-files.js';
import { initWorkspace } from '../src/workspace.js';
import { read, release, skill, tempDir } from './helpers.js';

const codes = (problems: { code: string }[]) => problems.map((p) => p.code);
const models = (root: string, value: unknown) => write(join(root, 'colletframe.models.json'), JSON.stringify(value));

describe('delegated agents', () => {
  it('have unique ids and a default tier', () => {
    const ids = DELEGATED_AGENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('task-new.source-check');
  });

  it('expand {{agent <id>}} into the same instruction everywhere', () => {
    const body = expandAgents('Check it. {{agent update-kb.classify}} Then go on.', 'test');
    const text = delegationText(DELEGATED_AGENTS.find((a) => a.id === 'update-kb.classify')!);
    expect(body).toBe(`Check it. ${text} Then go on.`);
    for (const part of ['colletframe.models.json', 'agents["update-kb.classify"]', '`fast`', 'tiers.<tier>', 'models.setup', 'do this work yourself']) {
      expect(text).toContain(part);
    }
  });

  it('refuses an unknown agent', () => {
    expect(() => expandAgents('{{agent plan.dream}}', 'skill x')).toThrow(/unknown delegated agent "plan.dream"/);
  });

  it('are expanded in the files a driver writes, also in overrides', () => {
    const root = tempDir();
    write(join(root, 'overrides/skills/hello/SKILL.md'), '---\nid: hello\n---\n# Hello\n\n{{agent plan.explore}}\n');
    initWorkspace(root, release('0.1.0', [skill('hello', 'Say hello.')]), { agents: ['test-agent'], channel: 'beta' });
    const written = read(join(root, '.agent/hello.md'));
    expect(written).not.toContain('{{agent');
    expect(written).toContain('Hand this to the agent `plan.explore` (default tier `fast`)');
  });
});

describe('models file', () => {
  const ok = {
    modelsVersion: 1,
    tiers: { fast: { 'claude-code': 'haiku' }, balanced: { 'claude-code': 'sonnet' }, deep: { 'claude-code': 'claude-opus-5-5' } },
    agents: { 'plan.explore': 'fast', 'some-package.agent': 'deep' },
  };

  it('is reported when missing after onboarding, with the skill that writes it', () => {
    const root = tempDir();
    expect(checkModels(root)).toEqual([]);
    write(join(root, 'colletframe.targets.json'), '{}');
    const problems = checkModels(root);
    expect(codes(problems)).toEqual(['CF_MODELS_MISSING']);
    expect(problems[0]!.hint).toContain('models.setup');
  });

  it('accepts free model names and agents without an entry', () => {
    const root = tempDir();
    models(root, ok);
    expect(checkModels(root)).toEqual([]);
    models(root, { modelsVersion: 1, tiers: { balanced: { 'claude-code': 'sonnet' } } });
    expect(checkModels(root)).toEqual([]);
  });

  it('checks the shape', () => {
    const root = tempDir();
    write(join(root, 'colletframe.models.json'), '{ nope');
    expect(codes(checkModels(root))).toEqual(['CF_MODELS_INVALID']);
    for (const bad of [
      { tiers: ok.tiers },
      { modelsVersion: 1, tiers: { huge: { 'claude-code': 'x' } } },
      { modelsVersion: 1, tiers: { fast: 'haiku' } },
      { modelsVersion: 1, tiers: { fast: { 'claude-code': '' } } },
      { ...ok, agents: { 'plan.explore': 'cheap' } },
      { ...ok, tiers: { fast: { 'claude-code': 'haiku' } }, agents: { 'plan.check': 'deep' } },
    ]) {
      models(root, bad);
      expect(codes(checkModels(root)), JSON.stringify(bad)).toEqual(['CF_MODELS_INVALID']);
    }
  });

  it('is kept out of git by migration 0005', () => {
    const root = tempDir();
    write(join(root, '.gitignore'), 'colletframe.targets.json');
    const log: string[] = [];
    const up = migrations.find((m) => m.id === '0005-models-file-ignored')!.up;
    up({ root, log: (m) => log.push(m) });
    up({ root, log: (m) => log.push(m) });
    expect(read(join(root, '.gitignore'))).toBe(
      'colletframe.targets.json\n# Per-developer ColletFrame files (never committed)\ncolletframe.models.json\n',
    );
    expect(log).toEqual(['added colletframe.models.json to .gitignore']);
  });
});
