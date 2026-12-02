import { readFileSync } from 'node:fs';
import { migrations, type Release } from '@colletframe/core';
import { claudeCodeDriver } from '@colletframe/driver-claude-code';
import { loadSkills } from '@colletframe/skills';

/** The version of this CLI, read from its own package.json. */
export function selfVersion(): string {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string };
  return pkg.version;
}

/** Everything this CLI version ships: skills, migrations and agent drivers. */
export function currentRelease(): Release {
  return {
    version: selfVersion(),
    skills: loadSkills(),
    migrations,
    drivers: [claudeCodeDriver],
  };
}
