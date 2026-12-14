import { existsSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { APPLICATION_RULES_DIR, GIT_POLICY_FILE, KNOWLEDGE_FILE, MODELS_FILE, PROCESS_RULES_DIR, PRODUCT_MAP_FILE, RULES_DIR, TARGETS_FILE, TASKS_FILE } from './constants.js';
import { readText, resolveIn } from './fs-utils.js';
import type { Problem } from './model.js';

/**
 * Checks of the files the onboarding and git skills write. The CLI never writes
 * them; it only tells the agent what is wrong so the right skill can fix it.
 */

export const TARGET_KINDS = ['frontend', 'backend', 'microservice', 'mobile', 'infra', 'docs', 'tool', 'brand', 'video', 'other'] as const;
/** What a `brand` target holds at least when video tasks build from it; the rest of `kit/` is laid out as the designer likes. */
export const DESIGN_KIT_FILES = ['BRAND.md', 'kit/VERSION'] as const;
export const GIT_LEVELS = ['allow', 'ask', 'never'] as const;
export const KNOWLEDGE_ADAPTERS = ['atlassian-mcp', 'local-wiki', 'manual'] as const;
export const TASK_ID_PLACEHOLDERS = ['key', 'number', 'slug', 'date'] as const;
export const FROM_TRACKER = ['keep', 'own'] as const;
export const MODEL_TIERS = ['fast', 'balanced', 'deep'] as const;
/** `legacy`: the old system a task rewrites; the agent only reads it, never branches, commits or opens pull requests there. */
export const TARGET_ROLES = ['legacy'] as const;

export interface Target {
  id: string;
  path: string;
  /** Older targets files carry the kind; it now lives in the product map. */
  kind?: (typeof TARGET_KINDS)[number];
  conventions?: string;
  role?: (typeof TARGET_ROLES)[number];
}

export interface TargetsFile {
  targetsVersion: number;
  targets: Target[];
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);

function readJsonFile(root: string, file: string, problems: Problem[], code: string, hint: string): unknown {
  const text = readText(resolveIn(root, file));
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text);
  } catch (error) {
    problems.push({ severity: 'error', code, message: `${file} is not valid JSON: ${(error as Error).message}`, hint });
    return null;
  }
}

/** Absolute path of a target folder; relative paths are resolved against the workspace. */
export function targetPath(root: string, target: Pick<Target, 'path'>): string {
  return isAbsolute(target.path) ? target.path : resolve(root, target.path);
}

export function checkTargets(root: string): Problem[] {
  const problems: Problem[] = [];
  const fix = 'Ask the agent to fix it with the `target.add` skill.';
  const value = readJsonFile(root, TARGETS_FILE, problems, 'CF_TARGETS_INVALID', fix);
  if (value === undefined) {
    return [
      {
        severity: 'warning',
        code: 'CF_NOT_ONBOARDED',
        message: `${TARGETS_FILE} not found: this workspace has not been onboarded on this machine`,
        hint: 'Ask the agent to run the `onboarding` skill.',
      },
    ];
  }
  if (value === null) return problems;
  const invalid = (message: string) => problems.push({ severity: 'error', code: 'CF_TARGETS_INVALID', message: `${TARGETS_FILE}: ${message}`, hint: fix });
  if (!isObject(value) || typeof value.targetsVersion !== 'number' || !Array.isArray(value.targets)) {
    invalid('expected { "targetsVersion": number, "targets": [...] }');
    return problems;
  }
  if (value.targets.length === 0) {
    problems.push({ severity: 'warning', code: 'CF_NO_TARGETS', message: 'No targets are connected', hint: 'Ask the agent to connect them with the `target.add` skill.' });
  }
  const ids = new Set<string>();
  value.targets.forEach((entry, index) => {
    if (!isObject(entry) || typeof entry.id !== 'string' || typeof entry.path !== 'string') {
      invalid(`targets[${index}] needs string "id" and "path"`);
      return;
    }
    if (ids.has(entry.id)) invalid(`duplicate target id "${entry.id}"`);
    ids.add(entry.id);
    if (entry.kind !== undefined && !(TARGET_KINDS as readonly unknown[]).includes(entry.kind)) {
      invalid(`target "${entry.id}": kind must be one of ${TARGET_KINDS.join(', ')}`);
    }
    if (entry.role !== undefined && !(TARGET_ROLES as readonly unknown[]).includes(entry.role)) {
      invalid(`target "${entry.id}": role must be ${TARGET_ROLES.join(' or ')}, or left out`);
    }
    const path = targetPath(root, entry as unknown as Target);
    if (!existsSync(path) || !statSync(path).isDirectory()) {
      problems.push({
        severity: 'error',
        code: 'CF_TARGET_MISSING',
        message: `Target "${entry.id}": folder ${entry.path} does not exist`,
        hint: 'Clone the repository there, or ask the agent to update the path with the `target.add` skill.',
      });
    }
    if (entry.conventions !== undefined) {
      if (typeof entry.conventions !== 'string') invalid(`target "${entry.id}": "conventions" must be a string`);
      else if (!existsSync(resolveIn(root, `conventions/${entry.conventions}`))) {
        problems.push({
          severity: 'warning',
          code: 'CF_CONVENTIONS_MISSING',
          message: `Target "${entry.id}" uses conventions set "${entry.conventions}", but conventions/${entry.conventions}/ does not exist`,
          hint: 'Ask the agent to run the `conventions.setup` skill.',
        });
      }
    }
  });
  return problems;
}

function checkLevels(value: unknown, where: string, invalid: (message: string) => void): void {
  if (value === undefined) return;
  if (!isObject(value)) return invalid(`${where} must be an object`);
  for (const [action, level] of Object.entries(value)) {
    if (!(GIT_LEVELS as readonly unknown[]).includes(level)) invalid(`${where}.${action} must be one of ${GIT_LEVELS.join(', ')}`);
  }
}

export function checkGitPolicy(root: string): Problem[] {
  const problems: Problem[] = [];
  const fix = 'Ask the agent to fix it with the `git.setup` skill.';
  const value = readJsonFile(root, GIT_POLICY_FILE, problems, 'CF_GIT_POLICY_INVALID', fix);
  if (value === undefined || value === null) return problems;
  const invalid = (message: string) => {
    problems.push({ severity: 'error', code: 'CF_GIT_POLICY_INVALID', message: `${GIT_POLICY_FILE}: ${message}`, hint: fix });
  };
  if (!isObject(value) || typeof value.gitVersion !== 'number') {
    invalid('expected an object with a numeric "gitVersion"');
    return problems;
  }
  if (value.defaults !== undefined) {
    if (!isObject(value.defaults)) invalid('"defaults" must be an object');
    else checkLevels(value.defaults.actions, 'defaults.actions', invalid);
  }
  if (value.targets !== undefined) {
    if (!isObject(value.targets)) invalid('"targets" must be an object keyed by target id');
    else {
      for (const [id, entry] of Object.entries(value.targets)) {
        if (!isObject(entry)) invalid(`targets.${id} must be an object`);
        else checkLevels(entry.actions, `targets.${id}.actions`, invalid);
      }
    }
  }
  return problems;
}

export interface ProductMapSection {
  id: string;
  kind?: string;
}

/** The target sections of the product map: every `## <id>` heading with a `Kind:` line under it. Other sections, such as an overview, are not targets. */
export function readProductMap(root: string): ProductMapSection[] | undefined {
  const text = readText(resolveIn(root, PRODUCT_MAP_FILE));
  if (text === undefined) return undefined;
  const sections: ProductMapSection[] = [];
  for (const line of text.split(/\r?\n/)) {
    const heading = /^## +`?([^\s`]+)`?\s*$/.exec(line);
    if (heading) {
      sections.push({ id: heading[1]! });
      continue;
    }
    const kind = /^Kind: +`?([^\s`]+)`?/.exec(line);
    const current = sections[sections.length - 1];
    if (kind && current && current.kind === undefined) current.kind = kind[1];
  }
  return sections.filter((s) => s.kind !== undefined);
}

/**
 * The product map describes the targets; the targets file only says where each one is on this machine.
 * Every connected target needs a section in the map, and every section names a target this developer can connect.
 */
export function checkProductMap(root: string): Problem[] {
  const targetsText = readText(resolveIn(root, TARGETS_FILE));
  if (targetsText === undefined) return [];
  let ids: string[];
  try {
    const value: unknown = JSON.parse(targetsText);
    if (!isObject(value) || !Array.isArray(value.targets)) return [];
    ids = value.targets.filter((t): t is Json => isObject(t) && typeof t.id === 'string').map((t) => t.id as string);
  } catch {
    return [];
  }
  const fix = 'Ask the agent to fix it with the `target.add` skill.';
  const sections = readProductMap(root);
  if (sections === undefined) {
    if (ids.length === 0) return [];
    return [{ severity: 'warning', code: 'CF_PRODUCT_MAP_MISSING', message: `${PRODUCT_MAP_FILE} not found: the targets have no descriptions`, hint: fix }];
  }
  const problems: Problem[] = [];
  const mapped = new Set(sections.map((s) => s.id));
  for (const id of ids) {
    if (!mapped.has(id)) {
      problems.push({ severity: 'warning', code: 'CF_MAP_TARGET_MISSING', message: `Target "${id}" has no section in ${PRODUCT_MAP_FILE}`, hint: fix });
    }
  }
  const connected = new Set(ids);
  for (const section of sections) {
    if (!connected.has(section.id)) {
      problems.push({
        severity: 'warning',
        code: 'CF_MAP_TARGET_UNCONNECTED',
        message: `${PRODUCT_MAP_FILE} describes "${section.id}", which is not connected in ${TARGETS_FILE}`,
        hint: 'Clone it and connect it with the `target.add` skill, or remove its section if the product no longer has it.',
      });
    }
    if (!(TARGET_KINDS as readonly unknown[]).includes(section.kind)) {
      problems.push({
        severity: 'warning',
        code: 'CF_PRODUCT_MAP_INVALID',
        message: `${PRODUCT_MAP_FILE}, section "${section.id}": "Kind:" must be one of ${TARGET_KINDS.join(', ')}`,
        hint: fix,
      });
    }
  }
  return problems;
}

/**
 * A workspace with a `video` target builds from the designer's `brand` targets: each must hold `BRAND.md` and `kit/VERSION`,
 * the minimum the video stages rely on. Video tasks only read a brand target, so the designer has to add what is missing.
 */
export function checkDesignKit(root: string): Problem[] {
  const sections = readProductMap(root);
  if (sections === undefined || !sections.some((s) => s.kind === 'video')) return [];
  const targetsText = readText(resolveIn(root, TARGETS_FILE));
  if (targetsText === undefined) return [];
  let targets: Target[];
  try {
    const value: unknown = JSON.parse(targetsText);
    if (!isObject(value) || !Array.isArray(value.targets)) return [];
    targets = value.targets.filter((t): t is Target => isObject(t) && typeof t.id === 'string' && typeof t.path === 'string');
  } catch {
    return [];
  }
  const problems: Problem[] = [];
  for (const section of sections.filter((s) => s.kind === 'brand')) {
    const target = targets.find((t) => t.id === section.id);
    if (!target || !existsSync(targetPath(root, target))) continue;
    const missing = DESIGN_KIT_FILES.filter((file) => !existsSync(resolve(targetPath(root, target), file)));
    if (missing.length > 0) {
      problems.push({
        severity: 'warning',
        code: 'CF_DESIGN_KIT_INCOMPLETE',
        message: `The design target "${section.id}" lacks ${missing.join(' and ')}: video tasks build from it`,
        hint: 'Ask the designer to add them: BRAND.md holds the brand rules, kit/VERSION the kit version. Video tasks only read the design target.',
      });
    }
  }
  return problems;
}

export function checkKnowledge(root: string): Problem[] {
  const problems: Problem[] = [];
  const fix = 'Ask the agent to fix it with the `knowledge.setup` skill.';
  const value = readJsonFile(root, KNOWLEDGE_FILE, problems, 'CF_KNOWLEDGE_INVALID', fix);
  if (value === undefined || value === null) return problems;
  const invalid = (message: string) => {
    problems.push({ severity: 'error', code: 'CF_KNOWLEDGE_INVALID', message: `${KNOWLEDGE_FILE}: ${message}`, hint: fix });
  };
  if (!isObject(value) || typeof value.knowledgeVersion !== 'number' || !isObject(value.source)) {
    invalid('expected { "knowledgeVersion": number, "source": { "adapter": ... } }');
    return problems;
  }
  const { adapter, path } = value.source;
  if (!(KNOWLEDGE_ADAPTERS as readonly unknown[]).includes(adapter)) {
    invalid(`source.adapter must be one of ${KNOWLEDGE_ADAPTERS.join(', ')}`);
  } else if (adapter === 'local-wiki') {
    const wiki = typeof path === 'string' ? path : 'wiki';
    if (!existsSync(resolveIn(root, wiki))) {
      problems.push({ severity: 'error', code: 'CF_WIKI_MISSING', message: `Local wiki folder ${wiki}/ does not exist`, hint: fix });
    }
  }
  return problems;
}

/**
 * Rules must lie in process/ or application/; a rule directly in collet.kb/rules/ has not been sorted yet.
 * The old inbox is gone: proposals left in it are learned from with update-kb.point.
 */
export function checkRules(root: string): Problem[] {
  const dir = resolveIn(root, RULES_DIR);
  if (!existsSync(dir)) return [];
  const problems: Problem[] = [];
  const inbox = resolveIn(root, `${RULES_DIR}/inbox`);
  const left = existsSync(inbox)
    ? readdirSync(inbox, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== '.gitkeep')
        .map((entry) => entry.name)
        .sort()
    : [];
  if (left.length > 0) {
    problems.push({
      severity: 'warning',
      code: 'CF_RULES_INBOX',
      message: `${left.length} proposal(s) left in ${RULES_DIR}/inbox/, which is no longer used: ${left.join(', ')}`,
      hint: 'Run the `update-kb.point` skill on each proposal; once the human has decided, delete it from the inbox.',
    });
  }
  const unsorted = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== '.gitkeep')
    .map((entry) => entry.name)
    .sort();
  if (unsorted.length > 0) {
    problems.push({
      severity: 'warning',
      code: 'CF_RULES_UNSORTED',
      message: `${unsorted.length} rule(s) lie directly in ${RULES_DIR}/: ${unsorted.join(', ')}`,
      hint:
        `Sort them: for each rule, propose to the human whether it is a process rule (how we work, ${PROCESS_RULES_DIR}/) ` +
        `or an application rule (what the application uses or does, ${APPLICATION_RULES_DIR}/), and move it once the human approves.`,
    });
  }
  return problems;
}

/**
 * Checks `colletframe.tasks.json` against its schema when it exists. How tasks are named is
 * the team's choice: a missing file is not a problem, and task names are never judged.
 */
export function checkTasks(root: string): Problem[] {
  const problems: Problem[] = [];
  const fix = 'Ask the agent to fix it with the `tasks.setup` skill.';
  const value = readJsonFile(root, TASKS_FILE, problems, 'CF_TASKS_INVALID', fix);
  if (value === undefined || value === null) return problems;
  const invalid = (message: string) => {
    problems.push({ severity: 'error', code: 'CF_TASKS_INVALID', message: `${TASKS_FILE}: ${message}`, hint: fix });
  };
  if (!isObject(value) || typeof value.tasksVersion !== 'number' || !isObject(value.id)) {
    invalid('expected { "tasksVersion": number, "id": { "pattern": ... } }');
    return problems;
  }
  const { pattern, key, number, fromTracker } = value.id;
  if (pattern !== null && typeof pattern !== 'string') invalid('id.pattern must be a string or null');
  else if (typeof pattern === 'string') {
    if (pattern.trim() === '') invalid('id.pattern must not be empty; use null to name every task by hand');
    for (const [, name] of pattern.matchAll(/\{([^}]*)\}/g)) {
      if (!(TASK_ID_PLACEHOLDERS as readonly string[]).includes(name!)) {
        invalid(`id.pattern has an unknown placeholder {${name}}; use ${TASK_ID_PLACEHOLDERS.map((p) => `{${p}}`).join(', ')}`);
      }
    }
    if (pattern.includes('{key}') && key === undefined) invalid('id.key is needed because id.pattern uses {key}');
  }
  if (key !== undefined && typeof key !== 'string') invalid('id.key must be a string');
  if (number !== undefined) {
    const padding = isObject(number) ? number.padding : undefined;
    if (!isObject(number) || (padding !== undefined && !(Number.isInteger(padding) && (padding as number) >= 0))) {
      invalid('id.number must be { "padding": <whole number, 0 or more> }');
    }
  }
  if (fromTracker !== undefined && !(FROM_TRACKER as readonly unknown[]).includes(fromTracker)) {
    invalid(`id.fromTracker must be one of ${FROM_TRACKER.join(', ')}`);
  }
  return problems;
}

/**
 * Checks `colletframe.models.json`: which model each tier means for each agent driver, and the tier of
 * each delegated agent. Only the shape is checked: model names are free text per driver.
 */
export function checkModels(root: string): Problem[] {
  const fix = 'Ask the agent to run the `models.setup` skill.';
  if (!existsSync(resolveIn(root, MODELS_FILE))) {
    // Before onboarding, CF_NOT_ONBOARDED already sends the agent to onboarding, which runs models.setup.
    if (!existsSync(resolveIn(root, TARGETS_FILE))) return [];
    return [
      {
        severity: 'warning',
        code: 'CF_MODELS_MISSING',
        message: `${MODELS_FILE} does not exist: delegated agents do not know which model to run on`,
        hint: fix,
      },
    ];
  }
  const problems: Problem[] = [];
  const value = readJsonFile(root, MODELS_FILE, problems, 'CF_MODELS_INVALID', fix);
  if (value === undefined || value === null) return problems;
  const invalid = (message: string) => {
    problems.push({ severity: 'error', code: 'CF_MODELS_INVALID', message: `${MODELS_FILE}: ${message}`, hint: fix });
  };
  if (!isObject(value) || typeof value.modelsVersion !== 'number' || !isObject(value.tiers)) {
    invalid('expected { "modelsVersion": number, "tiers": { ... }, "agents": { ... } }');
    return problems;
  }
  for (const [tier, models] of Object.entries(value.tiers)) {
    if (!(MODEL_TIERS as readonly string[]).includes(tier)) invalid(`tiers.${tier}: unknown tier; use ${MODEL_TIERS.join(', ')}`);
    else if (!isObject(models) || Object.values(models).some((model) => typeof model !== 'string' || model.trim() === '')) {
      invalid(`tiers.${tier} must map each agent driver to a model name, e.g. { "claude-code": "sonnet" }`);
    }
  }
  if (value.agents !== undefined) {
    if (!isObject(value.agents)) invalid('agents must map each agent id to a tier');
    else {
      for (const [agent, tier] of Object.entries(value.agents)) {
        if (!(MODEL_TIERS as readonly unknown[]).includes(tier)) invalid(`agents["${agent}"] must be one of ${MODEL_TIERS.join(', ')}`);
        else if (!isObject(value.tiers[tier as string])) invalid(`agents["${agent}"] uses tier ${String(tier)}, which tiers does not define`);
      }
    }
  }
  return problems;
}
