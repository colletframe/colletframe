import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CLI_PACKAGE, ColletError, findWorkspaceRoot, readLock } from '@colletframe/core';

/** Commands any CLI version may run itself: they create a workspace or change its pinned version. */
const LOCAL_COMMANDS = new Set(['init', 'update', 'help', 'version', '--help', '-h', '--version', '-v']);

export type LaunchDecision =
  | { delegate: false; warning?: string }
  | { delegate: true; version: string; root: string };

/**
 * The launcher makes every teammate run the version pinned in the workspace lock file,
 * whatever version they happen to have installed (like the Gradle wrapper or corepack).
 */
export function decideLaunch(args: string[], cwd: string, env: NodeJS.ProcessEnv, self: string): LaunchDecision {
  const command = args[0] ?? 'help';
  if (LOCAL_COMMANDS.has(command) || env.COLLETFRAME_NO_DELEGATE) return { delegate: false };
  const root = findWorkspaceRoot(cwd);
  if (!root) return { delegate: false };
  let pinned: string;
  try {
    pinned = readLock(root).colletframe;
  } catch {
    return { delegate: false }; // the command itself reports the broken lock
  }
  if (pinned === self) return { delegate: false };
  if (env.COLLETFRAME_DEV) {
    return { delegate: false, warning: `COLLETFRAME_DEV is set: running local ${self} instead of pinned ${pinned}` };
  }
  return { delegate: true, version: pinned, root };
}

/**
 * Runs the CLI of `version` with `args`. Releases come from npm; for tests and offline
 * mirrors `COLLETFRAME_RELEASES_DIR` points at `<dir>/<version>/node_modules/@colletframe/cli`.
 */
export function runVersion(
  version: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env,
  options: { stdoutToStderr?: boolean } = {},
): number {
  const stdio: Array<'inherit' | number> = ['inherit', options.stdoutToStderr ? 2 : 'inherit', 'inherit'];
  const childEnv = { ...env, COLLETFRAME_NO_DELEGATE: '1' };
  const releasesDir = env.COLLETFRAME_RELEASES_DIR;
  let result;
  if (releasesDir) {
    const bin = join(releasesDir, version, 'node_modules', '@colletframe', 'cli', 'dist', 'bin.js');
    if (!existsSync(bin)) {
      throw new ColletError('CF_VERSION_NOT_FOUND', `ColletFrame ${version} is not in ${releasesDir}`, {
        hint: 'Check the version in colletframe.lock.json.',
      });
    }
    result = spawnSync(process.execPath, [bin, ...args], { cwd, env: childEnv, stdio });
  } else {
    // Run npx through node itself: no shell, so arguments are passed verbatim on every OS.
    const npxCli = join(dirname(process.execPath), process.platform === 'win32' ? '' : '../lib', 'node_modules', 'npm', 'bin', 'npx-cli.js');
    const command = existsSync(npxCli) ? process.execPath : process.platform === 'win32' ? 'npx.cmd' : 'npx';
    const prefix = existsSync(npxCli) ? [npxCli] : [];
    result = spawnSync(command, [...prefix, '--yes', `${CLI_PACKAGE}@${version}`, ...args], {
      cwd,
      env: childEnv,
      stdio,
      shell: !existsSync(npxCli) && process.platform === 'win32',
    });
  }
  if (result.error) {
    throw new ColletError('CF_DELEGATION_FAILED', `Could not start ColletFrame ${version}: ${result.error.message}`, {
      hint: 'Check your network connection and npm registry access.',
    });
  }
  return result.status ?? 1;
}
