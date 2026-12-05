#!/usr/bin/env bash
# Publish build/packages/ to the GitLab project (release CI job, on a vX.Y.Z tag; CI_JOB_TOKEN, no personal token):
#   generic package registry (every file), npm and PyPI registries, NuGet registry, and the GitLab release itself.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${CI_COMMIT_TAG:?run in the release CI job (tag vX.Y.Z)}"
V=${CI_COMMIT_TAG#v}
API="$CI_API_V4_URL/projects/$CI_PROJECT_ID"
PKG=build/packages
GEN="$API/packages/generic/clem2k-ui/$V"
warn() { echo "  ! $*"; }

echo "== registre générique"
for f in "$PKG"/*; do
  curl -fsS --retry 2 -H "JOB-TOKEN: $CI_JOB_TOKEN" --upload-file "$f" "$GEN/$(basename "$f")" >/dev/null && echo "  $(basename "$f")"
done

echo "== registre npm"
REG="${API}/packages/npm/"
printf '//%s:_authToken=%s\n' "${REG#*://}" "$CI_JOB_TOKEN" > /tmp/npmrc
npm publish "$PKG/clem2k-ui-$V.tgz" --registry "$REG" --userconfig /tmp/npmrc || warn "npm : publication refusée (version déjà publiée ?)"
rm -f /tmp/npmrc

echo "== registre PyPI"
python3 -m venv /tmp/tw && /tmp/tw/bin/pip install -q twine
TWINE_USERNAME=gitlab-ci-token TWINE_PASSWORD="$CI_JOB_TOKEN" /tmp/tw/bin/twine upload --non-interactive --skip-existing \
  --repository-url "$API/packages/pypi" "$PKG"/clem2k_ui-"$V"* || warn "PyPI : publication refusée"

echo "== registre NuGet"
curl -fsS -u "gitlab-ci-token:$CI_JOB_TOKEN" -X PUT -F "package=@$PKG/Clem2k.Tokens.$V.nupkg" "$API/packages/nuget/" >/dev/null \
  && echo "  Clem2k.Tokens $V" || warn "NuGet : publication refusée"

echo "== release $CI_COMMIT_TAG"
python3 - "$V" "$GEN" "$PKG" > /tmp/release.json <<'PY'
import json, os, re, sys
v, gen, pkg = sys.argv[1:4]
log = open("CHANGELOG.md", encoding="utf-8").read()
m = re.search(r"^## " + re.escape(v) + r"\b.*?\n(.*?)(?=^## |\Z)", log, re.S | re.M)
notes = (m.group(1).strip() if m else "") + "\n\nPaquets et formats : voir docs/packages.md. Sommes de contrôle : SHA256SUMS."
kind = lambda f: "package" if f.endswith((".tgz", ".whl", ".crate", ".gem", ".jar", ".nupkg", ".vsix")) else "other"
links = [{"name": f, "url": f"{gen}/{f}", "direct_asset_path": f"/{f}", "link_type": kind(f)} for f in sorted(os.listdir(pkg))]
print(json.dumps({"name": f"clem2k-ui v{v}", "tag_name": f"v{v}", "description": notes, "assets": {"links": links}}))
PY
code=$(curl -sS -o /tmp/release.out -w '%{http_code}' -H "JOB-TOKEN: $CI_JOB_TOKEN" -H "Content-Type: application/json" \
  --data @/tmp/release.json "$API/releases")
if [ "$code" = 201 ]; then echo "  release créée"
elif [ "$code" = 409 ]; then echo "  release déjà là (job relancé) : inchangée"
else echo "  échec $code : $(cat /tmp/release.out)"; exit 1; fi
