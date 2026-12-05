#!/usr/bin/env bash
# GitHub release vX.Y.Z with the same files as the GitLab one (downloaded from the GitLab generic registry,
# so both releases carry identical bytes). No GitHub Actions: runs on a machine logged in with `gh`.
#   GITLAB_TOKEN=glpat-… scripts/publish-github.sh 0.12.0
set -euo pipefail
cd "$(dirname "$0")/.."
V="${1:?version, ex. 0.12.0}"
GITLAB="${GITLAB_URL:-http://192.168.1.69:9080}"
API="$GITLAB/api/v4/projects/${GITLAB_PROJECT:-38}"
: "${GITLAB_TOKEN:?GITLAB_TOKEN (scope read_api) requis}"
D=$(mktemp -d)
curl -fsS -H "PRIVATE-TOKEN: $GITLAB_TOKEN" "$API/releases/v$V" | python3 -c '
import json, sys
for l in json.load(sys.stdin)["assets"]["links"]: print(l["name"])' > "$D/list"
while read -r f; do curl -fsS -H "PRIVATE-TOKEN: $GITLAB_TOKEN" -o "$D/$f" "$API/packages/generic/clem2k-ui/$V/$f"; done < "$D/list"
(cd "$D" && sha256sum -c SHA256SUMS --quiet) && echo "sommes de contrôle OK ($(wc -l < "$D/list") fichiers)"
python3 - "$V" > "$D/notes.md" <<'PY'
import re, sys
v = sys.argv[1]
log = open("CHANGELOG.md", encoding="utf-8").read()
m = re.search(r"^## " + re.escape(v) + r"\b.*?\n(.*?)(?=^## |\Z)", log, re.S | re.M)
print((m.group(1).strip() if m else "") + "\n\nPaquets et formats : voir docs/packages.md. Sommes de contrôle : SHA256SUMS.")
PY
if gh release view "v$V" -R clem2k/clem2k-ui >/dev/null 2>&1; then
  gh release upload "v$V" -R clem2k/clem2k-ui --clobber $(sed "s#^#$D/#" "$D/list")
else
  gh release create "v$V" -R clem2k/clem2k-ui --title "clem2k-ui v$V" --notes-file "$D/notes.md" --verify-tag $(sed "s#^#$D/#" "$D/list")
fi
rm -rf "$D"
