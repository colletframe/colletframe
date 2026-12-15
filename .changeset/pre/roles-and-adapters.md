---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

Roles and adapters. A workflow package can declare roles — someone other than the person driving the task whom a stage asks, such as a designer or a product expert — in `workflow.json` (`roles`), and its skills ask a role with `{{role <id>}}`, never naming how it is reached. `colletframe.json` names an adapter per role under `roles`: `person` (the default; the question is written into the task folder and the human passes it on), `subagent` (an agent definition answers in the same turn) or `session` (a named neighbour session, Claude Code only; the task history shows "waiting for <role>" and the stage resumes when the answer arrives). The new base skill `roles.setup` asks for the adapters and writes the subagent definitions; `sync` lists the installed roles in `.colletframe/roles.json`; `doctor` warns about a role no installed workflow declares and about `session` outside Claude Code. Every answer is recorded with who gave it, and an agent's answer is never a sign-off.
