#!/usr/bin/env python3
"""Copy the self-hosted fonts from the @fontsource packages (npm devDependencies) into fonts/
and list them in tokens/tokens.json (type.fonts). Run after changing FONTS, then npm run build.

Browsers download a subset only when the page uses a character of its unicode-range,
so extra scripts (Cyrillic, Greek, Vietnamese) cost nothing on a French page.
"""
import json, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONTS = [  # package, family, (weight, style)…, subsets
    ("jetbrains-mono", "JetBrains Mono", [("400", "normal"), ("600", "normal"), ("700", "normal"), ("400", "italic")],
     ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek", "vietnamese"]),
    ("atkinson-hyperlegible-next", "Atkinson Hyperlegible Next", [("400", "normal"), ("700", "normal"), ("400", "italic")],
     ["latin", "latin-ext"]),
    # Atkinson has no Cyrillic / Greek / Vietnamese: Noto Sans covers them for long-form text (same proportions, very legible).
    ("noto-sans", "Noto Sans", [("400", "normal"), ("700", "normal"), ("400", "italic")],
     ["cyrillic", "cyrillic-ext", "greek", "greek-ext", "vietnamese"]),
]
QT = ("jetbrains-mono", [("400", "normal"), ("600", "normal"), ("700", "normal")], ["latin", "latin-ext", "cyrillic", "greek"])


def main():
    out, faces = ROOT / "fonts", []
    (out / "qt").mkdir(parents=True, exist_ok=True)
    for pkg, family, specs, subsets in FONTS:
        base = ROOT / "node_modules" / "@fontsource" / pkg
        uni = json.loads((base / "unicode.json").read_text())
        for weight, style in specs:
            for sub in subsets:
                name = f"{pkg}-{sub}-{weight}-{style}.woff2"
                shutil.copy(base / "files" / name, out / name)
                faces.append({"family": family, "file": f"fonts/{name}", "weight": weight, "style": style,
                              "unicodeRange": ", ".join(uni[sub].split(","))})
        shutil.copy(base / "LICENSE", out / f"LICENSE-{pkg}.txt")
    pkg, specs, subsets = QT
    for weight, style in specs:
        for sub in subsets:  # Qt reads .woff reliably; it ignores unicode-range and merges the files by family
            name = f"{pkg}-{sub}-{weight}-{style}.woff"
            shutil.copy(ROOT / "node_modules" / "@fontsource" / pkg / "files" / name, out / "qt" / name)
    tokens_path = ROOT / "tokens" / "tokens.json"
    t = json.loads(tokens_path.read_text())
    t["type"]["fonts"] = faces
    tokens_path.write_text(json.dumps(t, ensure_ascii=False, indent=1))
    print(f"{len(faces)} @font-face entries, Qt: {len(specs) * len(subsets)} woff")


if __name__ == "__main__":
    main()
