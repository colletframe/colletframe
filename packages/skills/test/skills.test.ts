import { describe, expect, it } from 'vitest';
import { loadSkills, parseSkill } from '../src/index.js';

describe('shipped skills', () => {
  it('loads and validates every skill', () => {
    const skills = loadSkills();
    expect(skills.map((s) => s.id)).toEqual(
      expect.arrayContaining(['colletframe', 'onboarding', 'target.add', 'conventions.setup', 'knowledge.setup', 'tasks.setup', 'models.setup', 'git.setup', 'task.new', 'task.done', 'task.reopen', 'update-kb.point', 'update-kb.convention', 'update-kb.rule']),
    );
    for (const skill of skills) {
      expect(skill.description.length).toBeGreaterThan(20);
      expect(skill.body).toMatch(/^# /);
    }
  });

  it('rejects incomplete or invalid metadata', () => {
    expect(() => parseSkill('---\nid: x\n---\nbody', 'x')).toThrow(/missing frontmatter/);
    expect(() => parseSkill('---\nid: Task_New\ntitle: t\ndescription: d\ntier: fast\n---\nb', 'x')).toThrow(/lowercase/);
    expect(() => parseSkill('---\nid: x\ntitle: t\ndescription: d\ntier: huge\n---\nb', 'x')).toThrow(/tier/);
  });
});
