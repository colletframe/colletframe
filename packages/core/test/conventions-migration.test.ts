import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeText as write } from '../src/fs-utils.js';
import { migrations } from '../src/migrations/index.js';
import { read, tempDir } from './helpers.js';

const run = (root: string) => {
  const log: string[] = [];
  migrations.find((m) => m.id === '0004-conventions-common')!.up({ root, log: (m) => log.push(m) });
  return log;
};

describe('migration 0004-conventions-common', () => {
  it('renames README.md to common.md and adds an empty "Read also" table after "Applies to"', () => {
    const root = tempDir();
    write(join(root, 'conventions/backend/README.md'), '# Backend conventions\n\nApplies to: api\n\n## Code\n- Use strict mode.\n');
    const log = run(root);
    expect(existsSync(join(root, 'conventions/backend/README.md'))).toBe(false);
    expect(read(join(root, 'conventions/backend/common.md'))).toBe(
      '# Backend conventions\n\nApplies to: api\n\n## Read also\n\n| File | Read when |\n|---|---|\n\n## Code\n- Use strict mode.\n',
    );
    expect(log).toEqual(['renamed conventions/backend/README.md to conventions/backend/common.md and added the "Read also" table']);
  });

  it('puts the table under the title when there is no "Applies to" line, and keeps an existing table', () => {
    const root = tempDir();
    write(join(root, 'conventions/web/README.md'), '# Web\n\n## Code\n- Keep one component per file.\n');
    write(join(root, 'conventions/ops/README.md'), '# Ops\n\n## Read also\n\n| File | Read when |\n|---|---|\n');
    run(root);
    expect(read(join(root, 'conventions/web/common.md'))).toBe(
      '# Web\n\n## Read also\n\n| File | Read when |\n|---|---|\n\n## Code\n- Keep one component per file.\n',
    );
    expect(read(join(root, 'conventions/ops/common.md'))).toBe('# Ops\n\n## Read also\n\n| File | Read when |\n|---|---|\n');
  });

  it('never overwrites an existing common.md and does nothing without conventions/', () => {
    const root = tempDir();
    expect(run(root)).toEqual([]);
    write(join(root, 'conventions/api/README.md'), '# Old\n');
    write(join(root, 'conventions/api/common.md'), '# New\n');
    const log = run(root);
    expect(read(join(root, 'conventions/api/common.md'))).toBe('# New\n');
    expect(existsSync(join(root, 'conventions/api/README.md'))).toBe(true);
    expect(log[0]).toContain('merge them by hand');
  });
});
