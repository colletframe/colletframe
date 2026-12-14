import type { WorkspaceConfig } from './config.js';
import { CONFIG_FILE } from './constants.js';
import { ColletError } from './errors.js';
import type { Problem, Release, WorkflowRole } from './model.js';
import { resolveWorkflows } from './workflows.js';

/** How a role is reached. `person` always works; `session` only in Claude Code. */
export const ROLE_ADAPTERS = ['person', 'subagent', 'session'] as const;
export type RoleAdapter = (typeof ROLE_ADAPTERS)[number];

/** The adapter chosen for one role in `colletframe.json`. */
export interface RoleSetting {
  adapter: RoleAdapter;
  /** The neighbour session that answers, for the `session` adapter. */
  session?: string;
}

/** Where `sync` puts the roles of the installed workflows, for the `roles.setup` skill. */
export const ROLES_FILE = '.colletframe/roles.json';

/** `{{role <id>}}` in a skill marks a place that asks a role a question. */
export const ROLE_MARKER = /\{\{role ([a-z0-9.-]+)\}\}/g;

/** A role of the installed workflows, with the workflows that declare it. */
export interface InstalledRole extends WorkflowRole {
  workflows: string[];
}

/** The roles the installed workflows declare, each once, in the order they are resolved. */
export function installedRoles(release: Release, config: WorkspaceConfig): InstalledRole[] {
  const roles: InstalledRole[] = [];
  for (const workflow of resolveWorkflows(release, config.workflows ?? [])) {
    for (const role of workflow.roles ?? []) {
      const known = roles.find((r) => r.id === role.id);
      if (known) {
        if (!known.workflows.includes(workflow.name)) known.workflows.push(workflow.name);
      } else {
        roles.push({ ...role, workflows: [workflow.name] });
      }
    }
  }
  return roles;
}

/** The file name of the agent definition of a role with the `subagent` adapter, without the folder. */
export function roleAgentName(id: string): string {
  return `colletframe-role-${id.replace(/\./g, '-')}`;
}

/** The instruction every question to a role carries, in the same words everywhere. A skill never names an adapter. */
export function roleText(role: WorkflowRole): string {
  const agent = roleAgentName(role.id);
  return (
    `Ask the role \`${role.id}\` (${role.title}). Read \`roles["${role.id}"]\` in \`${CONFIG_FILE}\`; with no entry, the adapter is \`person\`. ` +
    `With \`person\`: write the question into the file this step names in the task folder, show it, and ask the human to pass it to the ${role.title}; wait until they bring the answer back. ` +
    `With \`subagent\`: start the agent \`${agent}\` (in Claude Code from \`.claude/agents/\`, in Cursor from \`.cursor/agents/\`, in GitHub Copilot from \`.github/agents/${agent}.agent.md\`; the \`roles.setup\` skill writes it) with the question and what it needs, and take its answer in this turn; if it cannot be started, use \`person\`. ` +
    `With \`session\` (Claude Code only): send the question to the session named in \`roles["${role.id}"].session\`, add \`{ "date": "<YYYY-MM-DD>", "event": "waiting for ${role.id}" }\` to the history of the task's manifest and stop here; when the answer arrives, add \`"answer from ${role.id}"\` to the history and go on from this step. ` +
    `Record every answer in this step's artifact next to its question, with who gave it: \`person\`, \`subagent ${agent}\` or \`session <name>\`. ` +
    `An answer from an agent is information, never a sign-off: whatever this stage asks the human to sign or approve, the human does.`
  );
}

/** Replaces every `{{role <id>}}` marker with the instruction for asking that role. */
export function expandRoles(body: string, origin: string, roles: readonly WorkflowRole[]): string {
  return body.replace(ROLE_MARKER, (_, id: string) => {
    const role = roles.find((r) => r.id === id);
    if (!role) {
      throw new ColletError('CF_UNKNOWN_ROLE', `${origin}: unknown role "${id}"`, {
        hint: roles.length > 0 ? `Roles of the installed workflows: ${roles.map((r) => r.id).join(', ')}.` : 'No installed workflow declares roles.',
      });
    }
    return roleText(role);
  });
}

/** Problems of the roles in `colletframe.json`: a role no installed workflow declares, a `session` outside Claude Code. */
export function checkRoles(release: Release, config: WorkspaceConfig): Problem[] {
  const problems: Problem[] = [];
  const declared = installedRoles(release, config).map((r) => r.id);
  const fix = 'Ask the agent to fix it with the `roles.setup` skill.';
  for (const [id, setting] of Object.entries(config.roles ?? {})) {
    if (!declared.includes(id)) {
      problems.push({ severity: 'warning', code: 'CF_ROLE_UNKNOWN', message: `${CONFIG_FILE}: no installed workflow declares the role "${id}"`, hint: fix });
    }
    if (setting.adapter === 'session' && !config.agents.every((agent) => agent === 'claude-code')) {
      problems.push({
        severity: 'warning',
        code: 'CF_ROLE_ADAPTER_UNSUPPORTED',
        message: `${CONFIG_FILE}: the role "${id}" uses the session adapter, which only Claude Code has`,
        hint: fix,
      });
    }
  }
  return problems;
}
