# Security policy

ColletFrame runs inside company repositories, so we treat its supply chain seriously:

- packages are published only from CI, with npm provenance;
- the runtime has no third-party dependencies and no install scripts;
- generated files are tracked by checksum in the workspace lock file.

## Reporting a vulnerability

Please do not open a public issue. Report vulnerabilities privately through GitHub's "Report a vulnerability" button on this repository's Security tab.
