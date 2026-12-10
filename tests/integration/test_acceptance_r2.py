# Acceptance tests for TASK-012 (R2 slice — answer mcsa questions in a training session).
# ATDD (testing.strategy: auto → acceptance test first for a `code` task tracing a REQ with
# Given/When/Then criteria): each test encodes one REQ-005 scenario and is written before the
# behaviour exists. TST ids follow docs/sprints/sprint-02/test-strategy.md.
#
#   REQ-005 → TST-019 (GET /api/questions serves the level's mcsa questions; unknown level 404;
#                      type=open-text; a level with no mcsa → empty list)
#             TST-020 (the training page renders the question container + the client-session hook)
#   REQ-005 → TST-022 (policy — every mcsa question has exactly one correct answer; it lives in
#                      tests/policy/test_acceptance_r2_policy.py)
from fastapi.testclient import TestClient

from src import catalogue
from src.app import app

client = TestClient(app)

LEVELS = ("BASE", "NOVICE", "HAREC")


def _numbers_of_type(level, qtype):
    """Question numbers of ``level`` whose catalogue ``type`` is ``qtype``."""
    return {
        q["qn"]
        for q in catalogue.questions()
        if q.get("type") == qtype and q.get("L", {}).get(level)
    }


# ---------------------------------------------------------------------------
# REQ-005 AC1+AC2 — the questions API serves the level's mcsa questions
# ---------------------------------------------------------------------------

def test_tst019_questions_api_serves_only_the_levels_mcsa_questions():
    # REQ-005 AC1 / TST-019 — Given a chosen level that has mcsa questions, when the client
    # asks for them, then it receives exactly that level's mcsa questions (the `type` query
    # parameter defaults to mcsa), each carrying its number, its FR/DE text and its answers.
    resp = client.get("/api/questions", params={"level": "harec"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["type"] == "mcsa"

    questions = body["questions"]
    expected = _numbers_of_type("HAREC", "mcsa")
    assert expected, "the fixture expects mcsa questions for HAREC"
    assert {q["number"] for q in questions} == expected
    assert body["count"] == len(questions) == len(expected)

    for q in questions:
        assert set(q) >= {"number", "text_fr", "text_de", "answers", "figure_url"}
        assert q["text_fr"] and q["text_de"]
        assert q["answers"], "an mcsa question must carry its answers"
        for answer in q["answers"]:
            assert set(answer) >= {"text_fr", "text_de", "correct"}
            assert isinstance(answer["correct"], bool)


def test_tst019_answers_keep_the_catalogue_order_and_the_correct_flag():
    # REQ-005 AC2 / TST-019 — the API returns the answers in catalogue order (the client
    # shuffles them); each answer carries its FR/DE text and its `correct` flag.
    returned = {q["number"]: q for q in client.get(
        "/api/questions", params={"level": "harec"}).json()["questions"]}
    by_number = {q["qn"]: q for q in catalogue.questions()}

    for number in sorted(returned)[:20]:
        got = returned[number]["answers"]
        want = by_number[number]["answers"]
        assert [a["text_fr"] for a in got] == [a["fr"] for a in want]
        assert [a["text_de"] for a in got] == [a["de"] for a in want]
        assert [a["correct"] for a in got] == [a["correct"] for a in want]


def test_tst019_unknown_level_is_rejected_with_404():
    # REQ-005 / TST-019 — a known level works; an unknown level is rejected with 404.
    assert client.get("/api/questions", params={"level": "harec"}).status_code == 200
    resp = client.get("/api/questions", params={"level": "banana"})
    assert resp.status_code == 404


def test_tst019_type_open_text_returns_the_open_text_questions():
    # REQ-005 / TST-019 edge case — because `type` is an optional parameter (default mcsa),
    # the same endpoint serves other types: type=open-text returns the open-text questions.
    resp = client.get("/api/questions", params={"level": "harec", "type": "open-text"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["type"] == "open-text"
    expected = _numbers_of_type("HAREC", "open-text")
    assert expected
    assert {q["number"] for q in body["questions"]} == expected


def test_tst019_a_level_without_mcsa_returns_an_empty_list(monkeypatch):
    # REQ-005 / TST-019 edge case — a level with no mcsa question returns an empty list
    # (not an error). Every real level has mcsa questions, so a synthetic catalogue is
    # injected: one open-text question for BASE and no mcsa at all.
    fake = [
        {
            "qn": 9001,
            "type": "open-text",
            "L": {"BASE": True},
            "fr": "Frage",
            "de": "Frage",
            "solution": {"fr": "réponse", "de": "Antwort"},
            "cat": "9.9",
        }
    ]
    monkeypatch.setattr(catalogue, "questions", lambda: fake)
    resp = client.get("/api/questions", params={"level": "BASE"})
    assert resp.status_code == 200
    assert resp.json()["questions"] == []


# ---------------------------------------------------------------------------
# REQ-005 AC1 — the training page renders the question container and the session hook
# ---------------------------------------------------------------------------

def test_tst020_training_page_renders_the_question_container_and_session_hook():
    # REQ-005 / TST-020 — Given the training route, when the page is rendered, then it keeps
    # the existing shell (DEC-006) and exposes a container for the question plus the level to
    # the client session script.
    resp = client.get("/amateurfunk/harec/training")
    assert resp.status_code == 200
    html = resp.text

    # The existing shell is kept (DEC-006).
    assert 'class="site-header"' in html
    assert "Exam Navigator" in html
    # A container for the question.
    assert 'id="question-container"' in html
    # The client-session hook: the level is exposed to the script.
    assert 'data-level="HAREC"' in html
    assert "/static/training.js" in html
