# Acceptance tests for TASK-003 (R1 — platform, exam selection and About).
# ATDD (testing.strategy: auto → acceptance test first): each test encodes one
# Given/When/Then scenario of REQ-001, REQ-002 and REQ-003, and is written before
# the behaviour exists. TST ids follow docs/sprints/sprint-01/test-strategy.md.
#
#   REQ-001 → TST-004 (home lists areas; disabled areas have no link, aria-disabled)
#             TST-011 (browser click on a disabled area is a no-op — browser variant
#                      deferred, checked here at the markup/integration level)
#   REQ-002 → TST-010 (level selection → study-mode screen), TST-008 (training route serves level)
#   REQ-003 → TST-006 (About identity + licences), TST-005 (FR/DE switch),
#             TST-013 (About reachable from every page — browser variant deferred)
import re
from html import unescape
from urllib.parse import urlparse

from fastapi.testclient import TestClient

from src import catalogue
from src.app import EXAM_AREAS, app
from src.i18n import t

client = TestClient(app)

LEVELS = ("BASE", "NOVICE", "HAREC")


def _anchors(html):
    # (href, inner-text) pairs for every anchor in the page.
    return re.findall(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>', html, re.DOTALL)


def _anchor_paths(html):
    return {urlparse(href).path for href, _ in _anchors(html)}


# ---------------------------------------------------------------------------
# REQ-001 — Home screen lists the exam areas
# ---------------------------------------------------------------------------

def test_req001_home_lists_the_exam_areas_with_amateur_radio_as_a_link():
    # REQ-001 AC1 / TST-004 — Given the home screen loads, when the page appears,
    # then the amateur-radio area is selectable (a link to the licence-level
    # selection) and the other areas appear greyed out.
    resp = client.get("/")
    assert resp.status_code == 200
    html = resp.text

    enabled = [a for a in EXAM_AREAS if a["enabled"]]
    disabled = [a for a in EXAM_AREAS if not a["enabled"]]
    assert enabled and disabled, "the fixture expects enabled and disabled areas"

    enabled_ids = [a["id"] for a in enabled]
    href_paths = _anchor_paths(html)
    # The amateur-radio area links to the licence-level selection (/amateurfunk).
    assert "/amateurfunk" in href_paths, f"expected a link to /amateurfunk, got {href_paths}"
    for area_id in enabled_ids:
        assert area_id == "amateurfunk"


def test_req001_disabled_areas_are_rendered_without_a_link():
    # REQ-001 AC1+AC2 / TST-004 + TST-011 — a click on a greyed-out area must do
    # nothing: it is rendered without an anchor and carries the "disabled" style.
    # Property-based: every area flagged disabled in the data must obey this.
    for lang in ("de", "fr"):
        html = client.get(f"/?lang={lang}").text
        blocks = re.findall(r"<li\b.*?</li>", html, re.DOTALL)
        for area in [a for a in EXAM_AREAS if not a["enabled"]]:
            label = t(f"area.{area['id']}", lang)
            matching = [b for b in blocks if label in b]
            assert matching, f"no home list entry for the disabled area {label!r} ({lang})"
            for block in matching:
                assert 'class="area disabled"' in block, f"{label!r} is not marked disabled"
                assert "<a " not in block, f"{label!r} is rendered as a link but must be inert"


# ---------------------------------------------------------------------------
# REQ-002 — Licence-level selection
# ---------------------------------------------------------------------------

def test_req002_level_selection_shows_the_question_count_per_level():
    # REQ-002 AC1+AC2 / TST-010 — Given the amateur-radio area, when I choose a
    # level, then the matching number of questions is made available. The count is
    # derived from the catalogue (currently HAREC 509 / NOVICE 235 / BASE 77).
    resp = client.get("/amateurfunk")
    assert resp.status_code == 200
    html = resp.text

    counts = catalogue.counts()
    assert counts == {"BASE": 77, "NOVICE": 235, "HAREC": 509}

    href_paths = _anchor_paths(html)
    for level in LEVELS:
        # Each level is offered and links to its study-mode screen — the single entry point
        # to a session (REQ-008, DES-007) — and its question count is shown (derived from data).
        assert f"/amateurfunk/{level.lower()}/modes" in href_paths, f"{level} not linked to modes"
        # The level's question count is shown (derived from the data).
        assert str(counts[level]) in html, f"question count for {level} not shown"


def test_req002_each_level_reaches_its_training_page():
    # REQ-002 / TST-008 + TST-010 — Given the amateur-radio area, when I choose a
    # level, then I reach the training page for that level.
    for level in LEVELS:
        resp = client.get(f"/amateurfunk/{level.lower()}/training")
        assert resp.status_code == 200, f"training route for {level} failed"
        assert level in resp.text, f"level {level} not shown on the training page"


# ---------------------------------------------------------------------------
# REQ-003 — Navigation to Training and About
# ---------------------------------------------------------------------------

def test_req003_about_shows_the_identity_and_licences():
    # REQ-003 AC1 / TST-006 — Given the home screen, when I open About, then I see
    # the app name and version, EUPL v1.2, the © ILR notice and the repository link.
    resp = client.get("/about")
    assert resp.status_code == 200
    html = resp.text

    assert "Exam Navigator" in html
    assert app.version in html
    assert "EUPL v1.2" in html
    assert "ILR" in html
    assert "github.com/roodemol/miniproject" in html
    # DEC-006 — the About page also carries the author, the founder note and the RL logo.
    assert "Gilles Risch - LX3GR" in html
    assert "Luxembourgeois" in html
    assert "rl/img/" in html


def test_req003_navigation_reaches_training_and_about():
    # REQ-003 AC2 / TST-013 — Given the home screen, the Training area and the About
    # page are both reachable; About is reachable from the training page too.
    home_paths = _anchor_paths(client.get("/").text)
    assert "/amateurfunk" in home_paths, "home does not lead to the Training area"
    assert "/about" in home_paths, "home does not lead to About"

    training_html = client.get("/amateurfunk/harec/training").text
    assert "/about" in _anchor_paths(training_html), "About is not reachable from the training page"


def test_req003_language_switch_changes_the_ui_text():
    # REQ-003 / TST-005 — the FR/DE switcher changes the UI text (German is the default).
    # Compare on unescaped HTML: Jinja2 escapes apostrophes (e.g. "d'examen").
    de = unescape(client.get("/?lang=de").text)
    fr = unescape(client.get("/?lang=fr").text)
    assert t("home.title", "de") in de
    assert t("home.title", "fr") in fr
    assert t("home.title", "de") != t("home.title", "fr")
