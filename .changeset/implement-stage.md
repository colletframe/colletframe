---
'@colletframe/workflow-feature': minor
---

The feature workflow gets its `implement` stage. The skill asks whether to confirm step by step or all at once, then does the plan steps in order, each by a separate `implement.step` agent that gets only the step, the scenarios it names, the conventions it lists, the application rules and its target, changes only what the step says and returns questions instead of guessing. Each step is checked against "Done when" and confirmed by the human; progress lives in the steps' `Status:` lines, so work resumes from the first `todo` step. A wrong plan is changed by the plan rules before going on. After the last step it creates one pull request per changed target as `pr.create` in the git policy allows, and says that `review-fix` can start once comments are in.
