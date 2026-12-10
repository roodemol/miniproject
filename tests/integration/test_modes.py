# Page-level checks for the study-mode selection screen (REQ-008, TASK-022, DES-007).
# ATDD (testing.strategy: auto → acceptance test first): written before the screen exists,
# so every test here fails until the `/amateurfunk/{level}/modes` route lands. TST ids follow
# docs/sprints/sprint-04/test-strategy.md.
import re
from html import unescape

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)

# The six mode labels in their default (German) wording, in tile order (REQ-008 AC1).
MODE_LABELS_DE = (
    "Thementraining",
    "Zufällige Fragen",
    "Wiederholung falscher Fragen",
    "Einzelne Frage per Nummer",
    "Prüfungssimulation",
    "Merkblätter",
)

MODE_LABELS_FR = (
    "Entraînement par thème",
    "Questions aléatoires",
    "Répétition des erreurs",
    "Question unique par numéro",
    "Simulation d'examen",
    "Aide-mémoire",
)


def _tiles(html: str) -> list[str]:
    """Return one markup block per mode tile (``<li class="mode"> … </li>``)."""
    return re.findall(r'<li class="mode">.*?</li>', html, re.DOTALL)


# --- TST-032 — the mode-selection screen renders six tiles ---


def test_tst_032_mode_screen_shows_the_six_mode_tiles():
    # REQ-008 AC1 — Given a licence level is chosen, the screen shows the six mode tiles.
    resp = client.get("/amateurfunk/HAREC/modes")
    assert resp.status_code == 200
    tiles = _tiles(resp.text)
    assert len(tiles) == 6, f"expected 6 mode tiles, got {len(tiles)}"
    for label in MODE_LABELS_DE:
        assert label in resp.text, f"missing mode tile label {label!r}"
    # The labels keep their catalogue order (Thementraining first, Merkblätter last).
    positions = [resp.text.index(label) for label in MODE_LABELS_DE]
    assert positions == sorted(positions), "the mode tiles are not in the expected order"


def test_tst_032_the_lower_case_level_route_works_like_the_upper_case_one():
    # The route accepts any casing of a known level, like the sibling topics/training routes;
    # both serve the same six tiles and the same (lower-case) topic href.
    lower = client.get("/amateurfunk/harec/modes")
    upper = client.get("/amateurfunk/HAREC/modes")
    assert lower.status_code == 200 and upper.status_code == 200
    for label in MODE_LABELS_DE:
        assert label in lower.text and label in upper.text
    assert 'href="/amateurfunk/harec/topics?lang=de"' in lower.text
    assert 'href="/amateurfunk/harec/topics?lang=de"' in upper.text


# --- TST-033 — Thementraining opens the topic flow; the other tiles are inert ---


def test_tst_033_thementraining_opens_topics_and_the_other_five_are_inert():
    # REQ-008 AC2 + AC3 — the whole Thementraining tile is an anchor to the existing topic
    # flow; the other five carry no href and are exposed as disabled widgets with a visible
    # "coming soon" label (never a colour-only cue).
    html = client.get("/amateurfunk/HAREC/modes").text
    tiles = _tiles(html)
    active = [tile for tile in tiles if "is-active" in tile]
    inactive = [tile for tile in tiles if "is-disabled" in tile]
    assert len(active) == 1, "exactly one mode tile must be active"
    assert len(inactive) == 5, "exactly five mode tiles must be inert placeholders"

    # The active tile is an anchor to the topic flow; its accessible name combines mode + action.
    assert 'href="/amateurfunk/harec/topics?lang=de"' in active[0]
    assert "Thementraining" in active[0]
    assert "Öffnen" in active[0]

    for tile in inactive:
        assert "href" not in tile, f"an inert tile must carry no href: {tile}"
        assert 'aria-disabled="true"' in tile, f"an inert tile must be marked aria-disabled: {tile}"
        assert "bald verfügbar" in tile, f"an inert tile must show the coming-soon label: {tile}"


def test_tst_033_hrefs_are_built_from_the_validated_code_not_the_raw_segment():
    # DES-007 / RVW-115 — every tile href is derived from the validated upper-case code, so a
    # mixed-case request can never be echoed back into a link target. (The header language
    # switch keeps the current URL — that is the base template's behaviour, not a tile.)
    html = client.get("/amateurfunk/HaReC/modes").text
    assert 'href="/amateurfunk/harec/topics' in html
    assert 'href="/amateurfunk/HaReC' not in html


# --- TST-034 — the mode labels follow the chosen language ---


def test_tst_034_mode_labels_follow_the_language():
    # REQ-008 AC4 — switching FR/DE changes the tile labels and the coming-soon text.
    # unescape: Jinja2 escapes the apostrophe in "Simulation d'examen" as &#39;.
    fr = unescape(client.get("/amateurfunk/HAREC/modes?lang=fr").text)
    de = unescape(client.get("/amateurfunk/HAREC/modes?lang=de").text)
    for label in MODE_LABELS_FR:
        assert label in fr, f"missing French mode label {label!r}"
    assert "bientôt disponible" in fr
    for label in MODE_LABELS_DE:
        assert label in de, f"missing German mode label {label!r}"
    assert "bald verfügbar" in de
    assert "Entraînement par thème" not in de, "the page must not mix languages"


# --- TST-035 — an unknown level on the mode route is a 404 ---


def test_tst_035_unknown_level_on_the_mode_route_is_a_404():
    # DES-007 boundary / RVW-115 — an unknown level is rejected with the styled 404 and no
    # mode tile is rendered (the invalid segment is never turned into a link target).
    resp = client.get("/amateurfunk/ZZZ/modes")
    assert resp.status_code == 404
    assert 'class="mode-tile' not in resp.text
