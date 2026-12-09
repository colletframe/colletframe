import type { WorkspaceConfig } from './config.js';
import { CONFIG_FILE } from './constants.js';
import { ColletError } from './errors.js';
import type { GeneratedFile, Release, Skill, Workflow } from './model.js';

/** Where `sync` puts the chain of each installed workflow, for the skills that follow it. */
export const WORKFLOWS_DIR = '.colletframe/workflows';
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

/** The workflows a list of names installs: each one and every workflow it builds on, without repeats. */
export function resolveWorkflows(release: Release, names: readonly string[]): Workflow[] {
  const result: Workflow[] = [];
  const add = (name: string, wanted: string, seen: string[]) => {
    if (seen.includes(name)) {
      throw new ColletError('CF_UNKNOWN_WORKFLOW', `Workflow "${name}" builds on itself (${[...seen, name].join(' → ')})`);
    }
    const workflow = find(release, name, wanted);
    if (workflow.extends) add(workflow.extends, `extended by ${name}`, [...seen, name]);
    if (!result.includes(workflow)) result.push(workflow);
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
  const available = new Set([...release.skills, ...resolveWorkflows(release, [workflow.name]).flatMap((w) => w.skills)].map((s) => s.id));
  const problems: string[] = [];
  if (workflow.stages.length === 0) problems.push(`workflow "${workflow.name}" has no stages`);
  for (const stage of workflow.stages) {
    if (!available.has(stage.skill)) problems.push(`workflow "${workflow.name}": stage skill "${stage.skill}" is not shipped`);
    if (stage.done.trim() === '') problems.push(`workflow "${workflow.name}": stage "${stage.skill}" does not say when it is done`);
  }
  return problems;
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
      },
      null,
      2,
    )}\n`,
  })), ...vendor];
}
