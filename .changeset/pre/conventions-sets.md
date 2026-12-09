---
'@colletframe/core': minor
'@colletframe/skills': minor
---

A conventions set is now a folder of short lists: `common.md`, always read, with a "Read also" table, and case files, each read only when its "Read when" condition holds. A convention is one short imperative line. `conventions.setup` creates sets in this format. Migration `0004-conventions-common` renames every `conventions/<set>/README.md` to `common.md` and adds the empty "Read also" table; it never overwrites an existing `common.md`. The generated `CLAUDE.md` describes the format.
