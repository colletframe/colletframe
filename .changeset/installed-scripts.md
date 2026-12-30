---
'@colletframe/workflow-video': patch
---

Updating ColletFrame is enough to get engine and voice fixes: the Docker images do not have to be built again. The images hold a copy of the scripts from the day they were built, and that copy went on running after an update. Every run now uses the installed scripts. This also brings the voice fix of 0.1.0-beta.7 (a take that runs on past its line) to anyone who updated without building the voice image again.
