#!/usr/bin/env bash
# Run the GitLab "check" job locally, in the same image, on a clean clone of the current commit.
# Useful when no GitLab runner is available, or before pushing.   Usage: scripts/ci-local.sh
set -euo pipefail
cd "$(dirname "$0")/.."
docker run --rm -v "$PWD":/repo:ro node:22-bookworm bash -c '
  set -e
  git config --global --add safe.directory "*"
  git clone -q /repo /w && cd /w
  awk "/^check:/{c=1} c && /^  script:/{f=1;next} f && /^  [a-z]/{exit} f && /^    - /{sub(/^    - /,\"\"); print}" .gitlab-ci.yml > /tmp/job.sh
  echo "== job check : $(wc -l < /tmp/job.sh) commandes"
  bash -e /tmp/job.sh
  echo "== check OK"'
echo "== visual (Playwright)"
scripts/visual.sh
