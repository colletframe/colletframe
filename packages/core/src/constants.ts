/** File and folder names of a ColletFrame workspace. */
export const CONFIG_FILE = 'colletframe.json';
export const LOCK_FILE = 'colletframe.lock.json';

/** This developer's targets: local paths of already cloned repositories. Never committed. */
export const TARGETS_FILE = 'colletframe.targets.json';
/** This developer's git policy: what the agent may do in git. Never committed. */
export const GIT_POLICY_FILE = 'colletframe.git.json';
/** The project's source of truth for documentation. Shared and committed. */
export const KNOWLEDGE_FILE = 'colletframe.knowledge.json';
/** How the team names its tasks. Shared and committed. */
export const TASKS_FILE = 'colletframe.tasks.json';
/** Which model each tier means and which tier each delegated agent uses. Per developer, never committed. */
export const MODELS_FILE = 'colletframe.models.json';

/** Per-developer files that `init` adds to `.gitignore`. */
export const LOCAL_FILES = [TARGETS_FILE, GIT_POLICY_FILE, MODELS_FILE] as const;

/** Project-owned folders created by `init`. Updates never touch their contents. */
export const PROJECT_DIRS = [
  'conventions',
  'collet.kb/rules/process',
  'collet.kb/rules/application',
  'collet.kb/knowledge',
  'tasks/active',
  'tasks/archive',
  'overrides',
] as const;

/** The shared product map: one section per target, the source of the target descriptions. */
export const PRODUCT_MAP_FILE = 'collet.kb/knowledge/targets.md';

/** Rules learned from the work: how we work, and what the application uses or does. */
export const RULES_DIR = 'collet.kb/rules';
export const PROCESS_RULES_DIR = 'collet.kb/rules/process';
export const APPLICATION_RULES_DIR = 'collet.kb/rules/application';

export const OVERRIDES_SKILLS_DIR = 'overrides/skills';
/** Project additions appended to the generated agent instructions file. */
export const INSTRUCTIONS_OVERRIDE = 'overrides/instructions.md';

export const CONFIG_VERSION = 1;
export const LOCK_VERSION = 1;

export const CHANNELS = ['latest', 'beta'] as const;
export type Channel = (typeof CHANNELS)[number];

export const CLI_PACKAGE = '@colletframe/cli';
