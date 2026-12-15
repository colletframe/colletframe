import { readFileSync } from 'node:fs';
import { migrations, type Release } from '@colletframe/core';
import { claudeCodeDriver } from '@colletframe/driver-claude-code';
import { copilotDriver } from '@colletframe/driver-copilot';
import { cursorDriver } from '@colletframe/driver-cursor';
import { loadSkills } from '@colletframe/skills';
import { featureWorkflow } from '@colletframe/workflow-feature';
import { reverseWorkflow } from '@colletframe/workflow-reverse';
import { videoWorkflow, voiceWorkflow } from '@colletframe/workflow-video';

/** The version of this CLI, read from its own package.json. */
export function selfVersion(): string {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };
  return pkg.version;
}

/** Everything this CLI version ships: base skills, workflow packages, migrations and agent drivers. */
export function currentRelease(): Release {
  return {
    version: selfVersion(),
    skills: loadSkills(),
    workflows: [featureWorkflow(), reverseWorkflow(), videoWorkflow(), voiceWorkflow()],
    migrations,
    drivers: [claudeCodeDriver, cursorDriver, copilotDriver],
  };
}
