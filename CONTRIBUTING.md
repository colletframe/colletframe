# Contributing to ColletFrame

Thank you for your interest. ColletFrame is in early development, so please open an issue to discuss a change before sending a large pull request.

## Development setup

```sh
npm install
npm run check    # build, tests and the acceptance scenario
```

## Pull requests

- Keep each pull request focused on one change and include tests.
- Add a changeset describing user-visible changes: `npx changeset`. All `@colletframe/*` packages share one version.
- Changing the behaviour of a shipped skill is a **minor** change, even if no code changed: it changes what agents do.
- Never edit or remove a released migration. Add a new one instead.

## Developer Certificate of Origin

Contributions are accepted under the [Developer Certificate of Origin](https://developercertificate.org/). Sign off every commit to certify that you wrote the change or have the right to submit it under the project license:

```sh
git commit -s -m "Describe the change"
```

This adds a `Signed-off-by: Your Name <you@example.com>` line to the commit message. Contributions are licensed under the Apache License 2.0, the same license as the project.
