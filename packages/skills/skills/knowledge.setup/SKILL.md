---
id: knowledge.setup
title: Connect the source of truth
description: Use to choose and connect where the project's documentation comes from (Atlassian through MCP, a local wiki in the workspace, or manual), or to check this developer's access to it.
tier: balanced
---

# Connect the source of truth

The source of truth is where the project's documentation lives: requirements, product description, architecture. It is recorded in `colletframe.knowledge.json` in the workspace root. Unlike the targets file, this file is **shared by the team and committed**: a project usually keeps its documentation in one place. It never contains secrets; each person connects their own access.

## Adapters

| Adapter | How it works |
|---|---|
| `atlassian-mcp` | Documentation is in Confluence; you read it through the Atlassian MCP server connected in this developer's agent. |
| `local-wiki` | Documentation lives in the workspace's own `wiki/` folder as markdown pages in git. You maintain it: read it, add to it and update it as tasks go; the changes are reviewed with the task. |
| `manual` | The human provides information when you ask: pasted text, or files put into `collet.kb/knowledge/`. |

## Steps

1. **Check yourself.** Does `colletframe.knowledge.json` exist?
2. **It exists** (someone on the team already chose). Do not ask about the choice. Check only this developer's access:
   - `atlassian-mcp`: the Atlassian MCP server is connected and the configured spaces or pages are visible. If not, explain how to connect the server in their agent and sign in, then check again.
   - `local-wiki`: the folder exists.
   - `manual`: nothing to check.
3. **It does not exist.** Ask where documentation should come from: Atlassian (through MCP), a local wiki in the workspace, or manual.
   - Atlassian: find the site and the spaces or root pages yourself through MCP; the human only confirms. Check access.
   - Local wiki: if the folder does not exist, create it with an `index.md` that links one page per target (`<target-id>.md`, each with a one-line description).
4. **Write the file** from the template and offer to commit it on a separate branch with a pull request, so others find it when they onboard. Follow the git policy (`git.setup` skill).

## Templates

Atlassian:

```json
{
  "knowledgeVersion": 1,
  "source": {
    "adapter": "atlassian-mcp",
    "site": "<site>.atlassian.net",
    "spaces": ["<SPACE>"],
    "rootPages": ["<page title>"]
  }
}
```

Local wiki:

```json
{
  "knowledgeVersion": 1,
  "source": { "adapter": "local-wiki", "path": "wiki" }
}
```

Manual:

```json
{
  "knowledgeVersion": 1,
  "source": { "adapter": "manual" }
}
```
