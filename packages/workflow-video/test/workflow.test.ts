import { checkWorkflow, initWorkspace, installedRoles, installedSkills, type Release } from '@colletframe/core';
import { loadSkills } from '@colletframe/skills';
import { claudeCodeDriver } from '@colletframe/driver-claude-code';
import { copilotDriver } from '@colletframe/driver-copilot';
import { cursorDriver } from '@colletframe/driver-cursor';
import { featureWorkflow } from '@colletframe/workflow-feature';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { packageDir, videoWorkflow } from '../src/index.js';

const video = videoWorkflow();
const feature = featureWorkflow();
const release: Release = { version: '0.0.0', skills: loadSkills(), workflows: [feature, video], migrations: [], drivers: [claudeCodeDriver, cursorDriver, copilotDriver] };
const body = (id: string) => video.skills.find((s) => s.id === id)!.body;
const temp = () => mkdtempSync(join(tmpdir(), 'cf-video-'));
const config = (workflows: string[]) => ({ configVersion: 1, agents: ['claude-code'], workflows, channel: 'beta' as const, updates: { check: false } });

type Check = (task: string, stage: string) => string[];
let check: Check;
beforeAll(async () => {
  ({ check } = (await import(pathToFileURL(join(packageDir, 'vendor/video-check.mjs')).href)) as { check: Check });
});

/** The template of a stage's artifact, as its skill gives it. */
function template(id: string): string {
  const match = body(id).match(/## Template: `[^`]+`\n\n```markdown\n([\s\S]*?)\n```/);
  return match![1]!;
}
function task(files: Record<string, string>): string {
  const dir = temp();
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

const filled: Record<string, Record<string, string>> = {
  'video.plan': {
    'plan/scope.md':
      '# Install\n\nFormat: 16:9\nLength: 5 min\nSource: —\n\n## Format\nFull video.\n\n## Recording environment\nA clean container.\n\n## Takes\n| Take | What | How | Scenes |\n|---|---|---|---|\n| T1 | init | terminal tape | S1 |\n\n## Storyboard\n| Scene | Time | Line (draft) | Footage | Design need |\n|---|---|---|---|---|\n| S1 | 0:00–0:10 | Run init. | T1 | — |\n| S2 | 0:10–0:20 | The logo. | — | end card |\n',
  },
  'video.plan-review': {
    'plan-review/review.md': '# Plan review\n\n## Findings\n| # | Area | Finding | Decision |\n|---|---|---|---|\n| 1 | secrecy | A token shows in T1. | accepted |\n',
  },
  'video.design-brief': {
    'design/brief.md': '# Brief\n\nKit version: 3\n\n## Scenes\n| Scene | Time | Line | What the viewer must see | Footage | Kit parts used | Missing |\n|---|---|---|---|---|---|---|\n| S1 | 0:00 | Run init. | the terminal | T1 | theme | — |\n\n## Work list\n| # | What | Scenes | Limits | Done when | Answer |\n|---|---|---|---|---|---|\n| 1 | end card | S2 | 5 s | approved | done: kit/end-card/ — person |\n',
  },
  'video.record': {
    'record/takes.md': '# Takes\n\nKit version: 3\n\n## Takes\n| Take | Scenes | Status | File or reason |\n|---|---|---|---|\n| T1 | S1 | recorded | tapes/install/t1.mp4 |\n| T2 | S3 | dropped | S3 uses T1 instead |\n',
  },
  'video.script': {
    'script.md': '# Script\n\n## Lines\n| Scene | Time | Line | Fact | Source |\n|---|---|---|---|---|\n| S1 | 0:00 | Init writes one file. | yes | T1 |\n| S2 | 0:10 | Welcome. | no | — |\n',
  },
  'video.fact-check': {
    'fact-check.md': '# Fact check\n\n## Facts\n| # | Scene | Fact | Answer (who) | Result |\n|---|---|---|---|---|\n| 1 | S1 | Init writes one file. | It writes three — person | rewritten: Init writes three files. |\n\nSigned: Dana, 2026-12-14\n',
  },
  'video.implement': {
    'implement/build.md': '# Build\n\nKit version: 3\n\n## Steps\n| Step | What | Status |\n|---|---|---|\n| voice | every line | done |\n| render | 16:9 | done |\n\nEngine checks: passed on 2026-12-14\n',
  },
  'video.review-fix': {
    'review-fix/notes-1.md': '# Notes 1\n\n## Notes\n| # | From | Scene and time | Note | Blocking | Reply |\n|---|---|---|---|---|---|\n| 1 | person | S1 0:03 | Too fast. | yes | Slowed down. |\n\nChecks rerun: yes, on 2026-12-14\nAccepted: Dana, 2026-12-14\n',
  },
  'video.docs': {
    'docs/upload.md': '# Upload\n\n## Title\nInstall\n\n## Description\nHow.\n\n## Chapters\n0:00 Init\n\n## Tags\ncli\n\n## Subtitles\nen: release/en.srt\n\n## Thumbnail\nrelease/thumb.png\n\n## Files\n| File | What |\n|---|---|\n| video.mp4 | the video |\n',
    'release/video.mp4': 'x',
  },
};

describe('video workflow package', () => {
  it('is the video workflow of its own npm package and does not build on feature', () => {
    expect(video.name).toBe('video');
    expect(video.package).toBe('@colletframe/workflow-video');
    expect(video.extends).toBeUndefined();
    expect(video.stages.map((s) => s.skill)).toEqual([
      'video.director',
      'task.new',
      'video.plan',
      'video.plan-review',
      'video.design-brief',
      'video.record',
      'video.script',
      'video.fact-check',
      'video.implement',
      'video.review-fix',
      'video.docs',
      'task.done',
    ]);
    expect(video.stages.find((s) => s.skill === 'video.review-fix')!.repeats).toBe(true);
    expect(video.skills.every((s) => s.id.startsWith('video.'))).toBe(true);
    expect(checkWorkflow(release, video)).toEqual([]);
  });

  it('declares the designer and the product expert, and asks them only through {{role}}', () => {
    expect(installedRoles(release, config(['video'])).map((r) => r.id)).toEqual(['designer', 'product-expert']);
    expect(body('video.design-brief')).toContain('{{role designer}}');
    expect(body('video.fact-check')).toContain('{{role product-expert}}');
  });

  it('init --workflow video creates a workspace without the feature skills, and the checker with it', () => {
    const root = temp();
    initWorkspace(root, release, { agents: ['claude-code'], channel: 'beta', workflows: ['video'] });
    const skills = installedSkills(release, config(['video'])).map((s) => s.id);
    for (const id of feature.skills.map((s) => s.id)) expect(skills).not.toContain(id);
    expect(existsSync(join(root, '.claude/skills/colletframe-video-plan/SKILL.md'))).toBe(true);
    expect(existsSync(join(root, '.claude/skills/colletframe-plan/SKILL.md'))).toBe(false);
    expect(readFileSync(join(root, '.colletframe/vendor/video-check.mjs'), 'utf8')).toContain('export function check');
    const steps = JSON.parse(readFileSync(join(root, '.colletframe/onboarding.json'), 'utf8')).steps.map((s: { skill: string }) => s.skill);
    expect(steps).toContain('roles.setup');
    expect(steps).not.toContain('conventions.setup');
  });

  it('installs next to feature with no duplicate skill ids', () => {
    const ids = installedSkills(release, config(['feature', 'video'])).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(['plan', 'video.plan', 'docs', 'video.docs']));
    for (const agent of ['cursor', 'copilot']) initWorkspace(temp(), release, { agents: [agent], channel: 'beta', workflows: ['feature', 'video'] });
  });

  it('every stage artifact has a template in its skill, and its check runs from the stage', () => {
    for (const stage of Object.keys(filled)) {
      expect(template(stage), stage).toBeTruthy();
      expect(body(stage), stage).toContain(`node .colletframe/vendor/video-check.mjs tasks/active/<id> ${stage}`);
    }
  });

  it('passes a filled artifact and reports what is missing in an empty one', () => {
    for (const [stage, files] of Object.entries(filled)) {
      expect(check(task(files), stage), stage).toEqual([]);
      expect(check(task({}), stage).length, stage).toBeGreaterThan(0);
    }
    expect(check(task({}), 'video.plan')).toEqual(['plan/scope.md does not exist']);
  });

  it('reports a template left unfilled', () => {
    expect(check(task({ 'plan/scope.md': template('video.plan') }), 'video.plan')).toEqual(
      ['plan/scope.md: "Format:" must be 16:9 or 9:16'],
    );
    expect(check(task({ 'design/brief.md': template('video.design-brief') }), 'video.design-brief')).toEqual(
      expect.arrayContaining([expect.stringMatching(/"Kit version:"/), expect.stringMatching(/work item 1 has no answer/)]),
    );
    expect(check(task({ 'script.md': template('video.script').replace('<yes or no>', 'yes').replace('<page, file or take; — when not a fact>', '') }), 'video.script')).toEqual([
      'script.md: the factual line of scene S1 has no source',
    ]);
  });

  it('records the kit version in the brief, the takes and the build', () => {
    for (const [stage, file] of [['video.design-brief', 'design/brief.md'], ['video.record', 'record/takes.md'], ['video.implement', 'implement/build.md']] as const) {
      expect(template(stage)).toMatch(/^Kit version: /m);
      const text = filled[stage]![file]!.replace(/Kit version: 3/, 'Kit version:');
      expect(check(task({ [file]: text }), stage)).toEqual([expect.stringMatching(/"Kit version:" must name the kit version/)]);
    }
  });

  it('cannot finish fact-check without the person\'s sign-off, nor review-fix without the person\'s acceptance', () => {
    const facts = filled['video.fact-check']!['fact-check.md']!;
    expect(check(task({ 'fact-check.md': facts.replace('Signed: Dana, 2026-12-14', 'Signed:') }), 'video.fact-check')).toEqual([expect.stringMatching(/only the person signs/)]);
    expect(check(task({ 'fact-check.md': facts.replace('Dana', 'subagent colletframe-role-product-expert') }), 'video.fact-check')).toEqual([expect.stringMatching(/names an agent/)]);
    const notes = filled['video.review-fix']!['review-fix/notes-1.md']!;
    expect(check(task({ 'review-fix/notes-1.md': notes.replace('Accepted: Dana, 2026-12-14', 'Accepted:') }), 'video.review-fix')).toEqual([expect.stringMatching(/only the person accepts/)]);
    expect(check(task({ 'review-fix/notes-1.md': notes.replace('Accepted: Dana', 'Accepted: session Designer') }), 'video.review-fix')).toEqual([expect.stringMatching(/names an agent/)]);
    expect(check(task({ 'review-fix/notes-1.md': notes, 'review-fix/notes-2.md': notes.replace(/Checks rerun.*\n/, '') }), 'video.review-fix')).toEqual(
      expect.arrayContaining([expect.stringMatching(/notes-2\.md: "Checks rerun:" must say yes/)]),
    );
    expect(body('video.fact-check')).toMatch(/Only after their explicit yes in the conversation write their name/);
    expect(body('video.review-fix')).toMatch(/Only after their explicit yes in the conversation write their name/);
  });

  it('lets a Short cut pass the stages with nothing new to do, each marked so', () => {
    expect(check(task({ 'record/takes.md': '# Takes\n\nNothing new: cut from the footage of 06-guide\n' }), 'video.record')).toEqual([]);
    expect(check(task({ 'fact-check.md': '# Fact check\n\nNothing new: every line was signed in 06-guide\n' }), 'video.fact-check')).toEqual([]);
    expect(check(task({ 'design/brief.md': '# Brief\n\nKit version: 3\n\n## Scenes\n| Scene | Time | Line | What the viewer must see | Footage | Kit parts used | Missing |\n|---|---|---|---|---|---|---|\n| S1 | 0:00 | x | y | T1 | theme | — |\n\n## Work list\nNone: the kit covers every scene.\n' }), 'video.design-brief')).toEqual([]);
    expect(check(task({ 'plan/scope.md': filled['video.plan']!['plan/scope.md']!.replace('Format: 16:9', 'Format: 9:16').replace('Source: —', 'Source: 06-guide') }), 'video.plan')).toEqual([]);
    expect(body('video.record')).toMatch(/Nothing new: <why/);
    expect(body('video.fact-check')).toMatch(/Nothing new: <why/);
    expect(body('video.design-brief')).toMatch(/None: the kit covers every scene\./);
  });

  it('only reads the design target in every stage that touches it', () => {
    for (const skill of video.skills) {
      if (/design target/.test(skill.body)) expect(skill.body, skill.id).toMatch(/only read|only reads|you only read/);
      expect(skill.body, skill.id).not.toMatch(/write (it )?(to|in|into) the design target/i);
    }
  });
});

describe('video.director', () => {
  const plan = (rows: string, requests = '') =>
    `# Content plan\n\n## Brief\nAudience: developers\nGoals: show the product\nPlatform: YouTube\nTone: calm\nSeries: guides\nMust not be shown: tokens\nApproved: Dana, 2026-12-14\n\n## Videos\n| # | Video | Format | Status | Task |\n|---|---|---|---|---|\n${rows}\n\n## Requests\n${requests}`;
  const request = '### 1. Install\nStatus: approved\nGoal: install it\nViewer: a developer\nMust understand: one command\nKey facts: init writes files — docs\nFormat: 16:9\nSource video: —\nNot shown: —\nApproved: Dana, 2026-12-14\n';

  it('comes before task.new, and its first run is an onboarding step', () => {
    expect(video.stages[0]!.skill).toBe('video.director');
    expect(video.stages[1]!.skill).toBe('task.new');
    expect(video.onboarding!.map((s) => s.skill).at(-1)).toBe('video.director');
    expect(video.stages[0]!.done).toMatch(/Status: approved/);
  });

  it('writes the plan and every change only after the person\'s yes', () => {
    expect(body('video.director')).toMatch(/\*\*Nothing in the plan changes without the person's yes\.\*\*/);
    expect(body('video.director')).toMatch(/Write.*`wiki\/content-plan\.md` from the template only after the person approves it/);
    expect(body('video.director')).toMatch(/node \.colletframe\/vendor\/video-check\.mjs \. video\.director/);
  });

  it('checks the plan: an empty template fails, a filled plan with an approved request passes', () => {
    expect(check(task({}), 'video.director')).toEqual(['wiki/content-plan.md does not exist']);
    expect(check(task({ 'wiki/content-plan.md': template('video.director') }), 'video.director').length).toBeGreaterThan(3);
    expect(check(task({ 'wiki/content-plan.md': plan('| 1 | Install | 16:9 | requested | — |', request) }), 'video.director')).toEqual([]);
    const agent = plan('| 1 | Install | 16:9 | requested | — |', request.replace('Approved: Dana', 'Approved: subagent'));
    expect(check(task({ 'wiki/content-plan.md': agent }), 'video.director')).toEqual([expect.stringMatching(/only the person approves a request/)]);
  });

  it('a request states everything task.new needs, so nothing it states becomes an @open question', () => {
    const text = template('video.director');
    for (const name of ['Goal', 'Viewer', 'Must understand', 'Key facts', 'Format', 'Source video']) expect(text).toMatch(new RegExp(`^${name}: `, 'm'));
    expect(body('video.director')).toMatch(/everything the request states is already decided, so it does not become an `@open` question/);
    expect(check(task({ 'wiki/content-plan.md': plan('| 1 | Install | 16:9 | requested | — |', request.replace(/Key facts:.*\n/, '')) }), 'video.director')).toEqual(['wiki/content-plan.md: request "1. Install" has no "Key facts:"']);
  });

  it('asks a later run to mark the videos whose tasks are archived as done', () => {
    const root = task({ 'wiki/content-plan.md': plan('| 1 | Install | 16:9 | in progress | 01-install |\n| 2 | Update | 16:9 | requested | 02-update |'), 'tasks/archive/01-install/manifest.json': '{}', 'tasks/active/02-update/manifest.json': '{}' });
    expect(check(root, 'video.director')).toEqual([
      'wiki/content-plan.md: the task 01-install of video "Install" is archived: mark the video done',
      'wiki/content-plan.md: the task 02-update of video "Update" is active: mark the video in progress',
    ]);
    expect(body('video.director')).toMatch(/a task that is archived marks its video `done`/);
  });
});
