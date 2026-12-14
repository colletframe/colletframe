import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, validateConfig, writeConfig } from '../src/config.js';
import type { Workflow } from '../src/model.js';
import { checkRoles, expandRoles, installedRoles, roleText } from '../src/roles.js';
import { checkWorkflow } from '../src/workflows.js';
import { doctorWorkspace, initWorkspace, syncWorkspace } from '../src/workspace.js';
import { read, release, skill, tempDir } from './helpers.js';

const designer = { id: 'designer', title: 'designer', does: 'the visuals of a video' };
const expert = { id: 'product-expert', title: 'product expert', does: 'questions about facts' };
const media: Workflow = {
  name: 'media',
  package: '@colletframe/workflow-media',
  stages: [{ skill: 'task.new', done: 'requirements exist' }, { skill: 'cut', done: 'cut' }, { skill: 'task.done', done: 'archived' }],
  roles: [designer, expert],
  skills: [skill('cut', '# Cut\n\nAsk for the visuals. {{role designer}}\n\nCheck the facts. {{role product-expert}}\n')],
};
const code: Workflow = { name: 'feature', package: '@colletframe/workflow-feature', stages: [{ skill: 'task.new', done: 'requirements exist' }], skills: [] };
const r = { ...release('0.1.0', [skill('task.new', 'New.'), skill('task.done', 'Done.')]), workflows: [code, media] };
const config = (workflows: string[], extra = {}) => ({ configVersion: 1, agents: ['claude-code'], workflows, channel: 'beta' as const, updates: { check: false }, ...extra });

describe('roles and adapters', () => {
  it('are declared by a workflow package and installed with it', () => {
    expect(installedRoles(r, config(['media'])).map((x) => [x.id, x.workflows])).toEqual([
      ['designer', ['media']],
      ['product-expert', ['media']],
    ]);
    expect(installedRoles(r, config(['feature']))).toEqual([]);
  });

  it('are asked through {{role <id>}}, which never names an adapter in the skill and carries every adapter in the same words', () => {
    const text = expandRoles('Ask. {{role designer}}', 'skill cut', [designer]);
    expect(text).toBe(`Ask. ${roleText(designer)}`);
    expect(text).toMatch(/with no entry, the adapter is `person`/);
    expect(text).toMatch(/With `person`: write the question into the file this step names in the task folder/);
    expect(text).toMatch(/With `subagent`: start the agent `colletframe-role-designer`.*take its answer in this turn/);
    expect(text).toMatch(/With `session` \(Claude Code only\).*"waiting for designer".*go on from this step/);
    expect(text).toMatch(/Record every answer in this step's artifact next to its question, with who gave it/);
    expect(text).toMatch(/An answer from an agent is information, never a sign-off/);
    expect(() => expandRoles('{{role editor}}', 'skill cut', [designer])).toThrow(/unknown role "editor"/);
  });

  it('must be declared by the workflow whose skill asks them', () => {
    expect(checkWorkflow(r, media)).toEqual([]);
    const loose = { ...media, roles: [designer] };
    expect(checkWorkflow({ ...r, workflows: [code, loose] }, loose)).toEqual(['workflow "media": skill "cut" asks the role "product-expert", which it does not declare']);
  });

  it('are listed for roles.setup and expanded in the generated skills', () => {
    const root = tempDir();
    initWorkspace(root, r, { agents: ['test-agent'], channel: 'beta', workflows: ['media'] });
    expect(JSON.parse(read(join(root, '.colletframe/roles.json'))).roles.map((x: { id: string }) => x.id)).toEqual(['designer', 'product-expert']);
    expect(read(join(root, '.agent/cut.md'))).toContain('Ask the role `designer` (designer).');
    writeConfig(root, { ...readConfig(root), workflows: ['feature'] });
    expect(syncWorkspace(root, r).deleted).toContain('.colletframe/roles.json');
  });

  it('take an adapter per role in colletframe.json, person by default, session only with a name', () => {
    expect(() => validateConfig(config(['media'], { roles: { designer: { adapter: 'person' }, 'product-expert': { adapter: 'subagent' } } }))).not.toThrow();
    expect(() => validateConfig(config(['media'], { roles: { designer: { adapter: 'email' } } }))).toThrow(/roles\.designer\.adapter/);
    expect(() => validateConfig(config(['media'], { roles: { designer: { adapter: 'session' } } }))).toThrow(/roles\.designer\.session/);
    expect(() => validateConfig(config(['media'], { roles: { designer: { adapter: 'session', session: 'Designer' } } }))).not.toThrow();
  });

  it('are checked by doctor: a role nobody declares, and session outside Claude Code', () => {
    expect(checkRoles(r, config(['media'], { roles: { designer: { adapter: 'session', session: 'D' } } }))).toEqual([]);
    const problems = checkRoles(r, { ...config(['media'], { roles: { editor: { adapter: 'person' }, designer: { adapter: 'session', session: 'D' } } }), agents: ['cursor'] });
    expect(problems.map((p) => [p.code, p.severity])).toEqual([
      ['CF_ROLE_UNKNOWN', 'warning'],
      ['CF_ROLE_ADAPTER_UNSUPPORTED', 'warning'],
    ]);
    const root = tempDir();
    initWorkspace(root, r, { agents: ['test-agent'], channel: 'beta', workflows: ['feature'] });
    expect(doctorWorkspace(root, r).problems.some((p) => p.code.startsWith('CF_ROLE'))).toBe(false);
  });
});
