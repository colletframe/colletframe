---
id: roles.setup
title: Choose how each role is reached
description: Use when an installed workflow declares roles (a workflow lists it in its onboarding steps) and colletframe.json has no adapter for one of them, or when the team wants to change how a role — for example a designer or a product expert — is reached.
tier: fast
---

# Choose how each role is reached

Some stages need an answer from someone other than the person driving the task, for example the facts of a video from a product expert. A workflow package declares these **roles**; the stages ask a role, never a particular person or tool. How each role is reached is the **adapter** recorded in `colletframe.json` under `roles`, shared by the team. A role with no entry uses `person`.

| Adapter | How the role answers | Where |
|---|---|---|
| `person` | The agent writes the question into the task folder and asks the human to pass it on; the human brings the answer back. Always works. | every agent |
| `subagent` | An agent definition for the role answers in the same turn, from the knowledge it was given (docs, a target, the design kit). | every agent |
| `session` | A named neighbour session gets the question as a message; the task waits and resumes when the answer arrives. | Claude Code only |

**An agent answers; it never approves.** Whatever adapter a role has, sign-offs — the facts of a video, accepting a video, new brand elements — stay with the person.

## Steps

1. **Read the roles** from `.colletframe/roles.json`, written by `sync`: each role's `id`, `title`, what it answers (`does`) and the workflows that declare it. If the file does not exist, no installed workflow declares a role: say so and stop.
2. **Check yourself.** Read `roles` in `colletframe.json`. A role that already has an adapter is shown, not asked again, unless the human asked to change it.
3. **For each role without an adapter, ask** which adapter to use, explaining the three in one line each. Propose `person`. Offer `session` only when the workspace's agent is Claude Code (`agents` in `colletframe.json`).
4. **`subagent`: write the agent definition.** Ask where the role takes its knowledge from — docs, a target by its `id` in the product map, the design kit — and what it must never do. Write the definition from the template below, for the workspace's agent:
   - Claude Code: `.claude/agents/colletframe-role-<id with dots as hyphens>.md`;
   - Cursor: `.cursor/agents/colletframe-role-<id with dots as hyphens>.md`;
   - GitHub Copilot: `.github/agents/colletframe-role-<id with dots as hyphens>.agent.md`.

   The definition is personal, like the models' agent files: it may name local paths. If `.gitignore` does not list `.claude/agents/colletframe-*.md` (Claude Code), `.cursor/agents/colletframe-*.md` (Cursor) or `.github/agents/colletframe-*.agent.md` (Copilot), add it. Touch no other file in those folders.
5. **`session`: ask for the session's name** — the name the neighbour session shows in the list of sessions — and check that it is listed now. If it is not, say so; the human may still keep it.
6. **Write `roles`** in `colletframe.json`, keeping everything else in the file as it is:

   ```json
   "roles": {
     "designer": { "adapter": "person" },
     "product-expert": { "adapter": "subagent" },
     "reviewer": { "adapter": "session", "session": "Дизайнер" }
   }
   ```

   `colletframe.json` is shared: commit the change as far as the git policy allows (`git.setup` skill).
7. **Check:** run `npx @colletframe/cli doctor --json`. It warns about a role no installed workflow declares and about `session` outside Claude Code.

## Template: the agent definition of a role (`subagent`)

```markdown
---
name: colletframe-role-<id with dots as hyphens>
description: ColletFrame role <id> (<title>): <what it answers>. Asked by a ColletFrame stage; it answers, it never approves.
---

You answer as the <title> of this project. You answer <what it answers>.

Take your knowledge only from: <the docs, targets or kit the human named>. If the answer is not there, say so; never guess.

Answer the question you are given, point to where each part of the answer comes from, and return it to the main agent. You never approve, sign or accept anything: the person does. Never change files.
```
