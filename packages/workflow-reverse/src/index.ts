import { fileURLToPath } from 'node:url';
import type { Workflow } from '@colletframe/core';
import { loadWorkflow } from '@colletframe/skills';

/** Folder of this package: `workflow.json` and the stage skills in `skills/`. */
export const packageDir = fileURLToPath(new URL('../', import.meta.url));

/**
 * The reverse workflow: rewrite an existing system. It builds on `feature` and adds the `reverse` and
 * `gap-analysis` stages before planning, and the `reverse.guide` skill for the guide of each legacy target.
 */
export function reverseWorkflow(): Workflow {
  return loadWorkflow(packageDir, '@colletframe/workflow-reverse');
}
