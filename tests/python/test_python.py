"""Python side of clem2k-ui: tokens, QSS, icons and the Qt integration (PySide6, offscreen)."""
import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "python"))
import clem2k_ui  # noqa: E402


def test_tokens_and_icons():
    assert clem2k_ui.tokens("dark")["neon"] == "#3be81a"
    assert clem2k_ui.tokens("light")["neon"] == "#156b08"
    svg = clem2k_ui.icon_svg("tie", 16, "#3be81a")
    assert 'width="12"' in svg and 'fill="#3be81a"' in svg
    for theme in ("dark", "hc", "light", "kawaii"):
        assert "QPushButton" in clem2k_ui.qss(theme)


def test_ansi_palette():
    for theme in ("dark", "light", "hc", "kawaii"):
        a = clem2k_ui.ansi(theme)
        assert len(a) == 16 and all(v.startswith("#") for v in a.values())
    assert clem2k_ui.ansi()["green"] == "#3be81a"


def test_head_tags_vanilla():
    tags = clem2k_ui.head_tags("/ck", vanilla=True, theme="auto")
    assert '<script src="/ck/clem2k-vanilla.js" defer></script>' in tags and "react" not in tags
    assert (clem2k_ui.STATIC_DIR / "clem2k-vanilla.js").exists()
    with pytest.raises(ValueError):
        clem2k_ui.head_tags(react=True, vanilla=True)


@pytest.fixture(scope="module")
def qapp():
    pytest.importorskip("PySide6")
    os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
    from PySide6.QtWidgets import QApplication
    return QApplication.instance() or QApplication([])


@pytest.mark.parametrize("theme", ["dark", "hc", "light", "kawaii"])
def test_apply_qt(qapp, theme):
    from PySide6.QtCore import QtMsgType, qInstallMessageHandler
    from PySide6.QtGui import QFontInfo
    from PySide6.QtWidgets import QLineEdit, QPushButton

    warnings = []
    qInstallMessageHandler(lambda kind, ctx, msg: warnings.append(msg) if kind != QtMsgType.QtDebugMsg else None)
    try:
        clem2k_ui.apply_qt(qapp, theme)
        button = QPushButton("Déployer")
        button.setProperty("variant", "primary")
        field = QLineEdit()
        for w in (button, field):
            w.ensurePolished()
    finally:
        qInstallMessageHandler(None)

    assert QFontInfo(qapp.font()).family() == "JetBrains Mono", "bundled font not loaded"
    assert not [w for w in warnings if "stylesheet" in w.lower() or "parse" in w.lower()], warnings
    neon = clem2k_ui.tokens(theme)["neon"].lower()
    assert button.palette().button().color().name() == neon, "variant=primary not styled with neon"
