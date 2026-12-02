import { existsSync, mkdirSync } from 'node:fs';
import { PROJECT_DIRS } from '../constants.js';
import { resolveIn } from '../fs-utils.js';
import type { Migration } from '../model.js';

/**
 * Data migrations shipped with this version, in order. A migration is never
 * edited or removed after release: workspaces record applied ids in the lock file.
 */
export const migrations: Migration[] = [
  {
    id: '0001-workspace-layout',
    description: 'Create the project-owned workspace folders.',
    up({ root, log }) {
      for (const dir of PROJECT_DIRS) {
        const path = resolveIn(root, dir);
        if (!existsSync(path)) {
          mkdirSync(path, { recursive: true });
          log(`created ${dir}/`);
        }
      }
    },
  },
];
