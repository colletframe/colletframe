---
'@colletframe/cli': minor
'@colletframe/workflow-feature': minor
---

ColletFrame's brand in the generated pages and the CLI. The `docs` page is styled with the brand's report style, design tokens, Mermaid themes and icons, shipped with the skill in `brand/` and put inline by `build-docs.mjs`; it carries the collet mark and "Made with ColletFrame". The CLI prints in the brand colours (truecolor, 256 or 16 colours, as the terminal declares) and shows the banner when it greets the user (`init`, `help`). No colour and no banner when the output is not a terminal or with `--json`; no colour with `NO_COLOR`. Only assets licensed for the product are shipped, each with its terms in `brand/LICENSE.md`.
