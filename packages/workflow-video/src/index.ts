import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Workflow } from '@colletframe/core';
import { loadWorkflow } from '@colletframe/skills';

/** Folder of this package: `workflow.json`, the stage skills in `skills/` and the tools in `vendor/`. */
export const packageDir = fileURLToPath(new URL('../', import.meta.url));

/**
 * The video workflow: one task is one video, from the director's request to the upload package.
 * It does not build on `feature`. It ships `video-check.mjs`, which checks each stage's artifact against its template.
 */
export function videoWorkflow(): Workflow {
  return {
    ...loadWorkflow(packageDir, '@colletframe/workflow-video'),
    vendor: [{ path: 'video-check.mjs', content: readFileSync(new URL('../vendor/video-check.mjs', import.meta.url), 'utf8') }],
  };
}
