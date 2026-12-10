#!/bin/sh
# Runs Vitest inside a pinned Playwright image so screenshots match locally and in CI.
# Keep the tag in sync with the playwright devDependency.
set -e
IMAGE=mcr.microsoft.com/playwright:v1.65.1-noble

# Rootless podman (e.g. via podman-docker): map the host user to the same uid in the container, so
# --user below means the same thing as under docker. Docker ignores this.
export PODMAN_USERNS=keep-id

# Mounted at the same path so pnpm's absolute symlinks resolve inside the container.
exec docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" -e HOME=/tmp -e CI \
  -v "$PWD:$PWD" -w "$PWD" \
  "$IMAGE" node node_modules/vitest/vitest.mjs run "$@"
