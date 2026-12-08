import { describe, expect, it } from 'vitest';
import { loadSkills } from '../src/index.js';

const taskNew = () => loadSkills().find((s) => s.id === 'task.new')!.body;

describe('task.new writes requirements in Gherkin', () => {
  it('writes source.md and requirements.feature, and no requirements.md', () => {
    const body = taskNew();
    expect(body).toContain('requirements/source.md');
    expect(body).toContain('requirements.feature');
    expect(body).not.toContain('requirements.md');
  });

  it('ships the Gherkin template with Rule blocks and @FR, @open tags, and no Feature tag', () => {
    const template = taskNew().split('## Template: `requirements/requirements.feature`')[1]!.split('## Gherkin style guide')[0]!;
    const gherkin = template.split('```gherkin')[1]!.split('```')[0]!;
    expect(gherkin.trimStart()).toMatch(/^Feature: /);
    expect(gherkin).toMatch(/\n {2}Rule: /);
    expect(gherkin).toMatch(/@FR-1\n\s+Scenario: /);
    expect(gherkin).toContain('@open');
    expect(gherkin).toContain('Scenario Outline:');
    expect((gherkin.match(/^\s*Feature:/gm) ?? []).length).toBe(1);
  });

  it('ships a style guide and checks the file against the source in both directions', () => {
    const body = taskNew();
    const guide = body.split('## Gherkin style guide')[1]!;
    for (const point of ['Behaviour seen from outside', 'One behaviour per scenario', 'measurable', '`Rule`', '`Scenario Outline`', '`@bug`']) {
      expect(guide).toContain(point);
    }
    expect(body).toContain('*coverage*');
    expect(body).toContain('*match*');
    expect(body).toContain('no `@open` scenario is left');
  });
});
