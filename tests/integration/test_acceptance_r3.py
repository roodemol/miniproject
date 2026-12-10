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


def _raw_category_counts(level: str, qtype: str = "mcsa") -> dict[str, int]:
    data = json.loads(_DATA.read_text(encoding="utf-8"))
    counts: dict[str, int] = {}
    for category in data["categories"]:
        n = sum(
            1
            for q in category["questions"]
            if q.get("type") == qtype and q["L"].get(level)
        )
        if n:
            counts[category["catid"]] = n
    return counts


def _raw_union_order(catids: tuple[str, ...], level: str, qtype: str) -> list[int]:
    data = json.loads(_DATA.read_text(encoding="utf-8"))
    wanted = set(catids)
    return [
        q["qn"]
        for category in data["categories"]
        if category["catid"] in wanted
        for q in category["questions"]
        if q.get("type") == qtype and q["L"].get(level)
    ]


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


def test_tst_025_categories_api_matches_the_raw_catalogue_for_every_level():
    # RVW-044 — the whole category set and its per-category counts must equal the raw oracle,
    # not just the hand-written snapshot for 1.1.
    for level in ("BASE", "NOVICE", "HAREC"):
        expected = _raw_category_counts(level)
        body = client.get(f"/api/categories?level={level.lower()}").json()
        got = {c["catid"]: c["count"] for c in body["categories"]}
        assert got == expected, level


def test_tst_025_multiple_categories_are_unioned_in_catalogue_order():
    # RVW-055 — several `category` values are a union, in catalogue order.
    body = client.get(
        "/api/questions?level=harec&type=mcsa&category=1.1&category=1.2"
    ).json()
    returned = [q["number"] for q in body["questions"]]
    assert returned == _raw_union_order(("1.1", "1.2"), "HAREC", "mcsa")


def test_tst_025_the_category_filter_composes_with_a_non_mcsa_type():
    # RVW-056 — the type ∩ category AND is exercised for a non-mcsa type too.
    data = json.loads(_DATA.read_text(encoding="utf-8"))
    checked = 0
    for category in data["categories"]:
        for question in category["questions"]:
            if question.get("type") in ("match-text", "open-text") and question["L"].get("HAREC"):
                body = client.get(
                    f"/api/questions?level=harec&type={question['type']}"
                    f"&category={category['catid']}"
                ).json()
                returned = {q["number"] for q in body["questions"]}
                assert returned == _raw_numbers(category["catid"], "HAREC", question["type"])
                checked += 1
        if checked:
            break
    assert checked, "no non-mcsa HAREC questions found — fixture assumption broken"
