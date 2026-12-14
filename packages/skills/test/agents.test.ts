import { AGENT_MARKER, DELEGATED_AGENTS, expandAgents } from '@colletframe/core';
import { describe, expect, it } from 'vitest';
import { loadSkills } from '../src/index.js';

const skills = loadSkills();

describe('delegated agents in the shipped skills', () => {
  it('use only agents of the table', () => {
    const known = DELEGATED_AGENTS.map((a) => a.id);
    for (const skill of skills) {
      for (const [, id] of skill.body.matchAll(AGENT_MARKER)) expect(known, `${skill.id} uses ${id}`).toContain(id);
      expect(() => expandAgents(skill.body, skill.id)).not.toThrow();
    }
  });

  it('start agents only through {{agent <id>}}, which carries the instruction to take the model from colletframe.models.json', () => {
    for (const skill of skills) {
      const outside = skill.body.replace(AGENT_MARKER, '');
      // models.setup defines the agents (in Cursor it writes their subagent files) and roles.setup names the subagent adapter of a role; neither hands work over.
      if (skill.id !== 'models.setup' && skill.id !== 'roles.setup') expect(outside, skill.id).not.toMatch(/subagent|Hand this to the agent/i);
      else expect(outside).not.toMatch(/Hand this to the agent/i);
      for (const [marker] of skill.body.matchAll(AGENT_MARKER)) {
        expect(expandAgents(marker, skill.id)).toContain('colletframe.models.json');
      }
    }
  });

  it('hand the bounded work of task.new and update-kb to their agents', () => {
    const uses = (id: string) => [...skills.find((s) => s.id === id)!.body.matchAll(AGENT_MARKER)].map(([, agent]) => agent);
    expect(uses('task.new')).toEqual(['task-new.source-check']);
    expect(uses('update-kb.point')).toEqual(['update-kb.classify']);
    expect(uses('update-kb.convention')).toEqual(['update-kb.write']);
    expect(uses('update-kb.rule')).toEqual(['update-kb.write']);
  });

  it('models.setup lists every agent with its default tier, in its table and its template', () => {
    const body = skills.find((s) => s.id === 'models.setup')!.body;
    for (const agent of DELEGATED_AGENTS) {
      expect(body).toMatch(new RegExp(`\\| \`${agent.id.replace(/\./g, '\\.')}\` \\|[^\\n]*\\| \`${agent.defaultTier}\` \\|`));
      expect(body).toContain(`"${agent.id}": "${agent.defaultTier}"`);
    }
  });
});
