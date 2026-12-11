---
gse:
  id: TCP-003
  type: test-campaign
  title: "Sprint 1 / TASK-003 — exam selection, licence levels and About (R1)"
  sprint: 1
  branch: gse/sprint-01/feat/platform-selection
  traces:
    implements: [REQ-001, REQ-002, REQ-003]
    derives_from: [TASK-003, DEC-001, DEC-005, DEC-006]
  created: "2026-12-10"
---

# Test Campaign TCP-003 — Sprint 1 / TASK-003

## Summary

- Executed: 30 tests (8 unit, 16 integration, 6 policy, 0 E2E)
- Passed: 30 (100%)
- Failed: 0
- Duration: 1.20 s
- Code coverage: not measured (`coverage` is not installed in this environment; deferred)
- Command: `python3 -m pytest -q`
- ATDD: acceptance tests written first (`tests/integration/test_acceptance_r1.py`),
  seen failing (3 failures — behaviour missing), then implemented; all green after.

## Failures

_None in the canonical run._

Expected-fail check (before implementation, not a canonical run): 3 of the 7 new acceptance
tests failed for the right reason — `GET /amateurfunk` returned **404** and the home screen
linked to `/amateurfunk/base/training` instead of the licence-level selection `/amateurfunk`.
The other 4 already passed and are kept as regression tests for behaviour delivered in
TASK-001/TASK-002.

| ID | Test | Expected | Got | Linked to |
|----|------|----------|-----|-----------|
|    |      |          |     |           |

## Evidence

- Test command: `python3 -m pytest -q` → `30 passed, 1 warning in 1.20s`
- Per level: `pytest tests/unit` → 8 passed; `pytest tests/integration` → 16 passed;
  `pytest tests/policy` → 6 passed
- Acceptance file: `pytest tests/integration/test_acceptance_r1.py` → 7 passed
- The committed acceptance test is unchanged since its commit (`git diff --quiet 0099bca
  -- tests/integration/test_acceptance_r1.py` → clean)
- Counts still derived from the real catalogue: `/api/catalogue` →
  `{"levels": {"BASE": 77, "NOVICE": 235, "HAREC": 509}}` (no count literal in `src/`)
- Route checks (TestClient): `GET /` 200, `GET /amateurfunk` 200, `GET /amateurfunk/base/training`
  200, `/amateurfunk/novice/training` 200, `/amateurfunk/harec/training` 200, `GET /about` 200,
  `/api/catalogue` 200, `/static/style.css` 200, both RL logos 200
- Home: the enabled amateur-radio area is a link to `/amateurfunk`; the disabled areas render
  without an anchor and carry `aria-disabled` (REQ-001)

## Coverage

| Level | TSTs executed | Tests | Result |
|-------|---------------|-------|--------|
| Unit | TST-001, TST-002, TST-003 | 8 | pass |
| Integration | TST-004, TST-005, TST-006, TST-007, TST-008, TST-017 | 16 | pass |
| Policy | TST-014, TST-015, TST-016 | 6 | pass |
| E2E | TST-010, TST-011, TST-012, TST-013 | 0 | **deferred — browser (Playwright) not installed** |

| Module | Coverage | Delta from previous |
|--------|----------|---------------------|
| _(not measured this run — `coverage` unavailable)_ | — | — |

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-001 | TST-004 (acceptance + integration) | pass |
| REQ-002 | TST-001 (unit); TST-008 + acceptance (integration) | pass |
| REQ-003 | TST-003, TST-005, TST-006 (unit + integration + acceptance) | pass |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Home link targets / clickable disabled areas (REQ-001) | acceptance + integration, property-based over the area data | High (passes) |
| Level → question count (REQ-002) | acceptance asserts the derived counts (509/235/77) + links to training | High (passes) |
| About identity and licences (REQ-003) | acceptance asserts name, version, EUPL v1.2, © ILR, repo link, author, logo | High (passes) |
| Keyboard/contrast accessibility (DEC-002) | static (focus outline, non-colour status) — no automated a11y scan | Moderate — manual |
| E2E navigation in a real browser (TST-010..013) | deferred (Playwright absent) — checked at integration level only | Moderate — deferred |
| Coverage threshold (60%) | not measured this run | Moderate — deferred |

## Notes

- **E2E deferred (browser):** Playwright is not installed in this environment. TST-010, TST-011,
  TST-012 and TST-013 (browser user flows) are deferred; their acceptance criteria are checked
  at the **integration** level in `tests/integration/test_acceptance_r1.py` (TestClient).
- **TST-009 (container):** still deferred — no `docker` in this environment (unchanged from
  TCP-001/TCP-002).
- **Coverage not measured:** the `coverage` module is not installed; the 60% target remains
  unverified. Deferred.
- One deprecation warning from `starlette.testclient` (`httpx` usage) — harmless.
