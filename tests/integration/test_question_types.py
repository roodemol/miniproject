# Question-type API shape checks for sprint 4 (REQ-007, TST-031).
# DES-008 keeps the questions API unchanged: match-text / open-text questions expose their
# answer in `solution`, mcsa questions expose `answers` (each with `correct`). These checks
# pin that shape before the client-side answering work relies on it.
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def test_tst_031_match_text_questions_carry_number_text_and_solution():
    body = client.get("/api/questions?level=harec&type=match-text").json()
    assert body["count"] > 0
    for question in body["questions"]:
        assert question["number"]
        assert question["text_fr"] and question["text_de"]
        # The shape: a solution object with both language keys (the client falls back to DE).
        assert "text_fr" in question["solution"] and "text_de" in question["solution"]
    assert any(q["solution"]["text_de"] for q in body["questions"])


def test_tst_031_open_text_questions_carry_number_text_and_solution():
    body = client.get("/api/questions?level=harec&type=open-text").json()
    assert body["count"] > 0
    for question in body["questions"]:
        assert question["number"]
        assert question["text_fr"] and question["text_de"]
        assert "text_fr" in question["solution"] and "text_de" in question["solution"]
    # At least one carries a real solution. (qn 482 is empty in both languages in the
    # upstream catalogue — a data gap, reported, not masked here.)
    assert any(q["solution"]["text_de"] for q in body["questions"])


def test_tst_031_mcsa_questions_carry_answers_with_a_correct_flag():
    body = client.get("/api/questions?level=harec&type=mcsa").json()
    assert body["count"] > 0
    for question in body["questions"]:
        assert question["answers"], question["number"]
        assert any(answer["correct"] for answer in question["answers"])
        for answer in question["answers"]:
            assert answer["text_fr"] is not None
            assert "text_de" in answer
            assert "image_url" in answer
            assert "correct" in answer


def test_tst_031_match_text_questions_do_not_carry_mcsa_answers():
    # The non-mcsa types answer through `solution`, never through `answers`.
    for qtype in ("match-text", "open-text"):
        body = client.get(f"/api/questions?level=harec&type={qtype}").json()
        assert all(question["answers"] == [] for question in body["questions"])
