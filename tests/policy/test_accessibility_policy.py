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


def test_tst_037_active_mode_tile_text_meets_the_contrast_target():
    # RVW-159 — the active tile pair (--accent-ink on its highlighted background) must be
    # asserted, not merely stated in the campaign. The old contrast test only covered the muted
    # tile, so the "6.40:1 active accent-ink" figure had no test behind it.
    active = re.search(r"\.mode-tile\.is-active\s*\{[^}]*\}", CSS, re.DOTALL)
    assert active, "the .mode-tile.is-active rule is missing"
    background = re.search(r"background:\s*(#[0-9a-fA-F]{3,6})", active.group(0))
    assert background, "the active tile background is not a plain hex colour"
    accent_ink = _token("accent-ink")
    assert accent_ink, "the accent-ink token must be defined"
    ratio = _contrast_ratio(accent_ink, background.group(1))
    assert ratio >= 4.5, f"active mode tile contrast {ratio:.2f} < 4.5"


def test_tst_037_focus_indicator_is_distinct_from_the_current_question_ring():
    # RVW-122 / RVW-158 — the keyboard focus ring on a sidebar button must be a colour distinct
    # from the current-question highlight, and its rule must come after .is-current so it wins the
    # tie. The old assertion (a bare `:focus-visible` scan) was already green before the sprint and
    # never guarded the new screen, so RVW-122's real requirement had no test.
    ring = _token("ring")
    accent_ink = _token("accent-ink")
    assert ring and accent_ink, "the ring and accent-ink tokens must be defined"
    assert ring != accent_ink, "the focus ring must not be the current-question colour"

    focus = re.search(r"\.sidebar-item:focus-visible\s*\{[^}]*\}", CSS, re.DOTALL)
    assert focus, "the .sidebar-item:focus-visible rule is missing"
    assert "outline" in focus.group(0) and "outline-offset" in focus.group(0)
    assert "var(--ring)" in focus.group(0), "the sidebar focus ring must use --ring"

    current = re.search(r"\.sidebar-item\.is-current\s*\{[^}]*\}", CSS, re.DOTALL)
    assert current, "the .sidebar-item.is-current rule is missing"
    assert "var(--accent-ink)" in current.group(0), "the current-question highlight uses --accent-ink"
    # Declared after .is-current, so a focused current button still shows the focus ring.
    assert CSS.index(".sidebar-item:focus-visible") > CSS.index(".sidebar-item.is-current")


def test_tst_037_mode_tiles_and_sidebar_keep_the_44px_target():
    # RVW-124 / RVW-158 — the >= 44px touch target must hold for the NEW mode tiles, not only for
    # the pre-sprint training sidebar the old test happened to scan.
    mode_tile = re.search(r"\.mode-tile\s*\{[^}]*\}", CSS, re.DOTALL)
    assert mode_tile, "the .mode-tile rule is missing"
    assert "min-height: 44px" in mode_tile.group(0), "the mode tile loses the 44px target"

    sidebar = re.search(r"\.sidebar-item\s*\{[^}]*\}", CSS, re.DOTALL)
    assert sidebar, "the .sidebar-item rule is missing"
    assert "min-height: 44px" in sidebar.group(0)
    assert "min-width: 44px" in sidebar.group(0)


def test_tst_037_open_text_self_assessment_exposes_aria_pressed():
    # RVW-125 — the self-assessment buttons carry aria-pressed, not only a colour change.
    assert "aria-pressed" in _read(TRAINING_JS_PATH)
