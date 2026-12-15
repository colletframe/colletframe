import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Workflow } from '@colletframe/core';
import { loadWorkflow } from '@colletframe/skills';

/** Folder of this package: `workflow.json`, the stage skills in `skills/` and the tools in `vendor/`. */
export const packageDir = fileURLToPath(new URL('../', import.meta.url));

/**
 * The video workflow: one task is one video, from the director's request to the upload package.
 * It does not build on `feature`. It ships `video-check.mjs`, which checks each stage's artifact against its template, and the engine: `video-engine.mjs` with its container.
 */
export function videoWorkflow(): Workflow {
  return {
    ...loadWorkflow(packageDir, '@colletframe/workflow-video'),
    vendor: ['video-check.mjs', 'video-engine.mjs', 'video-engine-container.mjs', 'video-engine.Dockerfile', 'video-voice.py', 'video-voice.Dockerfile'].map((path) => ({
      path,
      content: readFileSync(new URL(`../vendor/${path}`, import.meta.url), 'utf8'),
    })),
  };
}
