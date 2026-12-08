import { homedir } from 'node:os';
import { join } from 'node:path';
import { CLI_PACKAGE, type Channel } from './constants.js';
import { readJson, writeJson } from './fs-utils.js';
import { compareVersions, isValidVersion } from './semver.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const REGISTRY = 'https://registry.npmjs.org';

export type FetchLike = (url: string, init?: { signal?: AbortSignal; headers?: Record<string, string> }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

/** Reads the npm dist-tags of the CLI package: `{ latest: "1.2.0", beta: "1.3.0-beta.1" }`. */
export async function fetchDistTags(
  options: { fetch?: FetchLike; registry?: string; timeoutMs?: number } = {},
): Promise<Record<string, string> | undefined> {
  const fetcher = options.fetch ?? (globalThis.fetch as unknown as FetchLike);
  const registry = (options.registry ?? process.env.COLLETFRAME_REGISTRY ?? REGISTRY).replace(/\/$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 3000);
  try {
    const response = await fetcher(`${registry}/-/package/${CLI_PACKAGE.replace('/', '%2f')}/dist-tags`, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    });
    if (!response.ok) return undefined;
    const tags = (await response.json()) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(tags).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && isValidVersion(entry[1])),
    );
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export interface UpdateInfo {
  current: string;
  latest: string;
  channel: Channel;
}

interface CacheEntry {
  checkedAt: number;
  tags: Record<string, string>;
}

export function defaultCacheDir(): string {
  if (process.env.XDG_CACHE_HOME) return join(process.env.XDG_CACHE_HOME, 'colletframe');
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) return join(process.env.LOCALAPPDATA, 'colletframe');
  return join(homedir(), '.cache', 'colletframe');
}

/**
 * Non-blocking daily check for a newer version on the workspace channel.
 * Only informs: updates are always applied by a human-approved `npx @colletframe/cli update`.
 */
export async function checkForUpdate(
  current: string,
  channel: Channel,
  options: { fetch?: FetchLike; cacheDir?: string; now?: number; force?: boolean } = {},
): Promise<UpdateInfo | undefined> {
  if (process.env.COLLETFRAME_NO_UPDATE_CHECK || process.env.CI) return undefined;
  const now = options.now ?? Date.now();
  const cachePath = join(options.cacheDir ?? defaultCacheDir(), 'update-check.json');
  let cache: CacheEntry | undefined;
  try {
    cache = readJson<CacheEntry>(cachePath);
  } catch {
    cache = undefined;
  }
  if (!cache || options.force || now - cache.checkedAt > DAY_MS) {
    const tags = await fetchDistTags(options.fetch ? { fetch: options.fetch } : {});
    if (!tags) return undefined;
    cache = { checkedAt: now, tags };
    try {
      writeJson(cachePath, cache);
    } catch {
      // A read-only cache directory must never break a command.
    }
  }
  const latest = cache.tags[channel];
  if (!latest || !isValidVersion(current) || compareVersions(latest, current) <= 0) return undefined;
  return { current, latest, channel };
}
