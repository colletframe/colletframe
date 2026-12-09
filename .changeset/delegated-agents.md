---
'@colletframe/core': minor
'@colletframe/skills': minor
---

Bounded parts of the stages run as separate agents on the model of their tier. A new skill, `models.setup`, run by `onboarding`, records in the per-developer `colletframe.models.json` which model each tier (`fast`, `balanced`, `deep`) means for each agent driver and the tier of each delegated agent. Skills mark a hand-over as `{{agent <id>}}`; `sync` expands it into one standard instruction: read the file, take the agent's tier and the tier's model, start the agent on it, or do the work yourself without subagents. `task.new` hands the source check to `task-new.source-check`; `update-kb.point` the classification to `update-kb.classify`; `update-kb.convention` and `update-kb.rule` the formulation to `update-kb.write`. `doctor` warns when the file is missing (`CF_MODELS_MISSING`) and checks its shape (`CF_MODELS_INVALID`). Migration `0005-models-file-ignored` adds the file to `.gitignore`.
