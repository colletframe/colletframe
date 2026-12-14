import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrations } from '../src/migrations/index.js';
import { checkDesignKit, checkGitPolicy, checkKnowledge, checkProductMap, checkRules, checkTargets, checkTasks, readProductMap } from '../src/project-files.js';
import { writeText as write } from '../src/fs-utils.js';
import { read, tempDir } from './helpers.js';

const codes = (problems: { code: string }[]) => problems.map((p) => p.code);

describe('targets file', () => {
  it('asks for onboarding when it is missing', () => {
    expect(codes(checkTargets(tempDir()))).toEqual(['CF_NOT_ONBOARDED']);
  });

  it('accepts existing folders and reports missing ones, bad kinds and unknown sets', () => {
    const root = tempDir();
    const api = tempDir('colletframe-api-');
    mkdirSync(join(root, 'conventions/backend'), { recursive: true });
    write(
      join(root, 'colletframe.targets.json'),
      JSON.stringify({
        targetsVersion: 1,
        targets: [
          { id: 'api', kind: 'backend', path: api.replace(/\\/g, '/'), conventions: 'backend' },
          { id: 'web', kind: 'frontend', path: join(root, 'nope'), conventions: 'frontend' },
          { id: 'x', kind: 'robot', path: api },
        ],
      }),
    );
    expect(codes(checkTargets(root))).toEqual(['CF_TARGET_MISSING', 'CF_CONVENTIONS_MISSING', 'CF_TARGETS_INVALID']);
  });

  it('accepts every target kind, including tool, brand and microservice', () => {
    const root = tempDir();
    const dir = tempDir('colletframe-kind-').replace(/\\/g, '/');
    const kinds = ['frontend', 'backend', 'microservice', 'mobile', 'infra', 'docs', 'tool', 'brand', 'other'];
    write(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: kinds.map((kind) => ({ id: kind, kind, path: dir })) }));
    expect(checkTargets(root)).toEqual([]);
  });

  it('needs only an id and a path: the kind lives in the product map', () => {
    const root = tempDir();
    const dir = tempDir('colletframe-kind-').replace(/\\/g, '/');
    write(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: [{ id: 'billing', path: dir }] }));
    expect(checkTargets(root)).toEqual([]);
    write(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: [{ id: 'billing' }] }));
    expect(codes(checkTargets(root))).toEqual(['CF_TARGETS_INVALID']);
  });

  it('reports broken JSON and an empty list', () => {
    const root = tempDir();
    write(join(root, 'colletframe.targets.json'), '{ nope');
    expect(codes(checkTargets(root))).toEqual(['CF_TARGETS_INVALID']);
    write(join(root, 'colletframe.targets.json'), '{"targetsVersion":1,"targets":[]}');
    expect(codes(checkTargets(root))).toEqual(['CF_NO_TARGETS']);
  });
});

describe('product map', () => {
  const MAP = 'collet.kb/knowledge/targets.md';
  const targets = (root: string, ids: string[]) =>
    write(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: ids.map((id) => ({ id, path: root.replace(/\\/g, '/') })) }));

  it('reads the target sections and their kinds, and skips sections that are not targets', () => {
    const root = tempDir();
    write(
      join(root, MAP),
      '# Product map\n\nOverview.\n\n## How they talk\nThrough events.\n\n## billing\nKind: microservice\nHolds: Invoices.\nLinks: calls `customers`.\n\n## `customers`\r\nKind: `microservice`\r\nHolds: Customers.\r\nLinks:\r\n',
    );
    expect(readProductMap(root)).toEqual([
      { id: 'billing', kind: 'microservice' },
      { id: 'customers', kind: 'microservice' },
    ]);
    expect(readProductMap(tempDir())).toBeUndefined();
  });

  it('is quiet when every target has its section and every section is connected', () => {
    const root = tempDir();
    targets(root, ['billing', 'web']);
    write(join(root, MAP), '# Product map\n\n## billing\nKind: microservice\nHolds: Invoices.\nLinks:\n\n## web\nKind: frontend\nHolds: The site.\nLinks: calls `billing`.\n');
    expect(checkProductMap(root)).toEqual([]);
  });

  it('warns about a target missing from either file, a missing map and an unknown kind', () => {
    const root = tempDir();
    targets(root, ['billing', 'web']);
    expect(checkProductMap(root).map((p) => [p.code, p.severity])).toEqual([['CF_PRODUCT_MAP_MISSING', 'warning']]);
    write(join(root, MAP), '# Product map\n\n## billing\nKind: service\nHolds: Invoices.\nLinks:\n\n## search\nKind: microservice\nHolds: Search.\nLinks:\n');
    const problems = checkProductMap(root);
    expect(codes(problems)).toEqual(['CF_MAP_TARGET_MISSING', 'CF_PRODUCT_MAP_INVALID', 'CF_MAP_TARGET_UNCONNECTED']);
    expect(problems.every((p) => p.severity === 'warning')).toBe(true);
    expect(problems[0]!.message).toContain('"web"');
  });

  it('says nothing before onboarding or with no targets', () => {
    const root = tempDir();
    expect(checkProductMap(root)).toEqual([]);
    targets(root, []);
    expect(checkProductMap(root)).toEqual([]);
  });
});

describe('video targets', () => {
  const MAP = 'collet.kb/knowledge/targets.md';
  const setup = (withVideo: boolean) => {
    const root = tempDir();
    const design = join(root, 'design');
    mkdirSync(design, { recursive: true });
    write(join(root, 'colletframe.targets.json'), JSON.stringify({ targetsVersion: 1, targets: [{ id: 'studio', path: root.replace(/\\/g, '/') }, { id: 'design', path: design.replace(/\\/g, '/') }] }));
    write(join(root, MAP), `# Product map\n\n## studio\nKind: ${withVideo ? 'video' : 'tool'}\nHolds: The recording container and scenes.\nLinks: takes the kit from \`design\`.\n\n## design\nKind: brand\nHolds: The designer's kit.\nLinks:\n`);
    return { root, design };
  };

  it('connects a video and a brand target with their map sections', () => {
    const { root } = setup(true);
    expect(readProductMap(root)).toEqual([{ id: 'studio', kind: 'video' }, { id: 'design', kind: 'brand' }]);
    expect(checkProductMap(root)).toEqual([]);
    expect(checkTargets(root).filter((p) => p.severity === 'error')).toEqual([]);
  });

  it('warn when the design target lacks BRAND.md or kit/VERSION, and stay silent when both exist', () => {
    const { root, design } = setup(true);
    expect(checkDesignKit(root).map((p) => [p.code, p.message])).toEqual([
      ['CF_DESIGN_KIT_INCOMPLETE', 'The design target "design" lacks BRAND.md and kit/VERSION: video tasks build from it'],
    ]);
    write(join(design, 'BRAND.md'), '# Brand\n');
    expect(checkDesignKit(root)[0]!.message).toMatch(/lacks kit\/VERSION:/);
    write(join(design, 'kit/VERSION'), '1\n');
    expect(checkDesignKit(root)).toEqual([]);
  });

  it('leave a brand target alone in a workspace without a video target', () => {
    expect(checkDesignKit(setup(false).root)).toEqual([]);
  });
});

describe('git policy and knowledge files', () => {
  it('are optional and validated when present', () => {
    const root = tempDir();
    expect(checkGitPolicy(root)).toEqual([]);
    expect(checkKnowledge(root)).toEqual([]);

    write(join(root, 'colletframe.git.json'), JSON.stringify({ gitVersion: 1, defaults: { actions: { push: 'allow' } }, targets: { api: { actions: { 'pr.merge': 'never' } } } }));
    expect(checkGitPolicy(root)).toEqual([]);
    write(join(root, 'colletframe.git.json'), JSON.stringify({ gitVersion: 1, targets: { api: { actions: { push: 'sometimes' } } } }));
    expect(codes(checkGitPolicy(root))).toEqual(['CF_GIT_POLICY_INVALID']);

    write(join(root, 'colletframe.knowledge.json'), JSON.stringify({ knowledgeVersion: 1, source: { adapter: 'local-wiki', path: 'wiki' } }));
    expect(codes(checkKnowledge(root))).toEqual(['CF_WIKI_MISSING']);
    mkdirSync(join(root, 'wiki'));
    expect(checkKnowledge(root)).toEqual([]);
    write(join(root, 'colletframe.knowledge.json'), JSON.stringify({ knowledgeVersion: 1, source: { adapter: 'notion' } }));
    expect(codes(checkKnowledge(root))).toEqual(['CF_KNOWLEDGE_INVALID']);
  });
});

describe('rules folders', () => {
  it('are quiet when every rule is sorted and warn about rules left directly in collet.kb/rules/', () => {
    const root = tempDir();
    expect(checkRules(root)).toEqual([]);
    write(join(root, 'collet.kb/rules/.gitkeep'), '');
    write(join(root, 'collet.kb/rules/process/use-npx.md'), '# Use npx\n');
    write(join(root, 'collet.kb/rules/application/esm-only.md'), '# ESM only\n');
    expect(checkRules(root)).toEqual([]);
    write(join(root, 'collet.kb/rules/b-rule.md'), '# B\n');
    write(join(root, 'collet.kb/rules/a-rule.md'), '# A\n');
    const problems = checkRules(root);
    expect(codes(problems)).toEqual(['CF_RULES_UNSORTED']);
    expect(problems[0]!.severity).toBe('warning');
    expect(problems[0]!.message).toContain('a-rule.md, b-rule.md');
    expect(problems[0]!.hint).toContain('the human approves');
  });
});

describe('rules inbox', () => {
  it('warns while proposals are left in the old inbox', () => {
    const root = tempDir();
    write(join(root, 'collet.kb/rules/process/.gitkeep'), '');
    write(join(root, 'collet.kb/rules/inbox/.gitkeep'), '');
    expect(checkRules(root)).toEqual([]);
    write(join(root, 'collet.kb/rules/inbox/use-npx.md'), '# Use npx\n');
    const problems = checkRules(root);
    expect(codes(problems)).toEqual(['CF_RULES_INBOX']);
    expect(problems[0]!.severity).toBe('warning');
    expect(problems[0]!.message).toContain('use-npx.md');
    expect(problems[0]!.hint).toContain('update-kb.point');
    write(join(root, 'collet.kb/rules/loose.md'), '# Loose\n');
    expect(codes(checkRules(root))).toEqual(['CF_RULES_INBOX', 'CF_RULES_UNSORTED']);
  });
});

describe('migration 0003-rules-folders', () => {
  it('creates process/ and application/ and moves no rule', () => {
    const root = tempDir();
    write(join(root, 'collet.kb/rules/.gitkeep'), '');
    write(join(root, 'collet.kb/rules/old.md'), '# Old\n');
    const log: string[] = [];
    migrations.find((m) => m.id === '0003-rules-folders')!.up({ root, log: (m) => log.push(m) });
    expect(existsSync(join(root, 'collet.kb/rules/process/.gitkeep'))).toBe(true);
    expect(existsSync(join(root, 'collet.kb/rules/application/.gitkeep'))).toBe(true);
    expect(existsSync(join(root, 'collet.kb/rules/.gitkeep'))).toBe(false);
    expect(read(join(root, 'collet.kb/rules/old.md'))).toBe('# Old\n');
    expect(log).toEqual(['created collet.kb/rules/process/', 'created collet.kb/rules/application/']);
    expect(codes(checkRules(root))).toEqual(['CF_RULES_UNSORTED']);
  });
});

describe('tasks file', () => {
  const tasks = (root: string, id: unknown) => write(join(root, 'colletframe.tasks.json'), JSON.stringify({ tasksVersion: 1, id }));

  it('is optional: a missing file is not a problem', () => {
    expect(checkTasks(tempDir())).toEqual([]);
  });

  it('accepts every preset, a free pattern and any custom text, including ones that can repeat', () => {
    const root = tempDir();
    for (const id of [
      { pattern: '{key}-{number}-{slug}', key: 'CF', number: { padding: 0 }, fromTracker: 'keep' },
      { pattern: '{key}-{number}', key: 'CF', number: { padding: 3 } },
      { pattern: '{date}-{slug}' },
      { pattern: null },
      { pattern: 'US {key}', key: 'X', fromTracker: 'own' },
      { pattern: '{date}' },
    ]) {
      tasks(root, id);
      expect(checkTasks(root), JSON.stringify(id)).toEqual([]);
    }
  });

  it('reports what task.new could not follow', () => {
    const root = tempDir();
    write(join(root, 'colletframe.tasks.json'), '{ nope');
    expect(codes(checkTasks(root))).toEqual(['CF_TASKS_INVALID']);
    for (const id of [
      { pattern: '{key}-{ticket}', key: 'CF' },
      { pattern: '{key}-{number}' },
      { pattern: 7 },
      { pattern: '' },
      { pattern: '{slug}', number: { padding: -1 } },
      { pattern: '{slug}', fromTracker: 'sometimes' },
    ]) {
      tasks(root, id);
      expect(codes(checkTasks(root)), JSON.stringify(id)).toEqual(['CF_TASKS_INVALID']);
    }
  });
});

describe('migration 0002-feature-workspace-layout', () => {
  it('moves knowledge and tasks, drops empty targets/ and ignores per-developer files', () => {
    const root = tempDir();
    for (const dir of ['targets', 'conventions', 'knowledge', 'tasks', 'overrides']) write(join(root, dir, '.gitkeep'), '');
    write(join(root, 'knowledge/product.md'), '# Product\n');
    mkdirSync(join(root, 'tasks/BILL-1'));
    write(join(root, 'tasks/BILL-1/manifest.json'), '{}');
    write(join(root, '.gitignore'), '# Local copies of target repositories (ColletFrame)\nrepos/\n');

    const log: string[] = [];
    migrations.find((m) => m.id === '0002-feature-workspace-layout')!.up({ root, log: (m) => log.push(m) });

    expect(read(join(root, 'collet.kb/knowledge/product.md'))).toBe('# Product\n');
    expect(existsSync(join(root, 'tasks/active/BILL-1/manifest.json'))).toBe(true);
    for (const dir of ['collet.kb/rules', 'tasks/archive', 'conventions', 'overrides']) expect(existsSync(join(root, dir))).toBe(true);
    expect(existsSync(join(root, 'knowledge'))).toBe(false);
    expect(existsSync(join(root, 'targets'))).toBe(false);
    expect(read(join(root, '.gitignore'))).toContain('repos/\n# Per-developer ColletFrame files (never committed)\ncolletframe.targets.json\ncolletframe.git.json\n');
    expect(log).toContain('moved knowledge/product.md to collet.kb/knowledge/product.md');
  });

  it('keeps a targets/ folder that has content and says what to do', () => {
    const root = tempDir();
    mkdirSync(join(root, 'targets'));
    write(join(root, 'targets/api.json'), '{}');
    const log: string[] = [];
    migrations.find((m) => m.id === '0002-feature-workspace-layout')!.up({ root, log: (m) => log.push(m) });
    expect(existsSync(join(root, 'targets/api.json'))).toBe(true);
    expect(log.some((line) => line.includes('target.add'))).toBe(true);
  });
});
