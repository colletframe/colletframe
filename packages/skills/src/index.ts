import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parseFrontmatter, type ModelTier, type Skill } from '@colletframe/core';

const TIERS: readonly ModelTier[] = ['fast', 'balanced', 'deep'];

/** Folder with the neutral skills shipped in this package: `skills/<id>/SKILL.md`. */
export const skillsDir = fileURLToPath(new URL('../skills/', import.meta.url));

export function parseSkill(source: string, origin: string): Skill {
  const { data, body } = parseFrontmatter(source);
  const missing = ['id', 'title', 'description', 'tier'].filter((key) => !data[key]);
  if (missing.length > 0) throw new Error(`${origin}: missing frontmatter field(s): ${missing.join(', ')}`);
  if (!/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)*$/.test(data.id!)) {
    throw new Error(`${origin}: id "${data.id}" must be lowercase words separated by dots`);
  }
  if (!(TIERS as readonly string[]).includes(data.tier!)) {
    throw new Error(`${origin}: tier must be one of ${TIERS.join(', ')}`);
  }
  return {
    id: data.id!,
    title: data.title!,
    description: data.description!,
    tier: data.tier as ModelTier,
    body,
    source: 'framework',
  };
}

/** Loads every shipped skill, sorted by id. */
export function loadSkills(dir: string = skillsDir): Skill[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const path = join(dir, entry.name, 'SKILL.md');
      const skill = parseSkill(readFileSync(path, 'utf8'), path);
      if (skill.id !== entry.name) throw new Error(`${path}: id "${skill.id}" must match its folder name`);
      return skill;
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}
