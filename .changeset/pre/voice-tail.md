---
'@colletframe/workflow-video': patch
---

The voice no longer keeps a take that runs on past its line. The model sometimes adds a sound after a short pause at the end of a line, and the recogniser that chooses between takes could miss it. Now any sound more than 0.3 s after the line's last recognised word counts as an extra word, so a take without such a tail wins. If every take has one, the chosen take is cut just after the line. `speak` says so: `the chosen take ran on past the line: cut the tail at <s> s`.
