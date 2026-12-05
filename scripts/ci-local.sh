#!/usr/bin/env bash
# Rejoue la CI GitLab en local, dans les mêmes images, sur un clone propre du commit courant
# (+ fichiers non commités des références visuelles). Utile sans runner GitLab ou avant de pousser.
#   scripts/ci-local.sh            # jobs check, python, visual
#   scripts/ci-local.sh python     # un seul job
set -euo pipefail
cd "$(dirname "$0")/.."
run_job() {  # $1 = job name, $2 = image
  echo "== job $1 ($2)"
  docker run --rm -v "$PWD":/repo:ro "$2" bash -c '
    set -e
    command -v git >/dev/null || (apt-get update -qq && apt-get install -y -qq git >/dev/null)
    git config --global --add safe.directory "*"
    git clone -q /repo /w && cd /w
    awk -v job="'"$1"':" "\$0==job{c=1;next} c && /^[a-z]/{exit} c && /^  script:/{f=1;next} f && /^  [a-z]/{exit} f && /^    - /{sub(/^    - /,\"\"); print}" .gitlab-ci.yml > /tmp/job.sh
    echo "   $(wc -l < /tmp/job.sh) commandes"
    bash -e /tmp/job.sh'
  echo "== $1 OK"
}
JOBS="${1:-check python visual}"
for j in $JOBS; do
  case $j in
    check) run_job check node:22-bookworm ;;
    python) run_job python python:3.12-bookworm ;;
    visual) echo "== job visual (Playwright)"; scripts/visual.sh; echo "== visual OK" ;;
  esac
done
