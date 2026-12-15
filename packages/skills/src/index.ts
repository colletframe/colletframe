import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { parseFrontmatter, toPosix, type ModelTier, type Skill, type SkillFile, type Workflow, type WorkflowRole, type WorkflowStage } from '@colletframe/core';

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
    files: [],
    source: 'framework',
  };
}

/** Every file of a skill folder except its instructions, sorted by path. */
export function loadSkillFiles(skillDir: string): SkillFile[] {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    });
  return walk(skillDir)
    .map((path) => toPosix(relative(skillDir, path)))
    .filter((path) => path !== 'SKILL.md')
    .sort()
    .map((path) => ({ path, content: readFileSync(join(skillDir, path), 'utf8') }));
}

/** Loads every shipped skill, sorted by id. */
export function loadSkills(dir: string = skillsDir): Skill[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const path = join(dir, entry.name, 'SKILL.md');
      const skill = parseSkill(readFileSync(path, 'utf8'), path);
      if (skill.id !== entry.name) throw new Error(`${path}: id "${skill.id}" must match its folder name`);
      return { ...skill, files: loadSkillFiles(join(dir, entry.name)) };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Loads a workflow package from its folder: `workflow.json` (name, the workflow it builds on, the stages)
 * and the stage skills in `skills/`.
 */
export function loadWorkflow(packageDir: string, packageName: string): Workflow {
  const path = join(packageDir, 'workflow.json');
  const data = JSON.parse(readFileSync(path, 'utf8')) as { workflow?: unknown; extends?: unknown; brings?: unknown; partOf?: unknown; stages?: unknown; onboarding?: unknown; roles?: unknown };
  if (typeof data.workflow !== 'string' || !/^[a-z][a-z0-9-]*$/.test(data.workflow)) {
    throw new Error(`${path}: "workflow" must be a lowercase name`);
  }
  if (data.extends !== undefined && typeof data.extends !== 'string') throw new Error(`${path}: "extends" must be a workflow name`);
  if (data.partOf !== undefined && typeof data.partOf !== 'string') throw new Error(`${path}: "partOf" must be a workflow name`);
  if (data.brings !== undefined && !(Array.isArray(data.brings) && data.brings.every((b) => typeof b === 'string'))) {
    throw new Error(`${path}: "brings" must list workflow names`);
  }
  const stages = Array.isArray(data.stages) ? (data.stages as WorkflowStage[]) : undefined;
  if (!stages || !stages.every((s) => typeof s?.skill === 'string' && typeof s.done === 'string')) {
    throw new Error(`${path}: "stages" must list { "skill", "done" } in order`);
  }
  const onboarding = data.onboarding === undefined ? undefined : Array.isArray(data.onboarding) ? (data.onboarding as WorkflowStage[]) : null;
  if (onboarding === null || (onboarding && !onboarding.every((s) => typeof s?.skill === 'string' && typeof s.done === 'string'))) {
    throw new Error(`${path}: "onboarding" must list { "skill", "done" } in order`);
  }
  const roles = data.roles === undefined ? undefined : Array.isArray(data.roles) ? (data.roles as WorkflowRole[]) : null;
  if (roles === null || (roles && !roles.every((r) => typeof r?.id === 'string' && /^[a-z0-9.-]+$/.test(r.id) && typeof r.title === 'string' && typeof r.does === 'string'))) {
    throw new Error(`${path}: "roles" must list { "id", "title", "does" }, ids in lowercase`);
  }
  const skillsPath = join(packageDir, 'skills');
  return {
    name: data.workflow,
    package: packageName,
    ...(data.extends ? { extends: data.extends } : {}),
    ...(Array.isArray(data.brings) && data.brings.length > 0 ? { brings: data.brings as string[] } : {}),
    ...(typeof data.partOf === 'string' ? { partOf: data.partOf } : {}),
    stages: stages.map((s) => ({ skill: s.skill, done: s.done, ...(s.repeats ? { repeats: true } : {}) })),
    ...(onboarding ? { onboarding: onboarding.map((s) => ({ skill: s.skill, done: s.done })) } : {}),
    ...(roles ? { roles: roles.map((r) => ({ id: r.id, title: r.title, does: r.does })) } : {}),
    skills: existsSync(skillsPath) ? loadSkills(skillsPath) : [],
  };
}
