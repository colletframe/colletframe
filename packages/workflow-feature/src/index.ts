import { fileURLToPath } from 'node:url';
import type { Workflow } from '@colletframe/core';
import { loadWorkflow } from '@colletframe/skills';

/** Folder of this package: `workflow.json` and the stage skills in `skills/`. */
export const packageDir = fileURLToPath(new URL('../', import.meta.url));

/** The feature workflow: build functionality from a list of requirements. */
export function featureWorkflow(): Workflow {
  return loadWorkflow(packageDir, '@colletframe/workflow-feature');
}
