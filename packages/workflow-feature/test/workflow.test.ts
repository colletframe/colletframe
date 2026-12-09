import { checkWorkflow, type Release } from '@colletframe/core';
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
