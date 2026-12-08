#!/usr/bin/env bash
# Release steps for .github/workflows/release.yml. Every step is safe to re-run:
# it only does what is still missing for the version in packages/*/package.json.
#
#   scripts/release.sh publish       publish missing versions, create and push missing tags
#   scripts/release.sh move-latest   before 1.0, point latest at the new version
set -euo pipefail

version=$(node -p "require('./packages/cli/package.json').version")
names=()
for dir in packages/*/; do
  names+=("$(node -p "require('./${dir}package.json').name")")
done

# Seconds to wait for the registry to show a version that was just published.
REGISTRY_TIMEOUT=${REGISTRY_TIMEOUT:-600}
REGISTRY_INTERVAL=${REGISTRY_INTERVAL:-15}

on_npm() {
  npm view "$1" version --prefer-online >/dev/null 2>&1
}

# The registry can take minutes to show a new version; acting earlier silently skips it.
wait_for() {
  local spec=$1 waited=0
  until on_npm "$spec"; do
    if [ "$waited" -ge "$REGISTRY_TIMEOUT" ]; then
      echo "::error::$spec is still not visible on npm after ${REGISTRY_TIMEOUT}s. Re-run the workflow later."
      return 1
    fi
    echo "Waiting for $spec to appear on npm (${waited}s)…"
    sleep "$REGISTRY_INTERVAL"
    waited=$((waited + REGISTRY_INTERVAL))
  done
}

publish() {
  # Trusted publishing works only for packages that exist on npm. The first
  # version of a new package goes through the "Stage publish" workflow.
  local new=() missing=()
  for name in "${names[@]}"; do
    if ! on_npm "$name"; then new+=("$name"); continue; fi
    on_npm "$name@$version" || missing+=("$name")
  done
  if [ "${#new[@]}" -gt 0 ]; then
    echo "::warning::Not on npm yet: ${new[*]}. Run the Stage publish workflow for the first publish."
    exit 0
  fi

  if [ "${#missing[@]}" -gt 0 ]; then
    echo "Publishing $version: ${missing[*]}"
    # Publishes every package whose version is not in the registry yet.
    npx changeset publish
  else
    echo "Every package is already on npm at $version; nothing to publish."
  fi

  # Tags: create and push the ones that are missing, so a re-run completes a partial release.
  git config user.name 'github-actions[bot]'
  git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git fetch --quiet --tags origin
  local created=()
  for name in "${names[@]}"; do
    local tag="$name@$version"
    if ! git rev-parse -q --verify "refs/tags/$tag" >/dev/null; then
      git tag -a "$tag" -m "$tag"
      created+=("refs/tags/$tag")
    fi
  done
  if [ "${#created[@]}" -gt 0 ]; then
    git push origin "${created[@]}"
  else
    echo "Every release tag already exists."
  fi
}

move_latest() {
  case "$version" in
    0.*) ;;
    *) echo "1.0 or later: latest follows stable releases only."; return 0 ;;
  esac
  local failed=0
  for name in "${names[@]}"; do
    if ! wait_for "$name@$version"; then failed=1; continue; fi
    local latest
    latest=$(npm view "$name" dist-tags.latest --prefer-online 2>/dev/null || true)
    if [ "$latest" = "$version" ]; then
      echo "$name: latest is already $version."
    else
      npm dist-tag add "$name@$version" latest
    fi
  done
  return "$failed"
}

case "${1:-}" in
  publish) publish ;;
  move-latest) move_latest ;;
  *) echo "Usage: $0 publish|move-latest" >&2; exit 2 ;;
esac
