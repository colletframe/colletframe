#!/usr/bin/env node
import { readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const name of readdirSync(join(repo, 'packages'))) {
  rmSync(join(repo, 'packages', name, 'dist'), { recursive: true, force: true });
  rmSync(join(repo, 'packages', name, 'tsconfig.tsbuildinfo'), { force: true });
}
rmSync(join(repo, '.e2e'), { recursive: true, force: true });
