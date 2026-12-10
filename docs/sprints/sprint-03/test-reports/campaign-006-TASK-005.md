---
gse:
  id: TCP-006
  type: test-campaign
  title: "Sprint 3 / TASK-005 — topic training with the question sidebar (R3)"
  sprint: 3
  branch: gse/sprint-03/feat/topic-training
  traces:
    implements: [REQ-006]
    derives_from: [TASK-005, DEC-017, DES-006]
  created: "2026-12-10"
---

# Test Campaign TCP-006 — Sprint 3 / TASK-005

## Summary

- Executed: 75 Python tests (19 unit, 47 integration, 9 policy, 0 E2E) + 12 JavaScript tests
- Passed: 75/75 Python (100%) · 12/12 JavaScript (100%)
- Failed: 0
- Code coverage: **95 %** (target 80 %) — `src/app.py` 99 %, `src/catalogue.py` 93 %,
  `src/i18n/__init__.py` 91 %
- Commands: `python3 -m pytest -q --cov=src` · `node --test tests/js/session.test.js`
- ATDD: acceptance tests written first (`tests/integration/test_acceptance_r3.py`,
  `tests/js/session.test.js`), seen failing (5 of 6 new API tests red — the endpoints and the
  session-status functions did not exist yet), then implemented; all green after.

## New tests this campaign

| ID | Level | What it checks | Result |
|----|-------|----------------|--------|
| TST-024 | unit (JS) | session model: per-question status (neutral/correct/wrong), current index, jump (+ clamping, immutability) | pass (5 assertions) |
| TST-025 | integration | categories API (names + counts per level: 1.1 → 108/69/21), category filter returns exactly that category's questions (checked against the raw catalogue, an independent oracle), unknown level → 404, unknown category → empty | pass (6) |
| — | integration | the topics page lists the level's category checkboxes; the training page carries the chosen categories and the sidebar shell | pass (4) |

## Failures

_None in the canonical run._

Expected-fail check (before implementation, not a canonical run): 5 of the 6 new API tests
failed for the right reason — `/api/categories` did not exist (404) and `/api/questions`
ignored the `category` filter (it returned all mcsa questions). The 6th (`unknown level → 404`)
already passed because a missing route also returns 404; kept as a regression guard. The 5 new
JavaScript tests failed with `session.createSession is not a function`.

## Scope reconciliation

Files changed since the activity baseline map one-to-one to REQ-006 (TASK-005); no out-of-scope
addition, no omission.
