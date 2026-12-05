#!/usr/bin/env bash
# Run the Orca screen reader test in the CI image (Docker): Orca + Chromium + virtual display.
set -euo pipefail
cd "$(dirname "$0")/.."
docker run --rm --ipc=host -v "$PWD":/w -w /w mcr.microsoft.com/playwright:v1.65.1-noble bash -c \
  "apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends orca at-spi2-core dbus-x11 xvfb >/dev/null \
   && npm ci --no-audit --no-fund >/dev/null && node tests/screenreader/orca.mjs; s=\$?; chown -R -h $(id -u):$(id -g) test-results node_modules 2>/dev/null; exit \$s"
