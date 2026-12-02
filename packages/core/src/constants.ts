/** File and folder names of a ColletFrame workspace. */
export const CONFIG_FILE = 'colletframe.json';
export const LOCK_FILE = 'colletframe.lock.json';

/** Project-owned folders created by `init`. Updates never touch their contents. */
export const PROJECT_DIRS = ['targets', 'conventions', 'knowledge', 'tasks', 'overrides'] as const;

/** Local copies of target repositories. Never committed. */
export const REPOS_DIR = 'repos';

export const OVERRIDES_SKILLS_DIR = 'overrides/skills';

export const CONFIG_VERSION = 1;
export const LOCK_VERSION = 1;

export const CHANNELS = ['latest', 'beta'] as const;
export type Channel = (typeof CHANNELS)[number];

export const CLI_PACKAGE = '@colletframe/cli';
