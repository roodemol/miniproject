# Page-level checks for the topic-training slice (REQ-006, TASK-005).
# The sidebar behaviour itself is covered by the DOM-free session tests (TST-024); these
# checks confirm the pages render the topic selection and the sidebar shell.
import json
from pathlib import Path

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)

# Independent oracle: the raw catalogue, read directly (not through the reader under test).
_DATA = (
    Path(__file__).resolve().parents[2]
    / "data" / "amateurfunk-ilr" / "ilr-questions.data.json"
)


def _raw_category_questions(catid: str, level: str, qtype: str) -> set[int]:
    data = json.loads(_DATA.read_text(encoding="utf-8"))
    category = next(c for c in data["categories"] if c["catid"] == catid)
    return {
        q["qn"]
        for q in category["questions"]
        if q.get("type") == qtype and q["L"].get(level)
    }


def test_topics_page_lists_the_levels_categories_as_checkboxes():
    resp = client.get("/amateurfunk/harec/topics")
    assert resp.status_code == 200
    assert 'name="category" value="1.1"' in resp.text
    assert "108" in resp.text  # the HAREC count for category 1.1


def test_topics_page_rejects_an_unknown_level():
    assert client.get("/amateurfunk/bogus/topics").status_code == 404


def test_training_page_carries_the_chosen_categories_and_the_sidebar_shell():
    resp = client.get("/amateurfunk/harec/training?category=1.1&category=1.2")
    assert resp.status_code == 200
    assert 'data-categories="1.1,1.2"' in resp.text
    assert 'id="question-sidebar"' in resp.text


def test_training_page_without_categories_has_an_empty_filter():
    resp = client.get("/amateurfunk/harec/training")
    assert resp.status_code == 200
    assert 'data-categories=""' in resp.text


# --- TST-036 — a topic session includes the category's match-text and open-text questions ---


def test_tst_036_a_category_can_hold_all_three_question_types():
    # REQ-006 AC1 — the session is built from the category's questions whatever their type.
    # Category 3.1 holds mcsa, match-text and open-text questions for HAREC (verified against
    # the raw catalogue below); the client unions the three API responses into one session.
    counts = {
        qtype: client.get(
            f"/api/questions?level=harec&type={qtype}&category=3.1"
        ).json()["count"]
        for qtype in ("mcsa", "match-text", "open-text")
    }
    assert counts["mcsa"] > 0, counts
    assert counts["match-text"] > 0, counts
    assert counts["open-text"] > 0, counts


def test_tst_036_each_type_serves_exactly_the_categorys_questions():
    # RVW-056 — the type ∩ category AND holds for the non-mcsa types too, so the union the
    # client builds equals the category's questions in catalogue order (no type is dropped).
    for qtype in ("mcsa", "match-text", "open-text"):
        expected = _raw_category_questions("3.1", "HAREC", qtype)
        assert expected, qtype
        body = client.get(
            f"/api/questions?level=harec&type={qtype}&category=3.1"
        ).json()
        assert {q["number"] for q in body["questions"]} == expected, qtype
