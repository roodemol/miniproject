---
gse:
  type: methodology-feedback
  sprint: 4
  created: "2026-12-11"
  status: exported
---

# Sprint 4 — Methodology Feedback

## Summary

Eleven observations from a sprint that shipped two tasks (match-text / open-text answering and the
study-mode selection screen) but ran **6/3 points** — a second consecutive over-cap sprint. The
headline theme is **report & artefact claim integrity**: in one sprint the devil's advocate found
five [AI-INTEGRITY] findings, all of the "a claim presented as verified is not actually asserted"
class (two policy tests green before the sprint, a contrast value reported as test-verified but
untested, a carried acceptance criterion and an on-screen hint both contradicting the shipped code).
The other themes are **sprint governance discipline** (budget/counter/scope-trace) and
**client-layer verification & moving detection left**. Route chosen: **local export only** — no
tickets proposed, matching the project's established choice (sprint 3 also chose local export).

## Observations grouped by theme

### Theme 1: Report & artefact claim integrity

**Observation:** Five MEDIUM findings this sprint were flagged `[AI-INTEGRITY]` by the devil's
advocate, and they share one shape — a statement presented as verified when nothing verifies it:

- **RVW-158** — `campaign-010-TASK-022.md` presented TST-037 as validating the sprint-4 UI
  (`:focus-visible`, sidebar ≥ 44 px). Both sub-tests were already green **before** the sprint (the
  global rule and the 44 px sidebar predate it), so 2 of the 5 could never have failed.
- **RVW-159** — the same campaign stated a contrast value "verified numerically by the tests";
  no test touches the active-tile (`--accent-ink`) pair.
- **RVW-161** — a **carried** requirement, REQ-006 AC5 ("the union … in catalogue order"), contradicted
  the shipped behaviour (`training.js` shuffled every session). Nothing pinned the order.
- **RVW-163** — the on-screen match-text hint said all spaces are ignored, while `normalizeText`
  keeps a single internal space significant.

**Source:** `review.md` §AI Integrity Findings (RVW-158, RVW-159, RVW-161, RVW-163), `campaign-010-TASK-022.md`;
DEC-022 (the ordering reconciliation).

**Proposed improvement:** Add a **claim-provenance** check to the devil's-advocate perspective —
flag any sentence in a report or artefact that names a test as proving a claim when the test does
not actually fail if the behaviour regresses. Reinforce it with an artefact-reconciliation step at
activity closure: re-read the six carried design-overview sections and the REQ acceptance-criteria
text against the shipped code.

---

### Theme 2: Sprint governance discipline (budget, counter, scope-trace)

**Observation:** Three governance frictions in one sprint:

- Sprint 4 consumed **6/3 points** (DEC-019), the **second consecutive over-cap sprint** after
  sprint 3's 8/3. Sprint 3 had already proposed "require a short budget Gate for any post-PLAN
  addition when over cap"; that proposal is still open.
- The **P16 acceptance counter** read `consecutive_acceptances: 0` while the coach observed the user
  accept **4 Gates in a row** (at the beginner threshold 3). The counter was not maintained, so the
  pushback mechanism never fired (RVW-160; reconciled deterministically via `counters.py`).
- At REQS the **REQ-003 About rework** was written although it belongs to pool TASK-019, not to
  sprint 4. There is no REQS-closure guard that a new/changed REQ traces to an in-sprint TASK;
  DESIGN's scope analysis caught it one activity later and it was rolled back cleanly.

**Source:** DEC-019, RVW-160, coach `process_deviation` note at DESIGN closure, coach
`engagement_pattern` note at REQS closure, `status.yaml.activity_history`, sprint-3
`methodology-feedback.md`.

**Proposed improvement:** (1) implement the sprint-3 budget re-gate for post-PLAN additions;
(2) add a lightweight **REQS-closure guard** — every REQ created or modified this sprint must trace
to an in-sprint TASK, or be explicitly parked on its pool item; (3) write the P16 acceptance counter
at each Gate acceptance so the threshold is reachable.

---

### Theme 3: Client-layer verification & moving detection left

**Observation:** In all three sprints the automated campaign was **green before review**, yet review
found HIGH-severity defects every time (sprint-1: 1, sprint-2: 3, sprint-3: 1). The recurring HIGHs
sit in the client/interaction layer the suite barely exercises (96 Python tests vs 17 JS before this
sprint). Sprint 4's declared pyramid still names **E2E 25%** but there are **0 E2E tests**
(TASK-010 deferred for a 4th sprint); the strategy-review auto-triggers did not fire, so the drift
would have stayed silent. Encouragingly, sprint 4 moved some detection left: the DOM-free helpers +
DOM harness (`tests/js/`) closed part of the client gap, and REQS caught the sprint's first HIGH
before any code existed.

**Source:** coach `quality_trends` notes (sprint promotion, TESTS closure), `plan-summary.md`
sprints 1-3, `test-strategy.md` (E2E 25% deferred), TASK-010/DEC-008, `campaign-009/010`.

**Proposed improvement:** Schedule **TASK-010** (Playwright layer) in the next sprint so the
deferred level stops slipping; label a campaign by the layers it actually exercises; keep the DOM
harness as the interim net until then.

---

## Totals

- **Observations collected:** 11
- **Themes produced:** 3 (+ 1 calibration note — the beginner pushback threshold has never fired across 4 sprints, currently masked by the counter bug RVW-160)
- **Severity split:** 0 HIGH / 9 MEDIUM / 2 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream:** none

## Next steps

- Share this file through any channel if desired (it is a standalone document).
- Re-run `/gse:compound --axis methodology` after a few sprints to check whether the claim-provenance
  and client-layer themes recur.
- Consider `/gse:integrate` Axe 2 in a later sprint if a theme becomes a confirmed ticket.
