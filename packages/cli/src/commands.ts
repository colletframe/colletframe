import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
  CHANNELS,
  ColletError,
  LOCK_FILE,
  checkForUpdate,
  compareVersions,
  doctorWorkspace,
  fetchDistTags,
  findWorkspaceRoot,
  initWorkspace,
  inspectWorkspace,
  isMajorUpgrade,
  isValidVersion,
  parseVersion,
  readConfig,
  readLock,
  resolveWorkflows,
  writeConfig,
  readText,
  resolveIn,
  syncWorkspace,
  setAgent,
  writeLock,
  writeText,
  type Channel,
  type Release,
  type SyncReport,
} from '@colletframe/core';
import { flagBool, flagString, type ParsedArgs } from './args.js';
import { runVersion } from './launcher.js';
import { banner, plain, type Paint } from './brand.js';

/** Whether the folder is inside a git repository: a workspace may have no git, and then nothing offers to commit. */
export function inGitRepository(dir: string): boolean {
  for (let at = resolve(dir); ; at = dirname(at)) {
    if (existsSync(join(at, '.git'))) return true;
    if (dirname(at) === at) return false;
  }
}

/** The closing hint after a change to the workspace's framework files: commit it, only when there is git. */
function commitHint(root: string, text: string): string[] {
  return inGitRepository(root) ? ['', text] : [];
}

export interface Io {
  cwd: string;
  env: NodeJS.ProcessEnv;
  out(text: string): void;
  err(text: string): void;
  /** Whether stdout is a terminal: colour and the banner are shown only there. */
  isTTY?: boolean;
  /** Brand colours for human-readable lines; set by `main`, plain text when colour is off. */
  paint?: Paint;
}

const paintOf = (io: Io): Paint => io.paint ?? plain;

export interface CommandResult {
  exitCode: number;
  /** Machine-readable result, printed as JSON with --json. */
  data: unknown;
  /** Human-readable lines. */
  text: string[];
}

const RELEASES_URL = 'https://github.com/colletframe/colletframe/releases';

/** The workflow `init` installs when none is given. */
export const DEFAULT_WORKFLOW = 'feature';

function requireRoot(io: Io): string {
  const root = findWorkspaceRoot(io.cwd);
  if (!root) {
    throw new ColletError('CF_NOT_WORKSPACE', `No ColletFrame workspace in ${io.cwd} or its parents`, {
      hint: 'Run `npx @colletframe/cli init` in a new, empty repository for the workspace.',
    });
  }
  return root;
}

function syncLines(report: SyncReport, paint: Paint = plain): string[] {
  const lines = [
    `${paint('accent', `ColletFrame ${report.version}`)}: ${report.written.length} file(s) written, ${report.deleted.length} removed, ${report.unchanged.length} unchanged.`,
  ];
  for (const path of report.written) lines.push(`  ${paint('success', '+')} ${path}`);
  for (const path of report.deleted) lines.push(`  ${paint('warning', '-')} ${path}`);
  for (const id of report.migrationsApplied) lines.push(`  ${paint('info', 'migration')} ${id} applied`);
  return lines;
}

export function initCommand(args: ParsedArgs, io: Io, release: Release): CommandResult {
  const root = resolve(io.cwd, flagString(args, 'dir') ?? '.');
  const agents = (args.flags.agent as string[] | undefined) ?? ['claude-code'];
  const defaultChannel: Channel = (parseVersion(release.version)?.prerelease.length ?? 0) > 0 ? 'beta' : 'latest';
  const channel = (flagString(args, 'channel') ?? defaultChannel) as Channel;
  if (!(CHANNELS as readonly string[]).includes(channel)) {
    throw new ColletError('CF_USAGE', `Unknown channel "${channel}"`, { hint: `Use one of: ${CHANNELS.join(', ')}.` });
  }
  const workflows = (args.flags.workflow as string[] | undefined) ?? [DEFAULT_WORKFLOW];
  const report = initWorkspace(root, release, { agents, channel, workflows });
  const paint = paintOf(io);
  // The CLI greets the user when it creates a workspace: the banner, only in a terminal.
  const greeting = io.isTTY ? [...banner(release.version, paint), ''] : [];
  return {
    exitCode: 0,
    data: { root, agents, workflows, channel, ...report },
    text: [
      ...greeting,
      `${paint('success', 'Created')} a ColletFrame workspace in ${root}.`,
      ...syncLines(report, paint),
      '',
      `${paint('accent', 'Next:')} ${inGitRepository(root) ? 'commit the workspace, then open' : 'open'} your agent here and ask it to set up ColletFrame.`,
    ],
  };
}

export async function statusCommand(_args: ParsedArgs, io: Io, release: Release): Promise<CommandResult> {
  const root = requireRoot(io);
  const status = inspectWorkspace(root, release);
  const config = readConfig(root);
  const update = config.updates.check ? await checkForUpdate(status.pinned, status.channel) : undefined;
  const counts: Record<string, number> = {};
  for (const file of status.files) counts[file.state] = (counts[file.state] ?? 0) + 1;
  const text = [
    `Workspace   ${status.root}`,
    `Version     ${status.pinned}${status.running !== status.pinned ? ` (running ${status.running})` : ''}`,
    `Channel     ${status.channel}`,
    `Agents      ${status.agents.join(', ')}`,
    `Files       ${Object.entries(counts).map(([state, n]) => `${n} ${state}`).join(', ') || 'none'}`,
  ];
  for (const file of status.files.filter((f) => f.state !== 'ok')) text.push(`  ${file.state.padEnd(8)} ${file.path}`);
  if (status.pendingMigrations.length > 0) text.push(`Migrations  pending: ${status.pendingMigrations.join(', ')}`);
  if (update) text.push(`Update      ${update.latest} is available on ${update.channel} — run \`npx @colletframe/cli update\``);
  return { exitCode: 0, data: { ...status, update: update ?? null }, text };
}

export function doctorCommand(_args: ParsedArgs, io: Io, release: Release): CommandResult {
  const root = requireRoot(io);
  const report = doctorWorkspace(root, release);
  const paint = paintOf(io);
  const text = report.problems.length === 0 ? [paint('success', 'Everything is in order.')] : [];
  for (const problem of report.problems) {
    const label = problem.severity === 'error' ? paint('error', 'error') : paint('warning', 'warn ');
    text.push(`${label} ${problem.code}: ${problem.message}`);
    if (problem.hint) text.push(`      ${paint('muted', problem.hint)}`);
  }
  return { exitCode: report.ok ? 0 : 1, data: report, text };
}

export function syncCommand(args: ParsedArgs, io: Io, release: Release): CommandResult {
  const root = requireRoot(io);
  const report = syncWorkspace(root, release, { force: flagBool(args, 'force'), log: (m) => io.err(m) });
  return { exitCode: 0, data: report, text: syncLines(report, paintOf(io)) };
}

/**
 * Plans and applies an update. Without --yes it only prints the plan: the agent
 * shows it to the human and applies it after an explicit approval.
 */
export async function updateCommand(args: ParsedArgs, io: Io, release: Release): Promise<CommandResult> {
  const root = requireRoot(io);
  const config = readConfig(root);
  const lock = readLock(root);
  const current = lock.colletframe;
  const channel = (flagString(args, 'channel') ?? config.channel) as Channel;

  let target = flagString(args, 'to');
  if (target === undefined) {
    const tags = await fetchDistTags();
    target = tags?.[channel];
    if (!target) {
      throw new ColletError('CF_VERSION_NOT_FOUND', `Could not find the ${channel} version of ColletFrame`, {
        hint: 'Check your network or pass the version explicitly: `npx @colletframe/cli update --to <version>`.',
      });
    }
  }
  if (!isValidVersion(target)) throw new ColletError('CF_USAGE', `"${target}" is not a version`, { hint: 'Example: --to 0.2.0' });

  const order = compareVersions(target, current);
  if (order === 0) {
    return { exitCode: 0, data: { current, target, upToDate: true }, text: [`Already on ${current}.`] };
  }
  if (order < 0) {
    throw new ColletError('CF_USAGE', `${target} is older than the installed ${current}`, {
      hint: 'To go back, revert the commit that applied the update (`git revert <commit>`).',
    });
  }
  const major = isMajorUpgrade(current, target);
  const plan = {
    current,
    target,
    channel,
    major,
    changelog: `${RELEASES_URL}`,
    steps: [
      `pin ${target} in ${LOCK_FILE}`,
      `run ColletFrame ${target} sync: apply its migrations and regenerate framework files`,
      'commit the result on a branch and open a pull request; roll back with git revert',
    ],
  };
  const planText = [
    `Update ColletFrame ${current} → ${target}${major ? ' (MAJOR: may change project data formats)' : ''}`,
    `Changelog: ${plan.changelog}`,
    ...plan.steps.map((step, i) => `  ${i + 1}. ${step}`),
  ];
  if (!flagBool(args, 'yes')) {
    const apply = major ? '--yes --allow-major' : '--yes';
    return {
      exitCode: 0,
      data: { applied: false, approvalRequired: true, plan },
      text: [...planText, '', `Nothing changed. Re-run with ${apply} once the update is approved.`],
    };
  }
  if (major && !flagBool(args, 'allow-major')) {
    throw new ColletError('CF_MAJOR_UPDATE', `${current} → ${target} is a major update`, {
      hint: 'Major updates need an explicit human decision. Re-run with --allow-major after the user agreed.',
      details: plan,
    });
  }

  const lockPath = resolveIn(root, LOCK_FILE);
  const previousLock = readText(lockPath)!;
  writeLock(root, { ...lock, colletframe: target });
  try {
    if (target === release.version) {
      syncWorkspace(root, release, { log: (m) => io.err(m) });
    } else {
      // The child's report goes to stderr so that stdout stays one JSON document with --json.
      const code = runVersion(target, ['sync'], root, io.env, { stdoutToStderr: true });
      if (code !== 0) throw new ColletError('CF_DELEGATION_FAILED', `ColletFrame ${target} sync failed (exit ${code})`);
    }
  } catch (error) {
    writeText(lockPath, previousLock);
    throw error;
  }
  return {
    exitCode: 0,
    data: { applied: true, plan },
    text: [...planText, '', `Updated to ${target}.${inGitRepository(root) ? ' Commit the changes on a branch and open a pull request.' : ''}`],
  };
}

/**
 * `workflow list`, `workflow add <name>`, `workflow remove <name>`: changes the workflow packages
 * recorded in colletframe.json and syncs. Like init, it never asks: the agent asks the human first.
 */
export function workflowCommand(args: ParsedArgs, io: Io, release: Release): CommandResult {
  const root = requireRoot(io);
  const config = readConfig(root);
  const installed = config.workflows ?? [];
  const [action = 'list', ...names] = args.positionals;
  const resolved = resolveWorkflows(release, installed).map((w) => w.name);
  const available = release.workflows.map((w) => ({ name: w.name, package: w.package, installed: resolved.includes(w.name), ...(w.partOf ? { partOf: w.partOf } : {}) }));
  if (action === 'list') {
    return {
      exitCode: 0,
      data: { installed, available },
      text: available.length === 0
        ? ['No workflow packages in this version.']
        : available.map((w) => `${w.installed ? '*' : ' '} ${w.name.padEnd(12)} ${w.package}${w.partOf ? ` (comes with ${w.partOf})` : ''}`),
    };
  }
  if ((action !== 'add' && action !== 'remove') || names.length === 0) {
    throw new ColletError('CF_USAGE', 'Usage: workflow list | workflow add <name> | workflow remove <name>', { hint: 'Run `npx @colletframe/cli help`.' });
  }
  const next = action === 'add' ? [...installed, ...names.filter((n) => !installed.includes(n))] : installed.filter((n) => !names.includes(n));
  const missing = action === 'remove' ? names.filter((n) => !installed.includes(n)) : [];
  if (missing.length > 0) {
    throw new ColletError('CF_UNKNOWN_WORKFLOW', `Not installed: ${missing.join(', ')}`, { hint: `Installed workflows: ${installed.join(', ') || 'none'}.` });
  }
  resolveWorkflows(release, next);
  writeConfig(root, { ...config, workflows: next });
  const report = syncWorkspace(root, release, { log: (m) => io.err(m) });
  return {
    exitCode: 0,
    data: { workflows: next, ...report },
    text: [`Workflows: ${next.join(', ') || 'none'}.`, ...syncLines(report), ...commitHint(root, 'Commit the change on a branch and open a pull request.')],
  };
}

/**
 * `agent` shows the workspace's agent and the available ones; `agent set <id>` switches to another
 * agent: the old agent's generated files are removed and the new one's generated, nothing else changes.
 */
export function agentCommand(args: ParsedArgs, io: Io, release: Release): CommandResult {
  const root = requireRoot(io);
  const [action = 'show', id, ...rest] = args.positionals;
  const available = release.drivers.map((d) => ({ id: d.id, title: d.title }));
  if (action === 'show') {
    const agents = readConfig(root).agents;
    return {
      exitCode: 0,
      data: { agents, available },
      text: available.map((d) => `${agents.includes(d.id) ? '*' : ' '} ${d.id.padEnd(12)} ${d.title}`),
    };
  }
  if (action !== 'set' || id === undefined || rest.length > 0) {
    throw new ColletError('CF_USAGE', 'Usage: agent | agent set <id>', { hint: `Agents: ${available.map((d) => d.id).join(', ')}.` });
  }
  const report = setAgent(root, release, id, { log: (m) => io.err(m) });
  return {
    exitCode: 0,
    data: report,
    text: [`Agent: ${id} (was ${report.from.join(', ') || 'none'}).`, ...syncLines(report), ...commitHint(root, 'Commit the change on a branch and open a pull request.')],
  };
}

export const HELP = `ColletFrame — an engineering process for AI-assisted development.

Usage: npx @colletframe/cli <command> [options]

Commands:
  init      Create a workspace here (--dir <path>, --agent claude-code|cursor|copilot, --workflow <name>, --channel latest|beta);
            one agent per workspace, default claude-code; --workflow is repeatable, default feature
  agent     Show the workspace's agent; agent set <id> switches to another one and syncs
  workflow  list | add <name> | remove <name>: change the installed workflow packages and sync
  status    Show the pinned version, file state and available updates
  doctor    Check the workspace and explain how to fix problems
  sync      Regenerate framework files and apply migrations (--force discards hand edits)
  update    Plan an update (--to <version>, --channel); apply with --yes (major: --allow-major)
  version   Print the CLI version

Every command accepts --json. The CLI always runs the version pinned in ${LOCK_FILE}.`;
