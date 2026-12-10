# Acceptance tests for R3 — topic training with the question sidebar (REQ-006, TASK-005).
# Written BEFORE the feature (ATDD, testing.strategy: auto). Expected to fail until the
# categories endpoint, the category filter and the sidebar session model exist.
import json
from pathlib import Path

from fastapi.testclient import TestClient

from src.app import app

client = TestClient(app)

# Independent oracle: read the raw catalogue file directly instead of going through the
# reader under test (S2-008), so a shared filter mistake cannot hide behind the same code.
_DATA = (
    Path(__file__).resolve().parents[2]
    / "data" / "amateurfunk-ilr" / "ilr-questions.data.json"
)


def _raw_numbers(catid: str, level: str, qtype: str) -> set[int]:
    data = json.loads(_DATA.read_text(encoding="utf-8"))
    category = next(c for c in data["categories"] if c["catid"] == catid)
    return {
        q["qn"]
        for q in category["questions"]
        if q.get("type") == qtype and q["L"].get(level)
    }


# --- TST-025 — the categories API and the category filter ---

def test_tst_025_categories_api_lists_the_levels_categories_with_names_and_counts():
    resp = client.get("/api/categories?level=harec")
    assert resp.status_code == 200
    body = resp.json()
    assert body["level"] == "HAREC"
    cats = {c["catid"]: c for c in body["categories"]}
    assert "1.1" in cats
    c11 = cats["1.1"]
    assert c11["text_fr"] and c11["text_de"]
    assert c11["count"] == 108  # HAREC mcsa questions in category 1.1


def test_tst_025_category_counts_differ_per_level():
    # REQ-006 AC1 — category 1.1: BASE 21 / NOVICE 69 / HAREC 108.
    for level, expected in (("base", 21), ("novice", 69), ("harec", 108)):
        body = client.get(f"/api/categories?level={level}").json()
        cats = {c["catid"]: c for c in body["categories"]}
        assert cats["1.1"]["count"] == expected, level


def test_tst_025_every_listed_category_holds_at_least_one_question():
    body = client.get("/api/categories?level=harec").json()
    assert body["categories"]
    assert all(c["count"] > 0 for c in body["categories"])


def test_tst_025_unknown_level_is_rejected():
    assert client.get("/api/categories?level=bogus").status_code == 404


def test_tst_025_category_filter_returns_exactly_that_categorys_questions():
    # REQ-006 AC1 — a session is built from the chosen category's questions.
    body = client.get("/api/questions?level=harec&type=mcsa&category=1.1").json()
    returned = {q["number"] for q in body["questions"]}
    assert returned == _raw_numbers("1.1", "HAREC", "mcsa")


def test_tst_025_unknown_category_returns_an_empty_session():
    body = client.get("/api/questions?level=harec&type=mcsa&category=9.9").json()
    assert body["count"] == 0
    assert body["questions"] == []
