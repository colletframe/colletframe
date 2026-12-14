import { AGENT_MARKER, checkTargets, checkWorkflow, composeOnboarding, DELEGATED_AGENTS, expandAgents, installedSkills, resolveWorkflows, renderInstructions, type Release } from '@colletframe/core';
import { loadSkills } from '@colletframe/skills';
import { featureWorkflow } from '@colletframe/workflow-feature';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reverseWorkflow } from '../src/index.js';

const reverse = reverseWorkflow();
const feature = featureWorkflow();
const release: Release = { version: '0.0.0', skills: loadSkills(), workflows: [feature, reverse], migrations: [], drivers: [] };
const skill = (id: string) => reverse.skills.find((s) => s.id === id)!;

describe('reverse workflow package', () => {
  it('is the reverse workflow of its own npm package and builds on feature', () => {
    expect(reverse.name).toBe('reverse');
    expect(reverse.package).toBe('@colletframe/workflow-reverse');
    expect(reverse.extends).toBe('feature');
    expect(resolveWorkflows(release, ['reverse']).map((w) => w.name)).toEqual(['feature', 'reverse']);
  });

  it('puts reverse and gap-analysis between task.new and plan, then the feature stages', () => {
    expect(reverse.stages.map((s) => s.skill)).toEqual([
      'task.new',
      'reverse',
      'gap-analysis',
      'plan',
      'plan-review',
      'implement',
      'review-fix',
      'docs',
      'task.done',
    ]);
    const featureStages = feature.stages.filter((s) => s.skill !== 'task.new');
    expect(reverse.stages.slice(3)).toEqual(featureStages);
    expect(checkWorkflow(release, reverse)).toEqual([]);
  });

  it('says when reverse and gap-analysis are done, for task.navigate', () => {
    const done = (id: string) => reverse.stages.find((s) => s.skill === id)!.done;
    expect(done('reverse')).toMatch(/no @open/);
    expect(done('reverse')).toMatch(/coverage\.md/);
    expect(done('reverse')).toMatch(/confirmed/i);
    expect(done('gap-analysis')).toMatch(/gap\/gap\.md/);
    expect(done('gap-analysis')).toMatch(/every row has a decision/);
    expect(done('gap-analysis')).toMatch(/requirements\.feature/);
  });

  it('ships its stage skills and reverse.guide, and nothing the base or feature already has', () => {
    expect(reverse.skills.map((s) => s.id).sort()).toEqual(['gap-analysis', 'reverse', 'reverse.guide']);
    expect(() => installedSkills(release, { configVersion: 1, agents: [], workflows: ['reverse'], channel: 'beta', updates: { check: false } })).not.toThrow();
  });
});

describe('onboarding of the code workflows', () => {
  it('feature and reverse declare today\'s chain, so a code workspace onboards as before', () => {
    const chain = ['target.add', 'conventions.setup', 'knowledge.setup', 'tasks.setup', 'models.setup'];
    expect(feature.onboarding?.map((s) => s.skill)).toEqual(chain);
    expect(reverse.onboarding).toEqual(feature.onboarding);
    expect(composeOnboarding(release, { configVersion: 1, agents: [], workflows: ['reverse'], channel: 'beta', updates: { check: false } }).map((s) => s.skill)).toEqual(chain);
    expect(checkWorkflow(release, feature)).toEqual([]);
  });
});

describe('reverse skills', () => {
  it('hand work only to their agents: reverse.scan writes, reverse.check checks', () => {
    const uses = (id: string) => [...skill(id).body.matchAll(AGENT_MARKER)].map(([, agent]) => agent);
    expect(uses('reverse')).toEqual(['reverse.scan', 'reverse.check']);
    expect(uses('gap-analysis')).toEqual([]);
    expect(uses('reverse.guide')).toEqual([]);
    for (const s of reverse.skills) {
      expect(s.body.replace(AGENT_MARKER, ''), s.id).not.toMatch(/subagent|Hand this to the agent/i);
      expect(() => expandAgents(s.body, s.id)).not.toThrow();
    }
    expect(DELEGATED_AGENTS.find((a) => a.id === 'reverse.check')?.defaultTier).toBe('deep');
    expect(DELEGATED_AGENTS.find((a) => a.id === 'reverse.scan')?.defaultTier).toBe('balanced');
  });

  it('reverse writes @L scenarios with code references, reuses legacy knowledge and reads the guide', () => {
    const body = skill('reverse').body;
    expect(body).toContain('reverse/behaviour.feature');
    expect(body).toContain('reverse/coverage.md');
    expect(body).toContain('@L-<n>');
    expect(body).toContain('Code: src/billing/Invoice.java:120');
    expect(body).toContain('collet.kb/knowledge/legacy/');
    expect(body).toContain('collet.kb/reverse/<target>.md');
    expect(body).toMatch(/Only read it/);
  });

  it('gap-analysis leaves every mismatch to the human and applies the decisions to requirements.feature', () => {
    const body = skill('gap-analysis').body;
    expect(body).toContain('gap/gap.md');
    expect(body).toMatch(/Never decide one yourself/);
    expect(body).toContain('Carries over: @L-4');
    for (const kind of ['match', 'legacy only', 'requirements only', 'differ']) expect(body).toContain(`\`${kind}\``);
  });

  it('reverse.guide writes only after approval and keeps away from rules, conventions and update-kb', () => {
    const body = skill('reverse.guide').body;
    for (const section of ['Where behaviour lives', 'Entry points', 'Watch for', 'Ignore', 'Known quirks']) expect(body).toContain(`## ${section}`);
    expect(body).toMatch(/Nothing is written without the human's approval/);
    expect(body).toMatch(/`update-kb\.point` are not involved/);
    expect(body).not.toMatch(/\{\{agent|run the `update-kb/);
    for (const id of ['reverse', 'gap-analysis']) expect(skill(id).body, id).not.toMatch(/update-kb/);
  });

  it('never call a bare colletframe command', () => {
    for (const s of reverse.skills) expect(s.body, s.id).not.toMatch(/(^|[^/@\w-])colletframe (init|status|doctor|sync|update|workflow)\b/m);
  });
});

describe('legacy targets', () => {
  it('accept the legacy role and reject others', () => {
    const root = mkdtempSync(join(tmpdir(), 'colletframe-legacy-'));
    const dir = mkdtempSync(join(tmpdir(), 'colletframe-old-')).replace(/\\/g, '/');
    const write = (role: string) =>
      writeFileSync(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: [{ id: 'old', kind: 'backend', path: dir, role }] }));
    write('legacy');
    expect(checkTargets(root)).toEqual([]);
    write('archive');
    expect(checkTargets(root).map((p) => p.code)).toEqual(['CF_TARGETS_INVALID']);
  });

  it('are read-only by the instructions of every workspace', () => {
    expect(renderInstructions([], { skillName: (id) => id })).toContain('A target with `"role": "legacy"`');
  });
});
