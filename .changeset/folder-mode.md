---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

A workspace may have no git. In a folder that is not a git repository, `init` and `doctor` work as usual, onboarding asks once whether git is wanted (a yes runs `git init`), and without it every git step for the workspace — commit offers, `git.setup`, branches, pull requests — is skipped with a one-line note. A git workspace is asked nothing new, targets keep their own git, and a workspace that runs `git init` later works as any git workspace.
