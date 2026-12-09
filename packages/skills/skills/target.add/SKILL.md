---
id: target.add
title: Connect target repositories
description: Use to connect the product's code repositories or folders to the workspace — during onboarding, or later when a new repository appears or a target path has to be fixed.
tier: balanced
---

# Connect targets

A target is a local folder the workspace works with: usually an already cloned git repository, sometimes just a folder (for example, documentation). ColletFrame clones nothing. Targets live in `colletframe.targets.json` in the workspace root; the file belongs to this developer and is in `.gitignore`.

## Steps

1. **Precondition.** Tell the human that the repositories must already be cloned and that you will need their local paths. If the targets file already exists, show its targets and ask what to add or fix instead of starting over.
2. **Project makeup.** Ask what the product consists of, and for each kind how many repositories or folders. Offer the kinds with their meaning:
   - `frontend` — a web or desktop user interface;
   - `backend` — a service, an API or a worker;
   - `mobile` — a mobile app;
   - `infra` — infrastructure, deployment and CI configuration;
   - `docs` — documentation;
   - `tool` — a CLI, a developer tool or a library used by developers;
   - `brand` — a brand or design-assets repository;
   - `other` — anything that fits none of the above.
3. **Confirm the list.** Show the list you collected and ask whether anything else belongs to the product. Go on only after the human confirms.
4. **Paths.** For each target, ask only for the local path. Nothing else.
5. **Check each folder.**
   - The folder exists.
   - If it is a git repository: read the remote (`git remote get-url origin`) and the default branch, and check access to the remote (`git ls-remote --heads origin` or the hosting CLI's auth status). If there is no access, explain how to set it up; never ask for tokens or passwords.
   - Detect the stack and the build and test commands from the project files (package.json, build files, CI config, README).
   - Show what you found and ask the human to confirm or correct it.
6. **Write the file.** Create `colletframe.targets.json` from the template below, or append to the existing one. `id` is a short local name the human agrees to; `kind` is one of `frontend`, `backend`, `mobile`, `infra`, `docs`, `tool`, `brand`, `other`. Store only what cannot be read from the folder: do not store the remote, branch or stack. If a detected command had to be corrected, add it to the target explicitly (for example `"commands": { "test": "npm run test:unit" }`). Never store secrets.

   If the `reverse` workflow is installed (`workflows` in `colletframe.json`), ask for each target whether it is the old system a task rewrites. If it is, add `"role": "legacy"`: the agent only reads a legacy target and never creates branches, commits or pull requests there. Other targets get no `role`.
7. **Conventions.** Run the `conventions.setup` skill for the targets you added.
8. **Summary.** Show what is connected and checked, and run `npx @colletframe/cli doctor --json`.

## Template

```json
{
  "targetsVersion": 1,
  "targets": [
    { "id": "<short-name>", "kind": "<frontend|backend|mobile|infra|docs|tool|brand|other>", "path": "<absolute local path>" },
    { "id": "<short-name>", "kind": "<kind>", "path": "<absolute local path>", "role": "legacy" }
  ]
}
```

## Notes

- Paths use forward slashes, also on Windows.
- Shared data never refers to the local `id`: in tasks, a target is recorded by its git remote, which is the same for the whole team.
- If the `.gitignore` of the workspace does not list `colletframe.targets.json`, add it.
