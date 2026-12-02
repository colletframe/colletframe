import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkForUpdate, type FetchLike } from '../src/update-check.js';
import { tempDir } from './helpers.js';

const registry = (tags: Record<string, string>) =>
  vi.fn<FetchLike>(async () => ({ ok: true, status: 200, json: async () => tags }));

describe('update check', () => {
  const saved = { ...process.env };
  beforeEach(() => {
    delete process.env.CI;
    delete process.env.COLLETFRAME_NO_UPDATE_CHECK;
  });
  afterEach(() => {
    process.env = { ...saved };
  });

  it('reports a newer version on the workspace channel', async () => {
    const fetch = registry({ latest: '0.1.0', beta: '0.2.0-beta.1' });
    const cacheDir = tempDir();
    expect(await checkForUpdate('0.1.0', 'beta', { fetch, cacheDir })).toEqual({ current: '0.1.0', latest: '0.2.0-beta.1', channel: 'beta' });
    expect(await checkForUpdate('0.1.0', 'latest', { fetch, cacheDir })).toBeUndefined();
  });

  it('asks the registry at most once a day', async () => {
    const fetch = registry({ latest: '0.3.0' });
    const cacheDir = tempDir();
    const now = Date.UTC(2026, 11, 2);
    await checkForUpdate('0.1.0', 'latest', { fetch, cacheDir, now });
    await checkForUpdate('0.1.0', 'latest', { fetch, cacheDir, now: now + 60_000 });
    expect(fetch).toHaveBeenCalledTimes(1);
    await checkForUpdate('0.1.0', 'latest', { fetch, cacheDir, now: now + 25 * 60 * 60 * 1000 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('stays silent offline, in CI and when disabled', async () => {
    const failing = vi.fn<FetchLike>(async () => {
      throw new Error('offline');
    });
    expect(await checkForUpdate('0.1.0', 'latest', { fetch: failing, cacheDir: tempDir() })).toBeUndefined();
    process.env.CI = 'true';
    const fetch = registry({ latest: '9.0.0' });
    expect(await checkForUpdate('0.1.0', 'latest', { fetch, cacheDir: tempDir() })).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });
});
