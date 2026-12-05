#!/usr/bin/env python3
"""Fail if a text / control colour misses its contrast floor in any theme (WCAG 2 ratios).

Rules (see docs/accessibility.md): text 4.5:1 (7:1 in the hc theme), control borders and
status icons 3:1. `grounds` are the backgrounds each colour is used on.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALL = ["bg-000", "bg-100", "bg-200", "bg-300"]
# (foreground, grounds, minimum, minimum in hc)
RULES = [
    ("ink", ALL + ["selection"], 4.5, 7), ("ink-strong", ALL + ["selection"], 4.5, 7),
    ("ink-muted", ALL, 4.5, 7), ("neon", ALL + ["selection"], 4.5, 7), ("neon-soft", ALL, 4.5, 7),
    ("bot-text", ALL, 4.5, 7), ("py-blue-text", ALL, 4.5, 7), ("py-yellow", ALL, 4.5, 7),
    ("on-neon", ["neon"], 4.5, 7), ("on-bot", ["bot"], 4.5, 4.5),
    ("line-strong", ALL, 3, 3), ("bot", ["bg-000", "bg-100", "bg-200"], 3, 3), ("py-blue", ["bg-000", "bg-100", "bg-200"], 3, 3),
]


def lum(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    def ch(c):
        c = int(c, 16) / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(h[i:i + 2]) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    x, y = sorted([lum(a), lum(b)])
    return (y + 0.05) / (x + 0.05)


# Text on glass: glass-fill composited over the worst backdrops a page can put behind it.
BACKDROPS = {"white": "#ffffff", "black": "#000000", "neon": "#3be81a", "py-yellow": "#ffd43b", "py-blue": "#4b8bbe"}
GLASS_TEXT = [("ink", 4.5, 7), ("ink-strong", 4.5, 7), ("ink-muted-glass", 4.5, 7), ("neon", 4.5, 7), ("bot-text-glass", 4.5, 7)]


def rgba(v):
    v = v.strip()
    if v.startswith("#"):
        h = v.lstrip("#")
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (1.0,)
    parts = [p.strip() for p in v[v.index("(") + 1:v.rindex(")")].split(",")]
    return tuple(float(p) for p in parts[:3]) + (float(parts[3]) if len(parts) > 3 else 1.0,)


def over(top, bottom_hex):
    r, g, b, a = rgba(top)
    br, bg, bb, _ = rgba(bottom_hex)
    return "#%02x%02x%02x" % tuple(round(a * x + (1 - a) * y) for x, y in zip((r, g, b), (br, bg, bb)))


def main():
    t = json.loads((ROOT / "tokens" / "tokens.json").read_text())
    themes = [x["id"] for x in t["color"]["themes"]]
    first = themes[0]
    val = {}
    for tok in t["color"]["tokens"]:
        v = tok["value"]
        val[tok["name"]] = {th: (v if isinstance(v, str) else v.get(th, v.get(first))) for th in themes}
    fails, checked = [], 0
    for th in themes:
        for fg, grounds, lo, lo_hc in RULES:
            need = lo_hc if th == "hc" else lo
            for g in grounds:
                a, b = val[fg][th], val[g][th]
                if not (a.startswith("#") and b.startswith("#")):
                    continue
                r = ratio(a, b); checked += 1
                if r < need:
                    fails.append(f"  {th:6} {fg:13} on {g:10} {r:5.2f}:1 < {need}:1")
    for th in themes:
        fill = val["glass-fill"][th]
        for name, hexv in BACKDROPS.items():
            ground = over(fill, hexv)
            for fg, lo, lo_hc in GLASS_TEXT:
                need = lo_hc if th == "hc" else lo
                r = ratio(val[fg][th], ground); checked += 1
                if r < need:
                    fails.append(f"  {th:6} {fg:15} on glass over {name:9} {r:5.2f}:1 < {need}:1")
    # terminal palette: every colour but black on the terminal background (bg-100); bright-black is for dim text (3:1)
    for tok in t.get("ansi", {}).get("tokens", []):
        if tok["name"] == "black":
            continue
        for th in themes:
            need = 3 if tok["name"] == "bright-black" else (7 if th == "hc" else 4.5)
            r = ratio(tok["value"][th], val["bg-100"][th]); checked += 1
            if r < need:
                fails.append(f"  {th:6} ansi {tok['name']:15} on bg-100 {r:5.2f}:1 < {need}:1")
    print(f"{checked} contrast pairs checked across {', '.join(themes)} (solid grounds + text on glass over 5 backdrops + terminal palette)")
    if fails:
        print("FAIL\n" + "\n".join(fails))
        sys.exit(1)
    print("OK")


if __name__ == "__main__":
    main()
