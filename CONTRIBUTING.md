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

## Releases

Maintainers release through GitHub Actions; nobody publishes from a laptop.

1. Merged changesets make the Release workflow open a "Version packages" pull request.
2. Merging it publishes every new `@colletframe/*` version with npm trusted publishing (OIDC) and provenance. The repository stores no npm token.
3. A package that is not on npm yet cannot use trusted publishing. Run the **Stage publish** workflow by hand, approve the staged packages on npmjs.com with 2FA, then add a trusted publisher for each package (repository `colletframe/colletframe`, workflow `release.yml`).
4. Before 1.0 the Release workflow also moves the `latest` dist-tag to each new version. The trusted publisher of every package must allow `npm dist-tag` for that.
5. Every release step is safe to re-run: it publishes only missing versions, pushes only missing tags and waits for npm to show a new version before moving `latest`. If a release stops halfway, re-run the Release workflow.

## Developer Certificate of Origin

Contributions are accepted under the [Developer Certificate of Origin](https://developercertificate.org/). Sign off every commit to certify that you wrote the change or have the right to submit it under the project license:

```sh
git commit -s -m "Describe the change"
```

This adds a `Signed-off-by: Your Name <you@example.com>` line to the commit message. Contributions are licensed under the Apache License 2.0, the same license as the project.
