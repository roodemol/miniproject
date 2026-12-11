# Policy tests for R4 — safe client rendering and the one-versioned-key-per-area rule
# (REQ-009, REQ-010; DES-009, DES-010; TST-050, TST-051). Static scans; no runtime.
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STATIC = ROOT / "src" / "static"

# The client scripts that render catalogue- or label-derived values into the page.
CLIENT_SCRIPTS = ("training.js", "progress.js", "session.js")

# HTML sinks and dynamic-code sinks that would turn catalogue/label text into code (RVW-244/282/328).
FORBIDDEN_SINKS = (
    "innerHTML",
    "outerHTML",
    "insertAdjacentHTML",
    "insertAdjacentElement",
    "document.write",
    "srcdoc",
    "eval(",
    "new Function",
)


def _read(name: str) -> str:
    return (STATIC / name).read_text(encoding="utf-8")


# --- TST-050 — safe re-render: no HTML sink for catalogue/label values (RVW-184) ---


def test_tst_050_no_unsafe_html_sink_in_the_client_scripts():
    for name in CLIENT_SCRIPTS:
        text = _read(name)
        for sink in FORBIDDEN_SINKS:
            assert sink not in text, f"{name} uses the forbidden DOM sink {sink!r} (RVW-184)"


def test_tst_050_the_runtime_re_render_updates_the_document_language_safely():
    # RVW-193 — the runtime switch assigns <html lang> via the DOM property (no HTML sink), and
    # the re-render path is built from createElement + textContent (never an HTML string).
    training = _read("training.js")
    assert re.search(r"document\.documentElement\.lang\s*=\s*uiLang", training), (
        "the switch must assign documentElement.lang = uiLang (RVW-193)"
    )
    assert re.search(r"createElement\(", training), "the re-render builds nodes with createElement"
    assert re.search(r"\.textContent\s*=", training), "the re-render writes text with textContent"


def test_tst_050_no_inline_event_handler_in_the_templates():
    # RVW-244 — a static scan of the templates: no inline on*= handler, no javascript: URL.
    templates = ROOT / "src" / "templates"
    for path in templates.glob("*.html"):
        text = path.read_text(encoding="utf-8")
        assert not re.search(r"\son[a-z]+\s*=", text, re.IGNORECASE), f"{path.name} has an inline handler"
        assert "javascript:" not in text, f"{path.name} has a javascript: URL"


# --- TST-051 — one versioned key per exam area (DEC-024, DES-009) ---


def test_tst_051_the_progress_module_uses_one_versioned_key_per_area():
    text = _read("progress.js")
    # exactly one key template, derived from the area.
    assert text.count('"progress:"') == 1, "progress.js must build exactly one key per area"
    assert "area" in text
    # the record is versioned.
    assert re.search(r"VERSION\s*=\s*1\b", text), "the record version must be pinned to 1"


def test_tst_051_reset_removes_only_that_key_never_a_prefix_scan():
    text = _read("progress.js")
    assert "removeItem" in text, "reset must remove the area's key"
    # no enumeration / prefix scan of the storage.
    assert "localStorage.length" not in text
    assert "localStorage.key(" not in text
    assert "Object.keys(localStorage" not in text
    assert "Object.keys(window.localStorage" not in text
