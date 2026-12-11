# Regression tests for the sprint-3 review fixes (RVW-037…061, TASK-005 / TASK-015).
# Each test names the finding it guards, so a regression points straight at the cause.
from pathlib import Path

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)
ROOT = Path(__file__).resolve().parents[2]
TRAINING_JS = (ROOT / "src" / "static" / "training.js").read_text(encoding="utf-8")


# --- RVW-050 — the withheld marked-answer images must not be served ---

def test_rvw_050_the_marked_answer_images_are_not_served():
    assert client.get("/area/amateurfunk/questions/q065/question.png").status_code == 404
    assert client.get("/area/amateurfunk/questions/q034/question.png").status_code == 404


def test_rvw_050_the_referenced_figures_and_pictures_are_still_served():
    assert client.get("/area/amateurfunk/questions/q034/figure.png").status_code == 200
    assert client.get("/area/amateurfunk/questions/q065/a.png").status_code == 200


# --- RVW-037 — the language switch must not drop the topic categories ---

def test_rvw_037_the_language_switch_keeps_the_query_string():
    # Sprint 5: on the training page the switch is in place (no navigation), so the query string
    # is never dropped — the chosen categories travel in data-categories and survive the switch.
    resp = client.get("/amateurfunk/harec/training?category=1.1&category=1.2")
    assert 'data-categories="1.1,1.2"' in resp.text
    assert 'id="lang-switch"' in resp.text
    # On the other pages the header switch still carries the query string forward (HTML escapes
    # & as &amp;).
    other = client.get("/amateurfunk/harec/topics?category=1.1&category=1.2")
    assert "category=1.1&amp;category=1.2" in other.text


# --- RVW-041 — the question is rendered before the sidebar in the DOM ---

def test_rvw_041_the_question_precedes_the_sidebar_in_the_dom():
    resp = client.get("/amateurfunk/harec/training")
    assert resp.text.index('id="question-container"') < resp.text.index('id="question-sidebar"')


# --- RVW-060 — the header/layout contract is stable ---

def test_rvw_060_the_header_menu_and_language_switch_are_present():
    resp = client.get("/")
    assert 'class="main-menu"' in resp.text
    assert 'class="lang-switch"' in resp.text
    assert 'aria-label=' in resp.text  # the menu carries an accessible label


# --- RVW-038 / RVW-046 — the client renderer keeps its non-colour cues (static check) ---

def test_rvw_038_the_sidebar_status_is_not_colour_only():
    assert "sidebar-mark" in TRAINING_JS
    assert "statusMark" in TRAINING_JS


def test_rvw_046_picture_answers_render_an_image_with_alt_text():
    assert "answer-figure" in TRAINING_JS
    assert "image.alt =" in TRAINING_JS
