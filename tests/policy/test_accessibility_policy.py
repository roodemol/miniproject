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


# ---------------------------------------------------------------------------
# TST-037 — accessibility policy for the sprint-4 UI (REQ-103; DES-007, DES-008;
# RVW-119, RVW-122, RVW-123, RVW-124, RVW-125). Static scan only.
# ---------------------------------------------------------------------------

MODES_TEMPLATE_PATH = ROOT / "src" / "templates" / "modes.html"
TRAINING_JS_PATH = ROOT / "src" / "static" / "training.js"


def _read(path: Path) -> str:
    """Read a text file lazily, so a missing file fails its own test, not the collection."""
    return path.read_text(encoding="utf-8")


def _contrast_ratio(foreground: str, background: str) -> float:
    """WCAG 2.x contrast ratio between two sRGB hex colours (a small local helper)."""

    def _luminance(colour: str) -> float:
        value = colour.lstrip("#")
        if len(value) == 3:
            value = "".join(ch * 2 for ch in value)
        channels = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]

        def _linear(channel: float) -> float:
            return channel / 12.92 if channel <= 0.03928 else ((channel + 0.055) / 1.055) ** 2.4

        r, g, b = (_linear(channel) for channel in channels)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    high, low = sorted((_luminance(foreground), _luminance(background)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def test_tst_037_inactive_mode_tiles_are_disabled_non_anchor_widgets():
    # RVW-119 / RVW-123 — the five inactive tiles are <div>s exposed as disabled widgets
    # (role="link" aria-disabled), never anchors: they are genuinely inert, not merely styled.
    template = _read(MODES_TEMPLATE_PATH)
    assert 'class="mode-tile is-disabled"' in template
    assert 'role="link" aria-disabled="true"' in template
    disabled_tags = re.findall(r"<[^>]*class=\"mode-tile is-disabled\"[^>]*>", template)
    assert disabled_tags, "no inactive mode tile found"
    for tag in disabled_tags:
        assert tag.lstrip().startswith("<div"), f"an inactive tile is not a <div>: {tag}"
        assert "href" not in tag, f"an inactive tile must carry no href: {tag}"
    # The active tile is an anchor (the whole tile is clickable, RVW-129).
    assert re.search(r"<a[^>]*class=\"mode-tile is-active\"[^>]*href=", template)


def test_tst_037_inactive_tile_text_meets_the_contrast_target():
    # RVW-119 / RVW-121 — the muted text used on the inactive tiles must reach >= 4.5:1
    # against both the muted tile background and a white panel; the tile is muted via
    # background/border only, never by lowering the text below the target.
    muted = _token("muted-ink")
    tile_bg = _token("tile-muted-bg")
    surface = _token("surface")
    assert muted and tile_bg and surface, "the muted-tile tokens must be defined"
    assert _contrast_ratio(muted, tile_bg) >= 4.5, _contrast_ratio(muted, tile_bg)
    assert _contrast_ratio(muted, surface) >= 4.5, _contrast_ratio(muted, surface)


def test_tst_037_focus_indicator_is_visible_and_has_offset():
    # RVW-122 — a :focus-visible outline with an offset, distinct from the current-question ring.
    assert ":focus-visible" in CSS
    assert re.search(r":focus-visible\s*\{[^}]*outline[^}]*outline-offset", CSS, re.DOTALL)


def test_tst_037_sidebar_targets_are_at_least_44px():
    # RVW-124 — the sidebar question buttons keep the >= 44px touch target.
    match = re.search(r"\.sidebar-item\s*\{[^}]*\}", CSS, re.DOTALL)
    assert match, "the .sidebar-item rule is missing"
    assert "min-height: 44px" in match.group(0)
    assert "min-width: 44px" in match.group(0)


def test_tst_037_open_text_self_assessment_exposes_aria_pressed():
    # RVW-125 — the self-assessment buttons carry aria-pressed, not only a colour change.
    assert "aria-pressed" in _read(TRAINING_JS_PATH)
