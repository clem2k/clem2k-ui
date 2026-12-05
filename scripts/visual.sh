#!/usr/bin/env bash
# Run the visual regression tests in the same Playwright image as the CI.
#   scripts/visual.sh            compare against tests/visual/__screenshots__
#   scripts/visual.sh --update   regenerate the baselines (after an intended visual change)
set -euo pipefail
cd "$(dirname "$0")/.."
IMAGE=mcr.microsoft.com/playwright:v1.65.1-noble
ARGS=""
[ "${1:-}" = "--update" ] && ARGS="--update-snapshots"
docker run --rm --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -e npm_config_cache=/tmp/.npm \
  -v "$PWD":/w -w /w "$IMAGE" \
  bash -c "npm ci --no-audit --no-fund >/dev/null && npx playwright test $ARGS"
