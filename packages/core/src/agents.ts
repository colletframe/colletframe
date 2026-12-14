import { MODELS_FILE } from './constants.js';
import { ColletError } from './errors.js';
import type { ModelTier } from './model.js';

/** A bounded part of a stage that runs as a separate agent, on the model of its tier. */
export interface DelegatedAgent {
  id: string;
  stage: string;
  does: string;
  defaultTier: ModelTier;
}

/** Every delegated agent of the shipped skills. `colletframe.models.json` sets the tier of each. */
export const DELEGATED_AGENTS: readonly DelegatedAgent[] = [
  { id: 'task-new.source-check', stage: 'task.new', does: 'checks requirements.feature against source.md in both directions', defaultTier: 'balanced' },
  { id: 'plan.explore', stage: 'plan', does: "reads the targets' code and returns what the plan needs", defaultTier: 'fast' },
  { id: 'plan.check', stage: 'plan', does: 'checks the plan for @FR coverage, conventions and application rules', defaultTier: 'balanced' },
  { id: 'plan-review.review', stage: 'plan-review', does: 'the independent review of the plan', defaultTier: 'deep' },
  { id: 'implement.step', stage: 'implement', does: 'does one plan step', defaultTier: 'balanced' },
  { id: 'review-fix.fix', stage: 'review-fix', does: 'makes the approved fix for one comment', defaultTier: 'balanced' },
  { id: 'update-kb.classify', stage: 'update-kb.point', does: 'decides: convention, rule or nothing to learn', defaultTier: 'fast' },
  {
    id: 'update-kb.write',
    stage: 'update-kb.convention, update-kb.rule',
    does: 'formulates the entry, makes it impersonal, finds duplicates and merges',
    defaultTier: 'balanced',
  },
  { id: 'docs.diagrams', stage: 'docs', does: "reads the task's artifacts and diffs and writes the diagrams", defaultTier: 'balanced' },
  {
    id: 'reverse.scan',
    stage: 'reverse',
    does: 'reads the legacy code in the scope of the task and describes its behaviour as @L scenarios with code references',
    defaultTier: 'balanced',
  },
  {
    id: 'reverse.check',
    stage: 'reverse',
    does: 'walks the relevant legacy code independently and maps every place to the @L scenarios that cover it',
    defaultTier: 'deep',
  },
  {
    id: 'video-plan-review.review',
    stage: 'video.plan-review',
    does: 'the independent review of a video plan: secrecy, brand, voice limits, format',
    defaultTier: 'balanced',
  },
  {
    id: 'video.design-brief.make',
    stage: 'video.design-brief',
    does: 'makes one work item of a design brief from its context package, only from the existing kit',
    defaultTier: 'balanced',
  },
  { id: 'video-implement.step', stage: 'video.implement', does: 'does one build step of a video in the studio target', defaultTier: 'balanced' },
];

/** `{{agent <id>}}` in a skill marks a place that hands work to a delegated agent. */
export const AGENT_MARKER = /\{\{agent ([a-z0-9.-]+)\}\}/g;

/** The instruction every hand-over to an agent carries, in the same words everywhere. */
export function delegationText(agent: DelegatedAgent): string {
  return (
    `Hand this to the agent \`${agent.id}\` (default tier \`${agent.defaultTier}\`): read \`${MODELS_FILE}\`; ` +
    `take this agent's tier from \`agents["${agent.id}"]\`, or \`${agent.defaultTier}\` if it is not there; ` +
    `take that tier's model for this agent driver from \`tiers.<tier>\`; start the agent on that model ` +
    `(in Claude Code: a subagent with that model; in Cursor: the subagent \`colletframe-${agent.id.replace(/\./g, '-')}\` ` +
    `from \`.cursor/agents/\`; in GitHub Copilot: the custom agent \`colletframe-${agent.id.replace(/\./g, '-')}\` ` +
    `from \`.github/agents/\`; \`models.setup\` writes both with that model) and give it what it needs. If \`${MODELS_FILE}\` is missing, ` +
    `run the \`models.setup\` skill first. If you cannot start an agent or choose its model, do this work yourself.`
  );
}

/** Replaces every `{{agent <id>}}` marker with the delegation instruction for that agent. */
export function expandAgents(body: string, origin: string): string {
  return body.replace(AGENT_MARKER, (_, id: string) => {
    const agent = DELEGATED_AGENTS.find((a) => a.id === id);
    if (!agent) {
      throw new ColletError('CF_UNKNOWN_DELEGATED_AGENT', `${origin}: unknown delegated agent "${id}"`, {
        hint: `Use one of: ${DELEGATED_AGENTS.map((a) => a.id).join(', ')}.`,
      });
    }
    return delegationText(agent);
  });
}
