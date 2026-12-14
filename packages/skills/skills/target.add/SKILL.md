---
id: target.add
title: Connect target repositories
description: Use to connect the product's code repositories or folders to the workspace — during onboarding, or later when a new repository appears or a target path has to be fixed.
tier: balanced
---

# Connect targets

A target is a local folder the workspace works with: usually an already cloned git repository, sometimes just a folder (for example, documentation). ColletFrame clones nothing. Each target lives in two places:

- the **product map**, `collet.kb/knowledge/targets.md` — shared and committed: one section per target with its `id`, its kind, what it holds and its known links. This is where the agent and the human look to pick the targets of a task;
- `colletframe.targets.json` — this developer's file, in `.gitignore`: the same `id` with the local path, and nothing that describes the target.

A target's map section and its entry in the targets file are always written in the same run, so they never drift apart.

## Steps

1. **Precondition.** Tell the human that the repositories must already be cloned and that you will need their local paths. If the targets file or the product map already exists, show their targets and ask what to add or fix instead of starting over. A target described in the map but not yet in the targets file only needs its local path: do not describe it again.
2. **Where the repositories are.** Ask how the human wants to connect them:
   - **one by one** — a path for each repository or folder;
   - **from a parent folder** — one folder holding many clones, for example all the product's microservices. List its subfolders; every subfolder that is a git repository is a candidate. Show the list and ask the human to remove what does not belong to the product. Go on only with the confirmed list.
3. **Read each folder.**
   - The folder exists.
   - If it is a git repository: read the remote (`git remote get-url origin`) and the default branch, and check access to the remote (`git ls-remote --heads origin` or the hosting CLI's auth status). If there is no access, explain how to set it up; never ask for tokens or passwords.
   - Detect the stack and the build and test commands from the project files (package.json, build files, CI config, README).
   - Read the README and the code enough to say what the target holds, and which other targets it calls, is called by, or shares contracts, events or packages with.
4. **Propose each target** — its `id`, its kind and its map section — from what you read. The `id` is a short name, the same for the whole team; prefer the repository name. The kind is one of:
   - `frontend` — a web or desktop user interface;
   - `backend` — a service, an API or a worker;
   - `microservice` — one service of a product split into many, in its own repository;
   - `mobile` — a mobile app;
   - `infra` — infrastructure, deployment and CI configuration;
   - `docs` — documentation;
   - `tool` — a CLI, a developer tool or a library used by developers;
   - `brand` — a brand or design-assets repository. When it is the designer's target of a video workspace, it holds at least `BRAND.md` (the brand rules), `kit/VERSION` (the kit version), `kit/` (the static parts), `videos/<task-id>/` (the answers to design briefs) and `reviews/<task-id>.md` (the designer's reviews of renders). Video tasks only read it; only the designer writes it;
   - `video` — the studio of a video workspace: the recording container and its setup scripts, the scene project, the scene code of each video, the shared motion library, takes, music with its licences and timelines. The video agent writes it by plan steps. A video workspace has no demo target: what a video films is set up inside the recording container. The product a video is about is not a target either: it is the source of truth (`knowledge.setup`);
   - `other` — anything that fits none of the above.

   From a parent folder, show all the proposals as one table (id, kind, what it holds) and let the human correct any row. Ask whether anything else belongs to the product. Go on only after the human approves.
5. **Write the product map.** Add a section per approved target to `collet.kb/knowledge/targets.md` from the template below; create the file with its title if it does not exist. `Holds` is one or two sentences. `Links` lists only links you found or the human named, by target `id`; leave it empty when none are known. Mark guesses as guesses. Do not describe APIs, events or dependencies in detail: when a task needs that, the agent reads the code.
6. **Write the targets file.** Create `colletframe.targets.json` from the template below, or append to it: the `id` and the local path of each target. If a detected command had to be corrected, add it to the target explicitly (for example `"commands": { "test": "npm run test:unit" }`). Never store the remote, branch, stack or a description here, and never store secrets.

   If the `reverse` workflow is installed (`workflows` in `colletframe.json`), ask for each target whether it is the old system a task rewrites. If it is, add `"role": "legacy"`: the agent only reads a legacy target and never creates branches, commits or pull requests there. Other targets get no `role`.
7. **Conventions.** Run the `conventions.setup` skill for the targets you added.
8. **Summary.** Show what is connected and checked, and run `npx @colletframe/cli doctor --json`. The product map is shared: offer to commit it, following the git policy (`git.setup` skill).

## Template: a section of `collet.kb/knowledge/targets.md`

```markdown
# Product map

## billing
Kind: microservice
Holds: Issues invoices and tracks their payment; owns the invoices database.
Links: calls `customers` for billing addresses; publishes `invoice.paid`, consumed by `notifications`.

## notifications
Kind: microservice
Holds: Sends email and push notifications for the other services.
Links:
```

## Template: `colletframe.targets.json`

```json
{
  "targetsVersion": 1,
  "targets": [
    { "id": "<id from the product map>", "path": "<absolute local path>" },
    { "id": "<id>", "path": "<absolute local path>", "role": "legacy" }
  ]
}
```

## Notes

- Paths use forward slashes, also on Windows.
- The `id` is shared: it is the heading of the target's section in the product map, and the same in every developer's targets file. Tasks record a target by its git remote.
- An older targets file may still carry `kind`; the product map's `Kind:` is what counts. Remove `kind` from the targets file when you next touch the target.
- `doctor` reports a target that is in the targets file but not in the map, or the other way round.
- If the `.gitignore` of the workspace does not list `colletframe.targets.json`, add it.
