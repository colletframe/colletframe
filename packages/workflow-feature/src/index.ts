import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type { Workflow } from '@colletframe/core';
import { loadWorkflow } from '@colletframe/skills';

const require = createRequire(import.meta.url);

/** Folder of this package: `workflow.json` and the stage skills in `skills/`. */
export const packageDir = fileURLToPath(new URL('../', import.meta.url));

/**
 * The feature workflow: build functionality from a list of requirements.
 * It ships Mermaid for the task documentation pages of the `docs` stage, with its license and third-party notices.
 */
export function featureWorkflow(): Workflow {
  const mermaid = require.resolve('mermaid/dist/mermaid.min.js');
  return {
    ...loadWorkflow(packageDir, '@colletframe/workflow-feature'),
    vendor: [
      { path: 'mermaid.min.js', content: readFileSync(mermaid, 'utf8') },
      { path: 'mermaid.LICENSE', content: readFileSync(require.resolve('mermaid/LICENSE'), 'utf8') },
      { path: 'mermaid.THIRD_PARTY_NOTICES', content: readFileSync(require.resolve('mermaid/THIRD_PARTY_NOTICES'), 'utf8') },
    ],
  };
}
