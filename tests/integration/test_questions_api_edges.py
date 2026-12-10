# API edge cases for /api/questions (sprint-2 review LOW findings S2-024, S2-028).
from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)


def test_s2_024_unknown_type_returns_404():
    # S2-016/S2-024 — an unknown `type` is rejected, not silently empty.
    assert client.get("/api/questions?level=harec&type=bogus").status_code == 404


def test_s2_024_match_text_type_is_served_with_its_solution():
    # S2-003/S2-024 — the sibling type is served and carries its `solution`.
    body = client.get("/api/questions?level=harec&type=match-text").json()
    assert body["count"] > 0
    assert body["questions"][0]["solution"]["text_fr"]


def test_s2_024_missing_level_is_rejected():
    # S2-024 — the required `level` parameter is pinned (FastAPI 422).
    assert client.get("/api/questions").status_code == 422


def test_s2_028_a_question_without_a_figure_has_a_null_figure_url():
    # S2-028 — the figure_url boundary (no figure → null) is asserted.
    body = client.get("/api/questions?level=harec").json()
    without = [q for q in body["questions"] if q["figure_url"] is None]
    assert without, "expected at least one mcsa question without a figure"
