---
gse:
  id: TCP-001
  type: test-campaign
  title: "Sprint 1 / TASK-001 — scaffold verification"
  sprint: 1
  branch: gse/sprint-01/chore/app-scaffold
  traces:
    implements: [REQ-101, REQ-102]
    derives_from: [TASK-001]
  created: "2026-12-10"
---

# Test Campaign TCP-001 — Sprint 1 / TASK-001

## Summary

- Executed: 12 tests (4 unit, 6 integration, 2 policy, 0 E2E)
- Passed: 12 (100%)
- Failed: 0
- Duration: 0.85 s
- Code coverage: not measured (coverage is deferred; no `--cov` run this task)
- Command: `python3 -m pytest -q`

## Failures

_None._

| ID | Test | Expected | Got | Linked to |
|----|------|----------|-----|-----------|
|    |      |          |     |           |

## Evidence

- Test command: `python3 -m pytest -q` → `12 passed, 1 warning in 0.85s`
- Per level: `pytest tests/unit` → 4 passed; `pytest tests/integration` → 6 passed; `pytest tests/policy` → 2 passed
- Pages served (TestClient, exercised by the integration tests): `GET /` 200, `/about` 200,
  `/amateurfunk/harec/training` 200, `/static/style.css` 200, both RL logos 200, `/api/catalogue` 200

## Coverage

| Level | TSTs executed | Tests | Result |
|-------|---------------|-------|--------|
| Unit | TST-001 (partial), TST-002 (partial), TST-003 | 3 | pass |
| Integration | TST-004, TST-006, TST-007, TST-008 (partial) | 5 | pass |
| Policy | TST-014 | 2 | pass |
| E2E | — | 0 | not in this TASK (TASK-003) |

Full TST-001/002/004/007/008 behaviour lands with TASK-002 / TASK-003; this campaign
verifies the TASK-001 scaffold (structure, headers, smoke behaviour).

| Module | Coverage | Delta from previous |
|--------|----------|---------------------|
| _(not measured this run)_ | — | — |

## Requirements Coverage

| REQ ID | Test Cases | Status |
|--------|------------|--------|
| REQ-101 | TST-014 (policy: source under `src/`, headers, tests mirror `src/`) | pass |
| REQ-102 | TST-009 (container) — **deferred: `docker` unavailable** | deferred |

## Risk Coverage

| Risk Area | Test Depth | Confidence |
|-----------|------------|------------|
| Project structure / maintainability (REQ-101) | policy scan over `src/` + `tests/` | High (passes) |
| Container readiness (REQ-102) | none — Dockerfile present, not executed | Moderate — build unverified |

## Notes

- **TST-009 deferred:** `docker` is not installed in this environment (`command -v docker`
  returns nothing), so the container build/listen check could not be executed. The root
  `Dockerfile` (port 8000) is present and unchanged; the build remains to be verified
  before DELIVER or on a host with Docker.
- One deprecation warning from `starlette.testclient` (`httpx` usage) — harmless, tracked
  for a future tooling bump; not a test failure.
