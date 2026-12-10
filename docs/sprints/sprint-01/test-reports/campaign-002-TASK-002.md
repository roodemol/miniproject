---
gse:
  id: TCP-002
  type: test-campaign
  title: "Sprint 1 / TASK-002 — catalogue import, per-question folders and reader"
  sprint: 1
  branch: gse/sprint-01/chore/import-catalogue
  traces:
    implements: [REQ-004]
    derives_from: [TASK-002, DEC-007]
  created: "2026-12-10"
---

# Test Campaign TCP-002 — Sprint 1 / TASK-002

## Summary

- Executed: 23 tests (8 unit, 9 integration, 6 policy, 0 E2E)
- Passed: 23 (100%)
- Failed: 0
- Duration: 1.29 s
- Code coverage: not measured (`coverage` is not installed in this environment; deferred)
- Command: `python3 -m pytest -q`

## Failures

_None._

| ID | Test | Expected | Got | Linked to |
|----|------|----------|-----|-----------|
|    |      |          |     |           |

## Evidence

- Test command: `python3 -m pytest -q` → `23 passed, 1 warning in 1.29s`
- Per level: `pytest tests/unit` → 8 passed; `pytest tests/integration` → 9 passed;
  `pytest tests/policy` → 6 passed
- Counts derived from the real catalogue: `/api/catalogue` → `{"levels": {"BASE": 77, "NOVICE": 235, "HAREC": 509}}`
- Per-question folders on disk: 509 folders under `data/amateurfunk-ilr/questions/`
  (92 with materials, 417 empty tracked via `.gitkeep`); every referenced figure present
- Route smoke (TestClient, exercised by the integration tests): `GET /` 200, `/about` 200,
  `/amateurfunk/harec/training` 200, `/amateurfunk/base/training` 200, `/api/catalogue` 200,
  `/static/style.css` 200, both RL logos 200

## Coverage

| Level | TSTs executed | Tests | Result |
|-------|---------------|-------|--------|
| Unit | TST-001, TST-002 | 6 | pass |
| Integration | TST-004, TST-006, TST-007, TST-008, TST-017 | 9 | pass |
| Policy | TST-014, TST-015, TST-016 | 6 | pass |
| E2E | — | 0 | not in this TASK (TASK-003) |

| Module | Coverage | Delta from previous |
|--------|----------|---------------------|
| _(not measured this run — `coverage` unavailable)_ | — | — |

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-004 | TST-001, TST-002 (unit); TST-007, TST-017 (integration); TST-015, TST-016 (policy) | pass |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Catalogue structure drift (REQ-004) | parse + schema validation, real 509-question data | High (passes) |
| Figure resolution / path traversal (REQ-004, DEC-007) | unit (int-derived path) + policy (no user string concatenated) | High (passes) |
| Per-question folder completeness (DEC-007) | integration scan of every question + referenced figure | High (passes) |
| Coverage threshold (60%) | not measured this run | Moderate — deferred |

## Notes

- **Coverage not measured:** the `coverage` module is not installed; the 60% target
  remains unverified. Deferred to a later run (tooling can be added before DELIVER).
- **TST-009 (container):** still deferred — no `docker` in this environment (unchanged
  from TCP-001).
- One deprecation warning from `starlette.testclient` (`httpx` usage) — harmless.
