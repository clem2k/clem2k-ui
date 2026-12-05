#!/usr/bin/env bash
# Replay the CI release job (package building only, nothing published) in the same Docker image, before tagging.
set -euo pipefail
cd "$(dirname "$0")/.."
docker run --rm -v "$PWD":/src:ro node:22-bookworm bash -c '
  set -e; cp -r /src /w; cd /w; rm -rf build node_modules
  apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends python3-venv default-jdk-headless cargo ruby zip >/dev/null 2>&1
  python3 -m venv /tmp/py && /tmp/py/bin/pip install -q build && export PATH="/tmp/py/bin:$PATH"
  scripts/package.sh'
