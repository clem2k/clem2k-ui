#!/usr/bin/env bash
# Install the GitLab runner of clem2k-ui on a Docker host (VISION by default) and retire the previous one.
#   GITLAB_TOKEN=glpat-… scripts/runner-setup.sh [ssh-host]
# Needs: a GitLab token with the `api` scope (never stored), ssh access to the Docker host, docker compose there.
set -euo pipefail
HOST="${1:-vision}"                       # ssh alias / user@host of the Docker server
GITLAB="${GITLAB_URL:-http://192.168.1.69:9080}"
PROJECT="${GITLAB_PROJECT:-38}"
NAME="${RUNNER_NAME:-vision-docker (clem2k-ui)}"
: "${GITLAB_TOKEN:?GITLAB_TOKEN (scope api) requis}"
ssh -o BatchMode=yes "$HOST" "docker info >/dev/null" || { echo "docker inaccessible sur $HOST pour cet utilisateur (groupe docker ?)"; exit 1; }
api() { curl -fsS -H "PRIVATE-TOKEN: $GITLAB_TOKEN" "$@"; }

echo "1/5 création du runner « $NAME » sur le projet $PROJECT"
REG=$(api -X POST "$GITLAB/api/v4/user/runners" --data-urlencode "runner_type=project_type" --data "project_id=$PROJECT" \
  --data-urlencode "description=$NAME" --data "run_untagged=true")
RID=$(printf '%s' "$REG" | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])')
RTOKEN=$(printf '%s' "$REG" | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')

echo "2/5 conteneur gitlab-runner sur $HOST"
ssh "$HOST" 'mkdir -p ~/clem2k-runner'
scp -q "$(dirname "$0")/../ci/runner/compose.yaml" "$HOST:clem2k-runner/compose.yaml"
ssh "$HOST" 'cd ~/clem2k-runner && { docker compose up -d 2>/dev/null || docker-compose up -d; }'

echo "3/5 enregistrement (exécuteur docker ; shm 2 Gio pour Chromium ; 2 jobs à la fois, 3 cœurs chacun)"
ssh "$HOST" "docker exec gitlab-runner-clem2k gitlab-runner register --non-interactive --url '$GITLAB' --token '$RTOKEN' \
  --name '$NAME' --executor docker --docker-image alpine:3 --docker-shm-size 2147483648 --docker-volumes /cache \
  --docker-pull-policy if-not-present --docker-cpus 3 && docker exec gitlab-runner-clem2k sed -i 's/^concurrent = .*/concurrent = 2/' /etc/gitlab-runner/config.toml \
  && docker restart gitlab-runner-clem2k >/dev/null"

echo "4/5 attente du runner $RID en ligne"
for _ in $(seq 30); do
  S=$(api "$GITLAB/api/v4/runners/$RID" | python3 -c 'import json,sys; print(json.load(sys.stdin)["status"])')
  [ "$S" = online ] && break; sleep 2
done
[ "$S" = online ] || { echo "runner $RID pas en ligne ($S)"; exit 1; }

echo "5/5 mise en pause des autres runners du projet"
api "$GITLAB/api/v4/projects/$PROJECT/runners" | python3 -c 'import json,sys; [print(r["id"]) for r in json.load(sys.stdin)]' | while read -r id; do
  [ "$id" = "$RID" ] && continue
  api -X PUT "$GITLAB/api/v4/runners/$id" --data "paused=true" >/dev/null && echo "  runner $id en pause"
done
echo "ok : runner $RID ($NAME) sur $HOST"
