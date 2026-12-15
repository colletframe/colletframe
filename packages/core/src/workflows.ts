import type { WorkspaceConfig } from './config.js';
import { CONFIG_FILE } from './constants.js';
import { ColletError } from './errors.js';
import { installedRoles, ROLES_FILE } from './roles.js';
import type { GeneratedFile, Release, Skill, Workflow, WorkflowStage } from './model.js';

/** Where `sync` puts the chain of each installed workflow, for the skills that follow it. */
export const WORKFLOWS_DIR = '.colletframe/workflows';
/** Where `sync` puts the onboarding steps of the installed workflows, composed into one list. */
export const ONBOARDING_FILE = '.colletframe/onboarding.json';
/** Where `sync` puts the third-party files of the installed workflows: one copy per workspace. */
export const VENDOR_DIR = '.colletframe/vendor';

function find(release: Release, name: string, wanted: string): Workflow {
  const workflow = release.workflows.find((w) => w.name === name);
  if (!workflow) {
    const known = release.workflows.map((w) => w.name);
    throw new ColletError('CF_UNKNOWN_WORKFLOW', `Unknown workflow "${name}" (${wanted})`, {
      hint: known.length > 0 ? `Available workflows: ${known.join(', ')}.` : `ColletFrame ${release.version} ships no workflows.`,
    });
  }
  return workflow;
}

/**
 * The workflows a list of names installs: each one, every workflow it builds on and every workflow it brings,
 * without repeats. A workflow that is part of another is never named on its own.
 */
export function resolveWorkflows(release: Release, names: readonly string[]): Workflow[] {
  for (const name of names) {
    const { partOf } = find(release, name, `in ${CONFIG_FILE}`);
    if (partOf) {
      throw new ColletError('CF_UNKNOWN_WORKFLOW', `Workflow "${name}" comes with "${partOf}" and is not installed on its own`, {
        hint: `Install ${partOf}: npx @colletframe/cli workflow add ${partOf}`,
      });
    }
  }
  return chain(release, names);
}

function chain(release: Release, names: readonly string[]): Workflow[] {
  const result: Workflow[] = [];
  const add = (name: string, wanted: string, seen: string[]) => {
    if (seen.includes(name)) {
      throw new ColletError('CF_UNKNOWN_WORKFLOW', `Workflow "${name}" builds on itself (${[...seen, name].join(' → ')})`);
    }
    const workflow = find(release, name, wanted);
    if (workflow.extends) add(workflow.extends, `extended by ${name}`, [...seen, name]);
    if (!result.includes(workflow)) {
      result.push(workflow);
      for (const brought of workflow.brings ?? []) add(brought, `brought by ${name}`, [...seen, name]);
    }
  };
  for (const name of names) add(name, `in ${CONFIG_FILE}`, []);
  return result;
}

/** The base skills plus the skills of the installed workflows. */
export function installedSkills(release: Release, config: WorkspaceConfig): Skill[] {
  const skills = [...release.skills];
  for (const workflow of resolveWorkflows(release, config.workflows ?? [])) {
    for (const skill of workflow.skills) {
      if (skills.some((s) => s.id === skill.id)) {
        throw new ColletError('CF_UNKNOWN_WORKFLOW', `Skill "${skill.id}" of workflow "${workflow.name}" is shipped twice`);
      }
      skills.push(skill);
    }
  }
  return skills;
}

/** Problems of a workflow package itself: a stage whose skill neither it, what it builds on nor the base ships. */
export function checkWorkflow(release: Release, workflow: Workflow): string[] {
  const available = new Set([...release.skills, ...chain(release, [workflow.name]).flatMap((w) => w.skills)].map((s) => s.id));
  const problems: string[] = [];
  if (workflow.stages.length === 0) problems.push(`workflow "${workflow.name}" has no stages`);
  const roles = chain(release, [workflow.name]).flatMap((w) => w.roles ?? []).map((r) => r.id);
  for (const skill of workflow.skills) {
    for (const [, id] of skill.body.matchAll(/\{\{role ([a-z0-9.-]+)\}\}/g)) {
      if (!roles.includes(id!)) problems.push(`workflow "${workflow.name}": skill "${skill.id}" asks the role "${id}", which it does not declare`);
    }
  }
  for (const step of workflow.onboarding ?? []) {
    if (!available.has(step.skill)) problems.push(`workflow "${workflow.name}": onboarding skill "${step.skill}" is not shipped`);
    if (step.done.trim() === '') problems.push(`workflow "${workflow.name}": onboarding step "${step.skill}" does not say when it is done`);
  }
  for (const stage of workflow.stages) {
    if (!available.has(stage.skill)) problems.push(`workflow "${workflow.name}": stage skill "${stage.skill}" is not shipped`);
    if (stage.done.trim() === '') problems.push(`workflow "${workflow.name}": stage "${stage.skill}" does not say when it is done`);
  }
  return problems;
}

/** One onboarding step of the workspace: the skill, when it is done, and the installed workflows that need it. */
export interface OnboardingStep extends WorkflowStage {
  workflows: string[];
}

/**
 * The onboarding steps of the installed workflows as one list: each workflow's steps in its order, a step
 * that several workflows need once, in the first place it appears, with the done condition given there.
 */
export function composeOnboarding(release: Release, config: WorkspaceConfig): OnboardingStep[] {
  const steps: OnboardingStep[] = [];
  for (const workflow of resolveWorkflows(release, config.workflows ?? [])) {
    for (const step of workflow.onboarding ?? []) {
      const known = steps.find((s) => s.skill === step.skill);
      if (known) {
        if (!known.workflows.includes(workflow.name)) known.workflows.push(workflow.name);
      } else {
        steps.push({ skill: step.skill, done: step.done, workflows: [workflow.name] });
      }
    }
  }
  return steps;
}

/**
 * One file per installed workflow with its chain, so skills can read the stages of a task's workflow,
 * and the third-party files the workflows ship.
 */
export function workflowFiles(release: Release, config: WorkspaceConfig): GeneratedFile[] {
  const workflows = resolveWorkflows(release, config.workflows ?? []);
  const vendor = workflows.flatMap((workflow) => (workflow.vendor ?? []).map((file) => ({ path: `${VENDOR_DIR}/${file.path}`, content: file.content })));
  return [...workflows.map((workflow) => ({
    path: `${WORKFLOWS_DIR}/${workflow.name}.json`,
    content: `${JSON.stringify(
      {
        workflow: workflow.name,
        package: workflow.package,
        ...(workflow.extends ? { extends: workflow.extends } : {}),
        stages: workflow.stages,
        ...(workflow.onboarding ? { onboarding: workflow.onboarding } : {}),
        ...(workflow.roles ? { roles: workflow.roles } : {}),
      },
      null,
      2,
    )}\n`,
  })), ...rolesFile(release, config), ...(workflows.length > 0 ? [{ path: ONBOARDING_FILE, content: `${JSON.stringify({ steps: composeOnboarding(release, config) }, null, 2)}\n` }] : []), ...vendor];
}

/** The roles of the installed workflows, for the `roles.setup` skill; no file when none declares a role. */
function rolesFile(release: Release, config: WorkspaceConfig): GeneratedFile[] {
  const roles = installedRoles(release, config);
  return roles.length > 0 ? [{ path: ROLES_FILE, content: `${JSON.stringify({ roles }, null, 2)}\n` }] : [];
}
