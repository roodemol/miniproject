"""Policy tests — accessibility baseline on the stylesheet (REQ-103, TST-018).

Static scan of src/static/style.css: the focus indicator must be a colour distinct from
the page background, and the tokens that colour text must exist.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSS = (ROOT / "src" / "static" / "style.css").read_text(encoding="utf-8")


def _token(name: str) -> str | None:
    match = re.search(rf"--{name}:\s*(#[0-9a-fA-F]{{3,6}})", CSS)
    return match.group(1).lower() if match else None


def test_focus_indicator_differs_from_the_page_background():
    # TST-018 — the focus outline colour must not equal the page background (contrast 1:1).
    accent = _token("accent")
    ring = _token("ring")
    assert accent and ring, "the accent and ring tokens must be defined"
    assert ring != accent, "the focus ring is the same colour as the page background"


def test_text_uses_an_accessible_ink_token():
    # TST-018 — body/link text uses --accent-ink (the darker, >= 4.5:1 token).
    assert _token("accent-ink"), "an accessible text ink token must be defined"
    assert "var(--accent-ink)" in CSS


def test_the_global_focus_visible_indicator_remains():
    # RVW-060 — the header/focus changes must not remove the global focus indicator.
    assert ":focus-visible" in CSS
    assert "outline" in CSS


def test_the_sidebar_status_is_not_colour_only():
    # RVW-038 — the answered sidebar buttons carry a visible mark, not only a background colour.
    assert ".sidebar-item .sidebar-mark" in CSS
    assert ".sidebar-item.is-correct" in CSS and ".sidebar-item.is-wrong" in CSS
