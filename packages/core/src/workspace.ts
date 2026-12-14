import { installedSkills, resolveWorkflows, workflowFiles } from './workflows.js';
import { existsSync, mkdirSync } from 'node:fs';
import { CONFIG_FILE, INSTRUCTIONS_OVERRIDE, LOCK_FILE, OVERRIDES_SKILLS_DIR, PROJECT_DIRS, type Channel } from './constants.js';
import { defaultConfig, readConfig, writeConfig, type WorkspaceConfig } from './config.js';
import { ColletError } from './errors.js';
import { parseFrontmatter } from './frontmatter.js';
import { readText, removeFile, resolveIn, sha256, writeText } from './fs-utils.js';
import { ensureGitignore, missingIgnores } from './gitignore.js';
import { attributesState, ensureAttributes, GITATTRIBUTES_FILE } from './gitattributes.js';
import { emptyLock, readLock, writeLock, type Lock } from './lock.js';
import type { GeneratedFile, ModelTier, Problem, Release, Skill } from './model.js';
import { expandAgents } from './agents.js';
import { checkRoles, expandRoles, installedRoles } from './roles.js';
import { checkGitPolicy, checkKnowledge, checkModels, checkDesignKit, checkProductMap, checkRules, checkTargets, checkTasks } from './project-files.js';

/**
 * State of one framework-owned file:
 * - `ok` — matches the lock and the current release;
 * - `outdated` — matches the lock, but the release renders it differently (run sync);
 * - `new` — the release adds it and nothing is on disk yet;
 * - `removed` — tracked, but the release no longer ships it;
 * - `missing` — tracked, but deleted from disk;
 * - `modified` — edited by hand since it was generated;
 * - `foreign` — the release wants the path, but an untracked file is already there.
 */
export type FileState = 'ok' | 'outdated' | 'new' | 'removed' | 'missing' | 'modified' | 'foreign';

export interface FileStatus {
  path: string;
  state: FileState;
}

export interface SyncReport {
  version: string;
  written: string[];
  deleted: string[];
  unchanged: string[];
  migrationsApplied: string[];
}

const TIERS: readonly ModelTier[] = ['fast', 'balanced', 'deep'];

/** Applies project overrides: `overrides/skills/<id>/SKILL.md` replaces the shipped skill. */
export function applyOverrides(root: string, skills: Skill[]): Skill[] {
  return skills.map((skill) => {
    const text = readText(resolveIn(root, `${OVERRIDES_SKILLS_DIR}/${skill.id}/SKILL.md`));
    if (text === undefined) return skill;
    const { data, body } = parseFrontmatter(text);
    const tier = data.tier && (TIERS as readonly string[]).includes(data.tier) ? (data.tier as ModelTier) : skill.tier;
    return {
      ...skill,
      title: data.title ?? skill.title,
      description: data.description ?? skill.description,
      tier,
      body,
      source: 'override',
    };
  });
}

/** Renders every framework-owned file the workspace should contain for this release. */
export function renderWorkspaceFiles(root: string, config: WorkspaceConfig, release: Release): GeneratedFile[] {
  // Hand-overs to delegated agents are written as {{agent <id>}} and carry the same instruction everywhere.
  // Questions to a role are written as {{role <id>}} and carry the same instruction everywhere.
  const roles = installedRoles(release, config);
  const skills = applyOverrides(root, installedSkills(release, config)).map((skill) => ({
    ...skill,
    body: expandRoles(expandAgents(skill.body, `skill ${skill.id}`), `skill ${skill.id}`, roles),
  }));
  const projectInstructions = readText(resolveIn(root, INSTRUCTIONS_OVERRIDE));
  const context = projectInstructions === undefined ? {} : { projectInstructions };
  const files = new Map<string, string>();
  for (const agent of config.agents) {
    const driver = release.drivers.find((d) => d.id === agent);
    if (!driver) {
      throw new ColletError('CF_UNKNOWN_AGENT', `No driver for agent "${agent}" in ColletFrame ${release.version}`, {
        hint: `Available agents: ${release.drivers.map((d) => d.id).join(', ')}. Fix "agents" in ${CONFIG_FILE}.`,
      });
    }
    for (const file of driver.render(skills, context)) files.set(file.path, file.content);
  }
  for (const file of workflowFiles(release, config)) files.set(file.path, file.content);
  return [...files].map(([path, content]) => ({ path, content })).sort((a, b) => a.path.localeCompare(b.path));
}

/** The `.gitattributes` patterns of the generated files of the workspace's agents. */
export function attributePatterns(release: Release, agents: string[]): string[] {
  return agents.flatMap((agent) => release.drivers.find((d) => d.id === agent)?.generatedPatterns ?? []);
}

/** The `.gitignore` entries of the per-developer files of the workspace's agents. */
export function agentIgnores(release: Release, agents: string[]): string[] {
  return agents.flatMap((agent) => release.drivers.find((d) => d.id === agent)?.localIgnores ?? []);
}

/** A workspace is set up for exactly one agent; checks that `id` is one this release ships. */
function requireDriver(release: Release, agents: string[]): void {
  const known = release.drivers.map((d) => d.id);
  if (agents.length !== 1) {
    throw new ColletError('CF_ONE_AGENT', `A workspace is set up for exactly one agent, got ${agents.length === 0 ? 'none' : agents.join(', ')}`, {
      hint: `Give one agent: ${known.join(' or ')}. To change it later, run \`npx @colletframe/cli agent set <id>\`.`,
    });
  }
  if (!known.includes(agents[0]!)) {
    throw new ColletError('CF_UNKNOWN_AGENT', `Unknown agent "${agents[0]}"`, { hint: `Available agents: ${known.join(', ')}.` });
  }
}

/** Compares disk, lock and (optionally) the desired release output. */
export function fileStatuses(root: string, lock: Lock, desired?: GeneratedFile[]): FileStatus[] {
  const want = new Map(desired?.map((f) => [f.path, sha256(f.content)]));
  const paths = new Set([...Object.keys(lock.files), ...want.keys()]);
  const result: FileStatus[] = [];
  for (const path of [...paths].sort()) {
    const locked = lock.files[path];
    const text = readText(resolveIn(root, path));
    const onDisk = text === undefined ? undefined : sha256(text);
    const wanted = want.get(path);
    let state: FileState;
    if (!locked) state = onDisk === undefined ? 'new' : onDisk === wanted ? 'ok' : 'foreign';
    else if (onDisk === undefined) state = 'missing';
    else if (onDisk !== locked.sha256) state = desired && onDisk === wanted ? 'ok' : 'modified';
    else if (!desired) state = 'ok';
    else if (wanted === undefined) state = 'removed';
    else state = wanted === locked.sha256 ? 'ok' : 'outdated';
    result.push({ path, state });
  }
  return result;
}

function pendingMigrations(lock: Lock, release: Release): string[] {
  const applied = new Set(lock.migrations);
  return release.migrations.filter((m) => !applied.has(m.id)).map((m) => m.id);
}

/**
 * Brings framework-owned files and project data to `release`:
 * runs pending migrations, regenerates driver output, updates the lock.
 * Hand-edited framework files are never overwritten silently.
 */
export function syncWorkspace(
  root: string,
  release: Release,
  options: { force?: boolean; log?: (message: string) => void } = {},
): SyncReport {
  const log = options.log ?? (() => {});
  const config = readConfig(root);
  const lock = readLock(root);

  let desired = renderWorkspaceFiles(root, config, release);
  let statuses = fileStatuses(root, lock, desired);
  const conflicts = statuses.filter((s) => s.state === 'modified' || s.state === 'foreign');
  if (conflicts.length > 0 && !options.force) {
    throw new ColletError('CF_CONFLICT', `${conflicts.length} framework file(s) were changed by hand`, {
      hint:
        `Move skill changes to ${OVERRIDES_SKILLS_DIR}/<skill-id>/SKILL.md and additions to the agent instructions file ` +
        `to ${INSTRUCTIONS_OVERRIDE}, restore the files from git, or run again with --force to discard them.`,
      details: conflicts,
    });
  }

  const migrationsApplied: string[] = [];
  for (const id of pendingMigrations(lock, release)) {
    const migration = release.migrations.find((m) => m.id === id)!;
    migration.up({ root, log });
    lock.migrations.push(id);
    migrationsApplied.push(id);
  }
  if (migrationsApplied.length > 0) {
    // Migrations may move project data the output depends on (e.g. overrides).
    desired = renderWorkspaceFiles(root, readConfig(root), release);
    statuses = fileStatuses(root, lock, desired);
  }

  const written: string[] = [];
  const deleted: string[] = [];
  const unchanged: string[] = [];
  const byPath = new Map(desired.map((f) => [f.path, f.content]));
  for (const { path, state } of statuses) {
    const content = byPath.get(path);
    if (content === undefined) {
      removeFile(resolveIn(root, path));
      deleted.push(path);
    } else if (state === 'ok') {
      unchanged.push(path);
    } else {
      writeText(resolveIn(root, path), content);
      written.push(path);
    }
  }

  // Git keeps the generated files with LF on every machine, so a fresh clone matches the lock.
  const agents = readConfig(root).agents;
  if (ensureAttributes(root, attributePatterns(release, agents))) {
    log(`updated the ColletFrame block in ${GITATTRIBUTES_FILE}`);
  }
  for (const entry of ensureGitignore(root, agentIgnores(release, agents))) log(`added ${entry} to .gitignore`);

  lock.colletframe = release.version;
  lock.files = Object.fromEntries(desired.map((f) => [f.path, { owner: 'framework' as const, sha256: sha256(f.content) }]));
  writeLock(root, lock);
  return { version: release.version, written, deleted, unchanged, migrationsApplied };
}

/** Creates a workspace in `root` and installs `release` into it. */
export function initWorkspace(
  root: string,
  release: Release,
  options: { agents: string[]; channel: Channel; workflows?: string[] },
): SyncReport {
  if (existsSync(resolveIn(root, LOCK_FILE)) || existsSync(resolveIn(root, CONFIG_FILE))) {
    throw new ColletError('CF_ALREADY_INITIALIZED', `${root} is already a ColletFrame workspace`, {
      hint: 'Use `npx @colletframe/cli status` to inspect it or `npx @colletframe/cli update` to change the version.',
    });
  }
  requireDriver(release, options.agents);

  const config = defaultConfig(options.agents, options.channel, options.workflows ?? []);
  resolveWorkflows(release, config.workflows ?? []);

  mkdirSync(root, { recursive: true });
  for (const dir of PROJECT_DIRS) {
    const keep = resolveIn(root, `${dir}/.gitkeep`);
    if (!existsSync(keep)) writeText(keep, '');
  }
  ensureGitignore(root, agentIgnores(release, options.agents));
  writeConfig(root, config);

  // A fresh workspace is already in the current format: nothing to migrate.
  const lock = emptyLock(release.version);
  lock.migrations = release.migrations.map((m) => m.id);
  writeLock(root, lock);
  return syncWorkspace(root, release);
}

export interface AgentSwitchReport extends SyncReport {
  from: string[];
  to: string;
}

/**
 * Switches a workspace to another agent: removes the generated files of the old agent and
 * generates those of the new one. Nothing else changes: skills' content, overrides, conventions,
 * rules, the product map and tasks stay as they are. Hand-edited framework files stop the switch.
 */
export function setAgent(root: string, release: Release, agent: string, options: { log?: (message: string) => void } = {}): AgentSwitchReport {
  requireDriver(release, [agent]);
  const config = readConfig(root);
  const from = config.agents;
  const next = { ...config, agents: [agent] };
  const conflicts = fileStatuses(root, readLock(root), renderWorkspaceFiles(root, next, release)).filter(
    (s) => s.state === 'modified' || s.state === 'foreign',
  );
  if (conflicts.length > 0) {
    throw new ColletError('CF_CONFLICT', `${conflicts.length} framework file(s) were changed by hand`, {
      hint: `Move the changes to ${OVERRIDES_SKILLS_DIR}/<skill-id>/SKILL.md or ${INSTRUCTIONS_OVERRIDE}, restore the files from git, then switch again.`,
      details: conflicts,
    });
  }
  writeConfig(root, next);
  return { ...syncWorkspace(root, release, options.log ? { log: options.log } : {}), from, to: agent };
}

export interface WorkspaceStatus {
  root: string;
  pinned: string;
  running: string;
  channel: Channel;
  agents: string[];
  files: FileStatus[];
  pendingMigrations: string[];
}

/**
 * Reads the workspace state. Expected file contents are only known when the
 * running version is the pinned one; otherwise files are checked against the lock.
 */
export function inspectWorkspace(root: string, release: Release): WorkspaceStatus {
  const config = readConfig(root);
  const lock = readLock(root);
  const sameVersion = lock.colletframe === release.version;
  const desired = sameVersion ? renderWorkspaceFiles(root, config, release) : undefined;
  return {
    root,
    pinned: lock.colletframe,
    running: release.version,
    channel: config.channel,
    agents: config.agents,
    files: fileStatuses(root, lock, desired),
    pendingMigrations: sameVersion ? pendingMigrations(lock, release) : [],
  };
}

export interface DoctorReport {
  ok: boolean;
  problems: Problem[];
  status?: WorkspaceStatus;
}

/** Checks a workspace and explains how to fix each problem. Never changes anything. */
export function doctorWorkspace(root: string, release: Release): DoctorReport {
  const problems: Problem[] = [];
  let status: WorkspaceStatus;
  try {
    status = inspectWorkspace(root, release);
  } catch (error) {
    if (error instanceof ColletError) {
      problems.push({ severity: 'error', code: error.code, message: error.message, ...(error.hint ? { hint: error.hint } : {}) });
      return { ok: false, problems };
    }
    throw error;
  }

  if (status.pinned !== status.running) {
    problems.push({
      severity: 'error',
      code: 'CF_VERSION_MISMATCH',
      message: `Workspace is pinned to ${status.pinned}, but ColletFrame ${status.running} is running`,
      hint: 'Run commands through `npx @colletframe/cli`, which starts the pinned version automatically.',
    });
  }
  for (const { path, state } of status.files) {
    if (state === 'modified') {
      problems.push({
        severity: 'error',
        code: 'CF_FILE_MODIFIED',
        message: `${path} was edited by hand`,
        hint: `Move the change to ${OVERRIDES_SKILLS_DIR}/<skill-id>/SKILL.md (or ${INSTRUCTIONS_OVERRIDE} for the instructions file), then \`git checkout -- ${path}\`.`,
      });
    } else if (state === 'missing') {
      problems.push({ severity: 'error', code: 'CF_FILE_MISSING', message: `${path} is missing`, hint: 'Run `npx @colletframe/cli sync`.' });
    } else if (state === 'foreign') {
      problems.push({
        severity: 'error',
        code: 'CF_FILE_FOREIGN',
        message: `${path} exists but is not managed by ColletFrame`,
        hint: 'Move or delete the file, then run `npx @colletframe/cli sync`.',
      });
    } else if (state === 'outdated' || state === 'new' || state === 'removed') {
      problems.push({
        severity: 'warning',
        code: 'CF_FILE_OUTDATED',
        message: `${path} does not match ColletFrame ${status.running} (${state})`,
        hint: 'Run `npx @colletframe/cli sync`.',
      });
    }
  }
  if (status.pendingMigrations.length > 0) {
    problems.push({
      severity: 'warning',
      code: 'CF_MIGRATIONS_PENDING',
      message: `Pending migrations: ${status.pendingMigrations.join(', ')}`,
      hint: 'Run `npx @colletframe/cli sync`.',
    });
  }
  const attributes = attributesState(root, attributePatterns(release, status.agents));
  if (attributes !== 'ok') {
    problems.push({
      severity: 'warning',
      code: attributes === 'missing' ? 'CF_GITATTRIBUTES_MISSING' : 'CF_GITATTRIBUTES_CHANGED',
      message:
        attributes === 'missing'
          ? `${GITATTRIBUTES_FILE} has no ColletFrame block: on Windows git may check framework files out with CRLF`
          : `The ColletFrame block in ${GITATTRIBUTES_FILE} was changed`,
      hint: `Run \`npx @colletframe/cli sync\`: it writes the block and keeps the rest of ${GITATTRIBUTES_FILE} as it is.`,
    });
  }
  if (status.agents.length !== 1) {
    problems.push({
      severity: 'error',
      code: 'CF_ONE_AGENT',
      message: `${CONFIG_FILE} lists ${status.agents.length === 0 ? 'no agent' : `${status.agents.length} agents (${status.agents.join(', ')})`}: a workspace is set up for exactly one`,
      hint: 'Run `npx @colletframe/cli agent set <id>` with the agent the team uses; it removes the files of the others.',
    });
  }
  const notIgnored = missingIgnores(root, agentIgnores(release, status.agents));
  if (notIgnored.length > 0) {
    problems.push({
      severity: 'warning',
      code: 'CF_LOCAL_FILES_NOT_IGNORED',
      message: `Not in .gitignore: ${notIgnored.join(', ')}`,
      hint: 'Add them to .gitignore: they belong to one developer and must not be committed.',
    });
  }
  problems.push(...checkTargets(root), ...checkProductMap(root), ...checkDesignKit(root), ...checkGitPolicy(root), ...checkKnowledge(root), ...checkTasks(root), ...checkRules(root), ...checkModels(root), ...checkRoles(release, readConfig(root)));
  return { ok: !problems.some((p) => p.severity === 'error'), problems, status };
}
