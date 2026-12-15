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
  /**
   * `.gitattributes` patterns that cover the files `render` writes. They go into the managed
   * block that keeps LF line endings on every machine, so a fresh clone matches the lock.
   */
  generatedPatterns?: string[];
  /**
   * Per-developer files of this agent that must stay out of git, as `.gitignore` entries,
   * e.g. the personal subagent files that the `models.setup` skill writes for Cursor.
   */
  localIgnores?: string[];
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

/** One stage of a workflow chain: the skill that does it and when it counts as done. */
export interface WorkflowStage {
  skill: string;
  done: string;
  /** The stage may run several times, e.g. once per review round. */
  repeats?: boolean;
}

/** Someone other than the person driving the task whom a stage asks, e.g. a designer. A package declares it; `colletframe.json` names how to reach it. */
export interface WorkflowRole {
  id: string;
  title: string;
  /** What the role answers, in a few words. */
  does: string;
}

/**
 * A workflow package: one way of working, shipped as its own npm package.
 * It adds stage skills to the base skills and orders the stages of a task.
 */
export interface Workflow {
  /** Name used in `colletframe.json` and on the command line, e.g. `feature`. */
  name: string;
  /** The npm package that ships it, e.g. `@colletframe/workflow-feature`. */
  package: string;
  /** A workflow this one builds on: its skills are installed too. */
  extends?: string;
  /** Workflows of the same package that are installed together with this one, e.g. `video` brings `voice`. */
  brings?: string[];
  /** The workflow this one comes with: it is never installed on its own, e.g. `voice` is part of `video`. */
  partOf?: string;
  stages: WorkflowStage[];
  /**
   * The setup steps this workflow needs, in order, each with its done condition: base skills such as
   * `target.add` or skills of the package. Onboarding runs the union of the installed workflows' lists.
   */
  onboarding?: WorkflowStage[];
  /** Roles its stages ask with `{{role <id>}}`. */
  roles?: WorkflowRole[];
  skills: Skill[];
  /**
   * Third-party files the stage skills need, e.g. a library a generated page loads. One copy per workspace,
   * in `.colletframe/vendor/<path>`, tracked in the lock file like every framework file.
   */
  vendor?: SkillFile[];
}

/** Everything one ColletFrame version ships. The CLI builds it from its bundled packages. */
export interface Release {
  version: string;
  /** The base skills, always installed. */
  skills: Skill[];
  /** Workflow packages a workspace can choose from. */
  workflows: Workflow[];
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
