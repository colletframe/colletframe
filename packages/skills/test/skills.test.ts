import { describe, expect, it } from 'vitest';
import { TARGET_KINDS } from '@colletframe/core';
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

describe('targets and the product map', () => {
  const body = (id: string) => loadSkills().find((s) => s.id === id)!.body;

  it('target.add explains every target kind in one line', () => {
    for (const kind of TARGET_KINDS) expect(body('target.add')).toMatch(new RegExp('^   - `' + kind + '` — ', 'm'));
  });

  it('target.add writes the map section and the targets entry in the same run, and the targets file keeps only id and path', () => {
    const text = body('target.add');
    expect(text).toContain('collet.kb/knowledge/targets.md');
    expect(text).toMatch(/always written in the same run/);
    expect(text).toContain('{ "id": "<id from the product map>", "path": "<absolute local path>" }');
    expect(text).not.toMatch(/"kind": "</);
    for (const line of ['Kind: microservice', 'Holds: ', 'Links:']) expect(text).toContain(line);
  });

  it('target.add connects every clone in a parent folder after the human confirms the list, and clones nothing', () => {
    const text = body('target.add');
    expect(text).toMatch(/\*\*from a parent folder\*\*/);
    expect(text).toMatch(/Go on only with the confirmed list/);
    expect(text).toMatch(/ColletFrame clones nothing/);
  });

  it('task.new proposes the targets from the product map and records the confirmed set', () => {
    const text = body('task.new');
    expect(text).toMatch(/Read the product map, `collet\.kb\/knowledge\/targets\.md`, and propose the targets/);
    expect(text).toMatch(/Record the confirmed targets in the manifest/);
  });
});

describe('a workspace without git', () => {
  const body = (id: string) => loadSkills().find((s) => s.id === id)!.body;

  it('onboarding asks about git only when the folder is not a repository, once', () => {
    const text = body('onboarding');
    expect(text).toMatch(/1\. \*\*Git in the workspace\.\*\* If the workspace folder is a git repository .* say nothing and go on\. If it is not, ask once/);
    expect(text).toMatch(/With a yes, run `git init`/);
    expect(text).toMatch(/In a workspace without git, leave out the "To commit" line/);
  });

  it('git.setup asks nothing and skips the action in a workspace without git, but not in its git targets', () => {
    const text = body('git.setup');
    expect(text).toMatch(/\*\*A workspace without git\.\*\* .* there is nothing to agree: ask nothing, record nothing, skip the action and say so in one line/);
    expect(text).toMatch(/A target that is a git repository of its own is asked about as usual/);
  });
});

describe('onboarding composed from workflow packages', () => {
  it('runs the steps of .colletframe/onboarding.json, each only while its done condition does not hold, then the map and doctor', () => {
    const text = loadSkills().find((s) => s.id === 'onboarding')!.body;
    expect(text).toMatch(/Read `\.colletframe\/onboarding\.json` and take its steps in order\. For each: if its `done` condition already holds, say so in one line and go on/);
    expect(text).toMatch(/Never run a setup skill the list does not name/);
    expect(text).toMatch(/running it again does only the new workflow's missing steps/);
    expect(text.indexOf('**The workflows\' steps.**')).toBeLessThan(text.indexOf('**Product map**'));
    expect(text.indexOf('**Product map**')).toBeLessThan(text.indexOf('**Check**'));
  });
});

describe('roles.setup', () => {
  const text = () => loadSkills().find((s) => s.id === 'roles.setup')!.body;

  it('asks an adapter per declared role, person by default, session only in Claude Code', () => {
    expect(text()).toContain('.colletframe/roles.json');
    expect(text()).toMatch(/Propose `person`\. Offer `session` only when the workspace's agent is Claude Code/);
    expect(text()).toMatch(/A role with no entry uses `person`/);
  });

  it('writes a subagent definition from its template, and no agent approves', () => {
    expect(text()).toMatch(/colletframe-role-<id with dots as hyphens>\.md/);
    expect(text()).toMatch(/\*\*An agent answers; it never approves\.\*\*/);
    expect(text()).toMatch(/You never approve, sign or accept anything: the person does/);
  });
});

describe('video targets in target.add', () => {
  it('knows the video kind and the minimum of a design target, which video tasks only read', () => {
    const text = loadSkills().find((s) => s.id === 'target.add')!.body;
    expect(text).toMatch(/`video` — the studio of a video workspace/);
    expect(text).toMatch(/`BRAND\.md`.*`kit\/VERSION`.*`videos\/<task-id>\/`.*`reviews\/<task-id>\.md`/);
    expect(text).toMatch(/Video tasks only read it; only the designer writes it/);
    expect(text).toMatch(/has no demo target/);
  });
});

describe('task.navigate with stages before task.new', () => {
  const text = () => loadSkills().find((s) => s.id === 'task.navigate')!.body;

  it('counts them done for a task that has a folder, so a fresh video task names video.plan next', () => {
    expect(text()).toMatch(/For a task that has a folder they are done: start checking at `task\.new`/);
    expect(text()).toMatch(/When a `done` condition names a check command.*run it: the stage is done when it passes/);
  });

  it('names task.new for an approved request with no task, and video.director with no request', () => {
    expect(text()).toMatch(/`Status: approved` whose video has no task in `tasks\/active\/` or `tasks\/archive\/` is ready — next is `task\.new`/);
    expect(text()).toMatch(/with no request, next is `video\.director`/);
    expect(text()).toMatch(/under `Not started`/);
  });
});
