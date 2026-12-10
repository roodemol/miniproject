# Acceptance tests for picture answers (REQ-005 extension, TASK-015, TST-023).
# Written BEFORE the feature (ATDD). Expected to fail until the endpoint serves each answer's
# picture URL when its text is empty and the training page renders the picture.
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def _question(number: int) -> dict:
    body = client.get("/api/questions?level=harec&type=mcsa").json()
    return next(q for q in body["questions"] if q["number"] == number)


def test_tst_023_a_picture_answer_is_served_with_its_image_url():
    # REQ-005 — an answer with no text carries its picture URL so the page can render it.
    question = _question(65)
    assert all(a["image_url"] for a in question["answers"])
    assert question["answers"][0]["image_url"].startswith("/area/amateurfunk/questions/q065/")
    assert question["answers"][1]["correct"] is True


def test_tst_023_the_picture_is_actually_served():
    question = _question(65)
    assert client.get(question["answers"][0]["image_url"]).status_code == 200


def test_tst_023_a_text_answer_has_no_image_url():
    question = _question(1)
    assert all(a["image_url"] is None for a in question["answers"])
    assert question["answers"][0]["text_de"]
