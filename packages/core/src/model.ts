/** Model tiers from the "Delegated Tasks, Right-sized Models" principle. */
export type ModelTier = 'fast' | 'balanced' | 'deep';

/**
 * A file shipped next to a skill's instructions: a template, a script or a reference.
 * `path` is relative to the skill folder, with forward slashes, e.g. `scripts/move-task.mjs`.
 */
export interface SkillFile {
  path: string;
  content: string;
}

/** A skill in the agent-neutral format. Drivers package it for a concrete agent. */
export interface Skill {
  /** Stable id, e.g. `colletframe` or `task.new`. */
  id: string;
  title: string;
  /** When the agent should use the skill. Drivers use it for agent-side discovery. */
  description: string;
  tier: ModelTier;
  /** Markdown instructions for the agent. */
  body: string;
  /** Files shipped with the skill besides its instructions. Delivered next to them by every driver. */
  files: SkillFile[];
  /** Where the content came from: the framework or a project override. */
  source: 'framework' | 'override';
}

/** A file a driver wants in the workspace. Paths are workspace-relative with forward slashes. */
export interface GeneratedFile {
  path: string;
  content: string;
}

/** Packages neutral skills for one agent. The only place that knows about a concrete agent. */
export interface RenderContext {
  /** Project additions for the agent instructions file, from `overrides/instructions.md`. */
  projectInstructions?: string;
}

export interface AgentDriver {
  id: string;
  title: string;
  /** Renders the agent's files: packaged skills and the instructions file with the skill registry. */
  render(skills: Skill[], context: RenderContext): GeneratedFile[];
}

export interface MigrationContext {
  root: string;
  log(message: string): void;
}

/**
 * Moves project data to the format of a newer version. Forward only:
 * rollback is `git revert` of the update commit.
 */
export interface Migration {
  /** Sortable id, e.g. `0002-rename-x`. Recorded in the lock file once applied. */
  id: string;
  description: string;
  up(context: MigrationContext): void;
}

/** Everything one ColletFrame version ships. The CLI builds it from its bundled packages. */
export interface Release {
  version: string;
  skills: Skill[];
  migrations: Migration[];
  drivers: AgentDriver[];
}

/** One finding of `doctor`, with a hint on how to fix it. */
export interface Problem {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  hint?: string;
}
