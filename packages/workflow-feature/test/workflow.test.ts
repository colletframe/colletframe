import { AGENT_MARKER, checkWorkflow, expandAgents, type Release } from '@colletframe/core';
import { loadSkills } from '@colletframe/skills';
import { describe, expect, it } from 'vitest';
import { featureWorkflow } from '../src/index.js';

describe('feature workflow package', () => {
  const workflow = featureWorkflow();
  const release: Release = { version: '0.0.0', skills: loadSkills(), workflows: [workflow], migrations: [], drivers: [] };

  it('is the feature workflow of its own npm package', () => {
    expect(workflow.name).toBe('feature');
    expect(workflow.package).toBe('@colletframe/workflow-feature');
    expect(workflow.extends).toBeUndefined();
  });

  it('starts with task.new, ends with task.done and ships a skill for every stage', () => {
    expect(workflow.stages[0]!.skill).toBe('task.new');
    expect(workflow.stages.at(-1)!.skill).toBe('task.done');
    expect(checkWorkflow(release, workflow)).toEqual([]);
  });

  it('ships no skill the base already has', () => {
    const base = new Set(release.skills.map((s) => s.id));
    expect(workflow.skills.filter((s) => base.has(s.id))).toEqual([]);
  });
});

describe('feature stage skills', () => {
  const skills = featureWorkflow().skills;

  it('hand work to agents only through {{agent <id>}} markers that expand', () => {
    for (const skill of skills) {
      expect(skill.body.replace(AGENT_MARKER, ''), skill.id).not.toMatch(/subagent|Hand this to the agent/i);
      expect(() => expandAgents(skill.body, skill.id)).not.toThrow();
    }
  });

  it('use the agents of their stage', () => {
    const uses = (id: string) => [...(skills.find((s) => s.id === id)?.body ?? '').matchAll(AGENT_MARKER)].map(([, agent]) => agent);
    const expected: Record<string, string[]> = {
      plan: ['plan.explore', 'plan.check'],
      'plan-review': ['plan-review.review'],
      implement: ['implement.step'],
      'review-fix': ['review-fix.fix'],
      docs: ['docs.diagrams'],
    };
    for (const skill of skills) expect(uses(skill.id), skill.id).toEqual(expected[skill.id]);
  });

  it('never call a bare colletframe command', () => {
    for (const skill of skills) expect(skill.body, skill.id).not.toMatch(/(^|[^/@\w-])colletframe (init|status|doctor|sync|update|workflow)\b/m);
  });
});

describe('stage of a task', () => {
  it('is never stored by a stage skill: task.navigate derives it from the task folder', () => {
    for (const skill of featureWorkflow().skills) expect(skill.body, skill.id).not.toMatch(/"stage"\s*:/);
  });

  it('every application stage reads the application rules', () => {
    for (const id of ['plan', 'plan-review', 'implement', 'review-fix']) {
      expect(featureWorkflow().skills.find((s) => s.id === id)!.body, id).toContain('collet.kb/rules/application/');
    }
  });
});
