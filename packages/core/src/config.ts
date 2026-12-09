import { CHANNELS, CONFIG_FILE, CONFIG_VERSION, type Channel } from './constants.js';
import { ColletError } from './errors.js';
import { readJson, resolveIn, writeJson } from './fs-utils.js';

/** Project-owned workspace configuration (`colletframe.json`). Committed, never contains secrets. */
export interface WorkspaceConfig {
  configVersion: number;
  /** Agents this workspace generates files for, e.g. `claude-code`. */
  agents: string[];
  /** Workflow packages installed on top of the base skills, e.g. `["feature"]`. */
  workflows?: string[];
  /** npm dist-tag the workspace follows when looking for updates. */
  channel: Channel;
  updates: {
    /** Check the registry for a newer version at most once a day. Never applies anything. */
    check: boolean;
  };
}

export function defaultConfig(agents: string[], channel: Channel, workflows: string[] = []): WorkspaceConfig {
  return { configVersion: CONFIG_VERSION, agents, workflows, channel, updates: { check: true } };
}

export function validateConfig(value: unknown): WorkspaceConfig {
  const fail = (problem: string): never => {
    throw new ColletError('CF_CONFIG_INVALID', `${CONFIG_FILE}: ${problem}`, {
      hint: `Fix ${CONFIG_FILE} or run \`npx @colletframe/cli doctor\` for details.`,
    });
  };
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return fail('expected a JSON object');
  const config = value as Record<string, unknown>;
  if (typeof config.configVersion !== 'number') fail('"configVersion" must be a number');
  if (!Array.isArray(config.agents) || !config.agents.every((a) => typeof a === 'string')) {
    fail('"agents" must be an array of strings');
  }
  if (config.workflows !== undefined && (!Array.isArray(config.workflows) || !config.workflows.every((w) => typeof w === 'string'))) {
    fail('"workflows" must be an array of workflow names');
  }
  if (typeof config.channel !== 'string' || !(CHANNELS as readonly string[]).includes(config.channel)) {
    fail(`"channel" must be one of: ${CHANNELS.join(', ')}`);
  }
  const updates = config.updates as Record<string, unknown> | undefined;
  if (typeof updates !== 'object' || updates === null || typeof updates.check !== 'boolean') {
    fail('"updates.check" must be a boolean');
  }
  return value as WorkspaceConfig;
}

export function readConfig(root: string): WorkspaceConfig {
  const value = readJson<unknown>(resolveIn(root, CONFIG_FILE));
  if (value === undefined) {
    throw new ColletError('CF_NOT_WORKSPACE', `No ${CONFIG_FILE} in ${root}`, {
      hint: 'Run `npx @colletframe/cli init` to create a workspace.',
    });
  }
  return validateConfig(value);
}

export function writeConfig(root: string, config: WorkspaceConfig): void {
  writeJson(resolveIn(root, CONFIG_FILE), config);
}
