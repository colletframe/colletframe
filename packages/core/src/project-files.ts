import { existsSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { APPLICATION_RULES_DIR, GIT_POLICY_FILE, KNOWLEDGE_FILE, PROCESS_RULES_DIR, RULES_DIR, TARGETS_FILE } from './constants.js';
import { readText, resolveIn } from './fs-utils.js';
import type { Problem } from './model.js';

/**
 * Checks of the files the onboarding and git skills write. The CLI never writes
 * them; it only tells the agent what is wrong so the right skill can fix it.
 */

export const TARGET_KINDS = ['frontend', 'backend', 'mobile', 'infra', 'docs', 'other'] as const;
export const GIT_LEVELS = ['allow', 'ask', 'never'] as const;
export const KNOWLEDGE_ADAPTERS = ['atlassian-mcp', 'local-wiki', 'manual'] as const;

export interface Target {
  id: string;
  kind: (typeof TARGET_KINDS)[number];
  path: string;
  conventions?: string;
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
    if (!isObject(entry) || typeof entry.id !== 'string' || typeof entry.path !== 'string' || typeof entry.kind !== 'string') {
      invalid(`targets[${index}] needs string "id", "kind" and "path"`);
      return;
    }
    if (ids.has(entry.id)) invalid(`duplicate target id "${entry.id}"`);
    ids.add(entry.id);
    if (!(TARGET_KINDS as readonly string[]).includes(entry.kind)) {
      invalid(`target "${entry.id}": kind must be one of ${TARGET_KINDS.join(', ')}`);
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

/** Rules must lie in process/ or application/; a rule directly in collet.kb/rules/ has not been sorted yet. */
export function checkRules(root: string): Problem[] {
  const dir = resolveIn(root, RULES_DIR);
  if (!existsSync(dir)) return [];
  const unsorted = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== '.gitkeep')
    .map((entry) => entry.name)
    .sort();
  if (unsorted.length === 0) return [];
  return [
    {
      severity: 'warning',
      code: 'CF_RULES_UNSORTED',
      message: `${unsorted.length} rule(s) lie directly in ${RULES_DIR}/: ${unsorted.join(', ')}`,
      hint:
        `Sort them: for each rule, propose to the human whether it is a process rule (how we work, ${PROCESS_RULES_DIR}/) ` +
        `or an application rule (what the application uses or does, ${APPLICATION_RULES_DIR}/), and move it once the human approves.`,
    },
  ];
}
