---
gse:
  id: TCP-005
  type: test-campaign
  title: "Sprint 2 / TASK-012 — answer mcsa questions in random mode (R2 slice)"
  sprint: 2
  branch: gse/sprint-02/feat/mcsa-random
  traces:
    implements: [REQ-005]
    derives_from: [TASK-012, DEC-012, DES-005]
  created: "2026-12-10"
---

# Test Campaign TCP-005 — Sprint 2 / TASK-012

## Summary

- Executed: 58 tests (19 unit, 30 integration, 9 policy, 0 E2E)
- Passed: 58 (100%)
- Failed: 0
- Duration: 6.08 s
- Code coverage: **95 %** (target 80 %) — `src/app.py` 98 %, `src/catalogue.py` 93 %, `src/i18n/__init__.py` 91 %
- Command: `python3 -m pytest -q --cov=src`
- ATDD: acceptance tests written first (`tests/integration/test_acceptance_r2.py`,
  `tests/policy/test_acceptance_r2_policy.py`), seen failing (6 failures — behaviour missing),
  then implemented; all green after.

## Failures

_None in the canonical run._

Expected-fail check (before implementation, not a canonical run): 6 of the 7 new acceptance
tests failed for the right reason — `GET /api/questions` did not exist (the route returned the
HTML 404 page, so `resp.json()` failed) and `training.html` had no question container. The 7th
(TST-022, the "exactly one correct answer" policy test) already passed because the catalogue
data is already correct — kept as a regression guard.

| ID | Test | Expected | Got | Linked to |
|----|------|----------|-----|-----------|
|    |      |          |     |           |

## Evidence

- Test command: `python3 -m pytest -q --cov=src` → `58 passed, 1 warning in 6.08s`
- Per level: `pytest tests/unit` → 19 passed; `pytest tests/integration` → 30 passed;
  `pytest tests/policy` → 9 passed
- Acceptance files: `pytest tests/integration/test_acceptance_r2.py
  tests/policy/test_acceptance_r2_policy.py` → 7 passed
- The committed acceptance tests are unchanged since their commit (`git diff --quiet 8d64e0c
  -- tests/integration/test_acceptance_r2.py tests/policy/test_acceptance_r2_policy.py` → clean)
- Questions API (TestClient): `GET /api/questions?level=base` → 200 (count 53),
  `level=novice` → 200 (count 173), `level=harec` → 200 (count 447); `type=open-text` → 200
  (count 53); `type=match-text` → 200 (count 9); `level=banana` → **404**
- API payload: each question carries `number`, `text_fr`, `text_de`, its `answers`
  (`text_fr`/`text_de`/`correct`, catalogue order) and `figure_url` (or `null`)
- Training page: `GET /amateurfunk/harec/training` → 200, exposes `id="question-container"`,
  the `data-level="HAREC"` session hook and `/static/training.js`; `GET /static/training.js`
  → 200
- Existing routes still work: `/` 200, `/amateurfunk` 200, `/about` 200, `/api/catalogue` 200
- Counts still derived from the real catalogue: `/api/catalogue` →
  `{"levels": {"BASE": 77, "NOVICE": 235, "HAREC": 509}}`

## Coverage

| Level | TSTs executed | Tests | Result |
|-------|---------------|-------|--------|
| Unit | (existing TST-001..003, 015..018) | 19 | pass |
| Integration | TST-019, TST-020 | 30 (6 new) | pass |
| Policy | TST-022 | 9 (1 new) | pass |
| E2E | TST-021 | 0 | **deferred — browser (Playwright) not installed** |

| Module | Coverage | Delta from previous |
|--------|----------|---------------------|
| src/app.py | 98 % | new `GET /api/questions` + payload helper |
| src/catalogue.py | 93 % | — (reused by the endpoint) |
| src/i18n/__init__.py | 91 % | new training labels loaded via `t()` |
| **TOTAL** | **95 %** | — |

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-005 | TST-019 (API: level mcsa, unknown level 404, type switch, empty case); TST-020 (page container + session hook); TST-022 (policy: exactly one correct answer) | pass |
| REQ-005 (browser flow) | TST-021 | deferred (no browser) |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| API serves the right questions for the right level (REQ-005 AC1) | integration, property-based over the catalogue set (53/173/447) | High (passes) |
| Answers carry the `correct` flag in catalogue order (REQ-005 AC2) | integration compares the payload to the catalogue | High (passes) |
| Every mcsa question has exactly one correct answer (REQ-005 AC3 basis) | policy, full data scan (447 questions) | High (passes) |
| Unknown level rejected; sibling types reuse the endpoint | integration (404, open-text, match-text) | High (passes) |
| Training page exposes the container + the level to the client script (TST-020) | integration (markup) | High (passes) |
| Select → submit → green/red feedback → next (REQ-005 AC3/AC4) | client-side JS — checked only through the page hook and the API contract | Moderate — browser deferred |
| Random order / shuffled answers (REQ-005 AC1/AC2) | client-side shuffle — not exercised without a browser | Moderate — deferred (TST-021) |
| Text result, not colour-only (REQ-103) | markup carries „Richtig"/„Falsch" feedback labels | High (static) |

## Notes

- **E2E deferred (browser):** Playwright is not installed in this environment. TST-021 (select →
  submit → feedback → next in a real browser) is deferred (DEC-008); its behaviour is covered at
  the **integration** level — the API contract (TST-019) and the page hooks (TST-020). The
  shuffle and the green/red feedback logic run in `src/static/training.js` and remain
  browser-unverified.
- **TST-009 (container):** still deferred — no `docker` in this environment (unchanged).
- The mcsa slice is 447 of the 509 questions (BASE 53 / NOVICE 173 / HAREC 447 are the mcsa
  subsets of 77 / 235 / 509).
- One deprecation warning from `starlette.testclient` (`httpx` usage) — harmless.

**Coverage note (S2-025):** the 95 % figure above is **Python-only**. The client session
logic (`src/static/session.js`) is covered separately by `tests/js/session.test.js`
(`node --test`, 7 tests).
