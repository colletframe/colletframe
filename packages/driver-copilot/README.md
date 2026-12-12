# @colletframe/driver-copilot

ColletFrame driver for GitHub Copilot: packages neutral skills into Copilot skills in `.github/skills/` and generates `.github/copilot-instructions.md` with the start rules and the registry of every skill. It works with Copilot's agent mode in VS Code and Visual Studio and with the Copilot CLI; the Copilot cloud agent is not supported.

ColletFrame writes only its own files in `.github/`: the instructions file and the `colletframe-*` skills. Workflows and anything else there belong to the project. The personal custom agents `.github/agents/colletframe-<agent>.agent.md`, which choose the model of each delegated agent, are written by the `models.setup` skill and kept out of git.

Part of [ColletFrame](https://github.com/colletframe/colletframe). Website and docs: [colletframe.web.app](https://colletframe.web.app), guides: [colletframe.web.app/guides](https://colletframe.web.app/guides). Licensed under Apache-2.0.
