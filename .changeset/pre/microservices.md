---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

Microservices and many repositories.

- A new target kind, `microservice`: one service of a product split into many, in its own repository.
- The product map `collet.kb/knowledge/targets.md` is the source of the target descriptions. Each target has a `## <id>` section with `Kind:`, `Holds:` (one or two sentences) and `Links:`. `target.add` proposes the section from the README and the code and writes it, after the human approves, in the same run as the target's entry in `colletframe.targets.json`.
- `colletframe.targets.json` needs only `id` and `path`; `kind` is optional there, and older files stay valid. `doctor` warns about a target missing from either file, a missing map while targets exist, and an unknown `Kind:`.
- `target.add` can connect every repository in a parent folder of clones in one run, after the human confirms the list. ColletFrame still clones nothing.
- `task.new` proposes the task's targets from the product map and records the confirmed set; `onboarding` fills in the links between targets; `conventions.setup` reads the kind from the map.
