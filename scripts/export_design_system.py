#!/usr/bin/env python3
"""Export the Claude design system ("clem2k" Design System artifact) from this repo.

The repo is the single source of truth. This writes build/design-system/project/<path> files,
laid out as the Design System artifact type expects, ready to be published to the artifact
(ask Claude: "synchronise le design system depuis clem2k-ui"). Nothing in the artifact is
edited by hand any more.

    python3 scripts/export_design_system.py            # after npm run build
"""
import json, re, shutil, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "build" / "design-system" / "project"
DS = ROOT / "design-system"

# repo wording -> artifact wording (paths differ: the artifact keeps images as asset groups)
PATHS = [("`assets/logo/`", "`assets/Logo/`"), ("`dist/icons/` (et `dist/icons.svg`)", "`assets/Icons/`")]


def components_from_docs():
    text = (ROOT / "docs" / "components.md").read_text(encoding="utf-8")
    out = {}
    for m in re.finditer(r"^### (\w+)\n\n(.*?)(?=^### |^## |\Z)", text, re.S | re.M):
        out[m.group(1)] = f"# {m.group(1)}\n\n{m.group(2).strip()}\n"
    return out


def brand_readme():
    text = (ROOT / "docs" / "brand.md").read_text(encoding="utf-8")
    text = re.sub(r"\A# [^\n]*\n\n>[^\n]*\n\n", "", text)  # title + source note: the page shows its own title
    for a, b in PATHS:
        text = text.replace(a, b)
    version = json.loads((ROOT / "package.json").read_text())["version"]
    return text.rstrip() + f"\n\n---\n\nGénéré depuis [clem2k-ui](https://github.com/clem2k/clem2k-ui) v{version}. Modifier le dépôt, pas cette page.\n"


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "components").mkdir(parents=True)
    w = lambda rel, text: ((OUT / rel).parent.mkdir(parents=True, exist_ok=True), (OUT / rel).write_text(text, encoding="utf-8"))
    w("README.md", brand_readme())
    shutil.copy(ROOT / "tokens" / "tokens.json", OUT / "tokens.json")
    shutil.copy(ROOT / "dist" / "clem2k.js", OUT / "components" / "bundle.js")
    shutil.copy(ROOT / "src" / "clem2k.css", OUT / "components" / "bundle.css")
    shutil.copy(ROOT / "src" / "clem2k.d.ts", OUT / "components" / "index.d.ts")
    (OUT / "fonts").mkdir()
    for f in json.loads((ROOT / "tokens" / "tokens.json").read_text())["type"].get("fonts", []):
        shutil.copy(ROOT / f["file"], OUT / f["file"])
    docs = components_from_docs()
    previews = {p.stem: p for p in (DS / "previews").glob("*.html")}
    missing = [n for n in docs if n not in previews]
    if missing:
        raise SystemExit(f"preview missing for: {missing}")
    for name, md in docs.items():
        w(f"components/{name}/README.md", md)
    for name, p in previews.items():
        shutil.copy(p, (OUT / "components" / name).mkdir(parents=True, exist_ok=True) or OUT / "components" / name / "preview.html")
    # vanilla version: the doc, the script, and each component's vanilla recipe next to its React preview
    w("vanilla/README.md", (ROOT / "docs" / "vanilla.md").read_text(encoding="utf-8"))
    shutil.copy(ROOT / "dist" / "clem2k-vanilla.js", OUT / "vanilla" / "clem2k-vanilla.js")
    for p in (DS / "previews-vanilla").glob("*.html"):
        shutil.copy(p, (OUT / "components" / p.stem).mkdir(parents=True, exist_ok=True) or OUT / "components" / p.stem / "vanilla.html")
    for readme in (DS / "assets").glob("*/README.md"):
        w(f"assets/{readme.parent.name}/README.md", readme.read_text(encoding="utf-8"))
    # ink-filled copies of the icons for the design system's "Icons" asset group (an <img> cannot inherit colour)
    ink = json.loads((ROOT / "dist" / "tokens.json").read_text())["themes"]["dark"]["ink"]
    up = ROOT / "build" / "design-system" / "assets-upload" / "Icons"
    up.mkdir(parents=True, exist_ok=True)
    for svg in sorted((ROOT / "dist" / "icons").glob("*.svg")):
        (up / svg.name).write_text(svg.read_text().replace('fill="currentColor"', f'fill="{ink}"'))
    index = json.loads((DS / "index.json").read_text())
    known = set(index["assetGroups"]["Icons"]["files"])
    todo = sorted(p.name for p in up.glob("*.svg") if p.name not in known)
    if todo:
        print(f"icons not yet uploaded to the design system ({len(todo)}): {', '.join(todo)}")
    version = json.loads((ROOT / "package.json").read_text())["version"]
    index["lastChange"] = {"by": "Clem", "at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                           "via": "clem2k-ui", "note": f"Synchronisé depuis clem2k-ui v{version}"}
    (OUT / "design-system.json").write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")
    files = sorted(str(p.relative_to(OUT.parent)) for p in OUT.rglob("*") if p.is_file())
    print(f"{len(files)} files in build/design-system/ ({len(docs)} components)")


if __name__ == "__main__":
    main()
