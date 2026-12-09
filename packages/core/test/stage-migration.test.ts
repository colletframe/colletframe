import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeText as write } from '../src/fs-utils.js';
import { migrations } from '../src/migrations/index.js';
import { read, tempDir } from './helpers.js';

describe('migration 0007: the stage is derived, not stored', () => {
  const up = migrations.find((m) => m.id === '0007-stage-derived')!.up;

  it('removes "stage" from the manifests of active and archived tasks and keeps the rest', () => {
    const root = tempDir();
    const manifest = { manifestVersion: 1, id: 'CF-1-x', workflow: 'feature', stage: 'plan', history: [{ date: '2026-12-01', event: 'created' }] };
    write(join(root, 'tasks/active/CF-1-x/manifest.json'), JSON.stringify(manifest));
    write(join(root, 'tasks/archive/CF-2-y/manifest.json'), JSON.stringify({ ...manifest, id: 'CF-2-y' }));
    write(join(root, 'tasks/active/CF-3-z/manifest.json'), '{ "id": "CF-3-z" }');
    write(join(root, 'tasks/active/CF-4-bad/manifest.json'), '{ nope');
    const log: string[] = [];
    up({ root, log: (m) => log.push(m) });
    up({ root, log: (m) => log.push(m) });

    expect(JSON.parse(read(join(root, 'tasks/active/CF-1-x/manifest.json')))).toEqual({
      manifestVersion: 1,
      id: 'CF-1-x',
      workflow: 'feature',
      history: [{ date: '2026-12-01', event: 'created' }],
    });
    expect(JSON.parse(read(join(root, 'tasks/archive/CF-2-y/manifest.json')))).not.toHaveProperty('stage');
    expect(read(join(root, 'tasks/active/CF-3-z/manifest.json'))).toBe('{ "id": "CF-3-z" }');
    expect(read(join(root, 'tasks/active/CF-4-bad/manifest.json'))).toBe('{ nope');
    expect(log).toHaveLength(2);
  });

  it('does nothing without tasks', () => {
    expect(() => up({ root: tempDir(), log: () => {} })).not.toThrow();
  });
});
