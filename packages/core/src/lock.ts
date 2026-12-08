import { LOCK_FILE, LOCK_VERSION } from './constants.js';
import { ColletError } from './errors.js';
import { findUp, readJson, resolveIn, writeJson } from './fs-utils.js';
import { isValidVersion } from './semver.js';

export interface LockedFile {
  /** Who owns the file. Only framework files are tracked; updates replace them. */
  owner: 'framework';
  /** SHA-256 of the file content with normalized line endings. */
  sha256: string;
}

/** Framework-owned record of what is installed (`colletframe.lock.json`). Committed. */
export interface Lock {
  lockVersion: number;
  /** The ColletFrame version this workspace is pinned to. The CLI always runs this version. */
  colletframe: string;
  /** Applied data migrations, in order. */
  migrations: string[];
  /** Generated files, keyed by workspace-relative path with forward slashes. */
  files: Record<string, LockedFile>;
}

export function emptyLock(version: string): Lock {
  return { lockVersion: LOCK_VERSION, colletframe: version, migrations: [], files: {} };
}

export function validateLock(value: unknown): Lock {
  const fail = (problem: string): never => {
    throw new ColletError('CF_LOCK_INVALID', `${LOCK_FILE}: ${problem}`, {
      hint: `${LOCK_FILE} is managed by ColletFrame. Restore it from git (\`git checkout -- ${LOCK_FILE}\`).`,
    });
  };
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return fail('expected a JSON object');
  const lock = value as Record<string, unknown>;
  if (typeof lock.lockVersion !== 'number') fail('"lockVersion" must be a number');
  if (typeof lock.colletframe !== 'string' || !isValidVersion(lock.colletframe)) {
    fail('"colletframe" must be a semver version');
  }
  if (!Array.isArray(lock.migrations) || !lock.migrations.every((m) => typeof m === 'string')) {
    fail('"migrations" must be an array of strings');
  }
  if (typeof lock.files !== 'object' || lock.files === null || Array.isArray(lock.files)) {
    fail('"files" must be an object');
  }
  for (const [path, entry] of Object.entries(lock.files as Record<string, unknown>)) {
    const file = entry as Record<string, unknown> | null;
    if (!file || file.owner !== 'framework' || typeof file.sha256 !== 'string') {
      fail(`"files.${path}" must be { "owner": "framework", "sha256": string }`);
    }
  }
  return value as Lock;
}

export function readLock(root: string): Lock {
  const value = readJson<unknown>(resolveIn(root, LOCK_FILE));
  if (value === undefined) {
    throw new ColletError('CF_NOT_WORKSPACE', `No ${LOCK_FILE} in ${root}`, {
      hint: 'Run `npx @colletframe/cli init` to create a workspace.',
    });
  }
  return validateLock(value);
}

export function writeLock(root: string, lock: Lock): void {
  const files = Object.fromEntries(Object.entries(lock.files).sort(([a], [b]) => a.localeCompare(b)));
  writeJson(resolveIn(root, LOCK_FILE), { ...lock, files });
}

/** The workspace root is the nearest directory with a lock file. */
export function findWorkspaceRoot(start: string): string | undefined {
  return findUp(start, LOCK_FILE);
}
