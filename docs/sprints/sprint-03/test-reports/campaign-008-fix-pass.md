---
gse:
  id: TCP-008
  type: test-campaign
  title: "Sprint 3 / fix pass — regression evidence after RVW-037…061"
  sprint: 3
  branch: gse/sprint-03/fix/rvw-037-061
  traces:
    implements: [REQ-005, REQ-006]
    derives_from: [RVW-037, RVW-038, RVW-039, RVW-040, RVW-041, RVW-042, RVW-043, RVW-044, RVW-045, RVW-046, RVW-047, RVW-048, RVW-049, RVW-050, RVW-051, RVW-052, RVW-053, RVW-054, RVW-055, RVW-056, RVW-057, RVW-058, RVW-059, RVW-060, RVW-061]
  created: "2026-12-10"
---

# Test Campaign TCP-008 — Sprint 3 / fix pass

## Summary

- Executed: 96 Python tests (24 unit, 59 integration, 13 policy, 0 E2E) + 17 JavaScript tests
- Passed: 96/96 Python (100%) · 17/17 JavaScript (100%)
- Failed: 0
- Code coverage: **97 %** (target 80 %) — `src/app.py` 99 %, `src/catalogue.py` 97 %,
  `src/i18n/__init__.py` 91 %
- Commands: `python3 -m pytest -q --cov=src` · `node --test tests/js/session.test.js`
- This campaign re-validates the suite **after** the `/gse:fix` pass for the 25 sprint-3 review
  findings; it supersedes the produce-time campaigns (TCP-006, TCP-007) as the current evidence.

## New / updated tests this campaign

| Finding | Level | What it checks | Result |
|---------|-------|----------------|--------|
| RVW-044 | integration | `/api/categories` equals the raw catalogue (set + counts) for every level | pass |
| RVW-045 | unit | `_validate` rejects a question whose `cat` does not match its category | pass |
| RVW-047/053 | unit | an answer-picture URL resolves, is cached, and rejects a non-basename | pass |
| RVW-050 | integration | the withheld `question.png` is 404; referenced figures/pictures stay 200 | pass |
| RVW-037 | integration | the language switch preserves the query string (categories) | pass |
| RVW-041 | integration | the question precedes the sidebar in the DOM | pass |
| RVW-038 | integration + policy | the sidebar status is not colour-only | pass |
| RVW-046 | integration | picture answers render an `<img>` with alt text | pass |
| RVW-055 | integration | several categories are a union, in catalogue order | pass |
| RVW-056 | integration | the category filter composes with a non-mcsa type | pass |
| RVW-057 | unit (JS) | TST-024 edge cases (empty session, same-index jump, answer twice) | pass |
| RVW-059 | policy | every referenced answer picture exists on disk | pass |
| RVW-060 | integration + policy | the header markup and the global focus indicator remain | pass |

## Failures

_None in the canonical run._

## Scope reconciliation

Changed files map to the review findings: code (`src/app.py`, `src/catalogue.py`,
`src/static/{training,session}.js`, `src/static/style.css`, `src/templates/{base,training}.html`),
tests, and documentation/state (`design.md`, `reqs.md`, `test-strategy.md`, `plan.yaml`,
`decisions.md`). No out-of-scope addition, no omission.
