---
gse:
  type: methodology-feedback
  sprint: 3
  created: "2026-12-10"
  status: exported
---

# Sprint 3 — Methodology Feedback

## Summary

Six observations, grouped into six themes, from a sprint that shipped 5 tasks but ran 8/3 points
and required a mid-sprint repository reconciliation. The headline theme is **branch/record
hygiene** (records committed to `main` while the code lived on the sprint branch), followed by
**budget/Gate discipline** (ad-hoc additions after the over-budget Gate). Route chosen: **local
export only** — no tickets proposed this sprint.

## Observations grouped by theme

### Theme 1: Branch/record hygiene

**Observation:** During sprint 3, planning/record commits (`gse(sprint-03/…)`) and the post-review
state landed on `main`, while the sprint-3 code lived on `gse/sprint-03/integration`. The review's
devil's advocate made two claims that "did not survive verification" precisely because it read one
branch and the records lived on the other. Delivery required resetting `main` to `origin/main`
(v0.2.0) and consolidating everything on the integration branch.

**Source:** `review.md` §P16 (AI Integrity Findings), `plan-summary.md`, conversation;
tags `gse-backup/main-before-reconcile-2026-12-10`.

**Proposed improvement:** Make `protect_main` cover state/record commits too (or warn on any commit
to `main` while a sprint is active), so the record-only exemption cannot split the two halves of a
sprint across branches.

---

### Theme 2: Budget/Gate discipline for post-plan additions

**Observation:** DEC-016 gated sprint 3 at 5/3 points. TASK-016, TASK-017 and TASK-018 were then
added ad-hoc (small user requests) with no fresh budget Gate; the plan ledger stayed at 5/3 until
the review flagged it (RVW-051) and DEC-018 covered the additions retrospectively. Final: 8/3.

**Source:** RVW-051, DEC-016, DEC-018, `plan-summary.md`.

**Proposed improvement:** Require a one-line budget Gate for any task added after PLAN when the
sprint is already over its cap.

---

### Theme 3: State-vs-git consistency between closures

**Observation:** Between activity closures the governance state lagged git (TASK-015 was `planned`
on the integration branch although its code was committed and merged; the plan workflow still read
`produce` after PRODUCE had finished). The review read the stale snapshot and reported a
non-reproducible claim.

**Source:** `review.md` §P16, `backlog.yaml`/`plan.yaml` history, conversation.

**Proposed improvement:** Extend the activity-closure check to flag any TASK whose status disagrees
with its git fact (branch committed but status not advanced).

---

### Theme 4: Cross-sprint TST format drift

**Observation:** `project-audit.py --check traceability` reports REQ-101 (Must) as having no TST,
but TST-014 in `docs/sprints/sprint-01/test-strategy.md` does validate it — using the older
`**Source:**` bullet instead of `**Validates:**`. The check sees the drift as a real gap.

**Source:** `AUD-001`, `docs/sprints/sprint-01/test-strategy.md` (TST-014).

**Proposed improvement:** Accept `**Source:**` as a valid coverage link in the traceability check,
or normalise headings during carry-over.

---

### Theme 5: Session sustainability

**Observation:** The entire project — HUG, adopt and three sprints — ran on a single calendar day;
sprint 3 alone packed eight activities, a 25-finding review and a fix pass into roughly three hours.

**Source:** coach `sustainability` axis; `status.yaml.activity_history`.

**Proposed improvement:** Encourage a `/gse:pause` between activities; offer to split a long sprint
across sessions.

---

### Theme 6: Deferred test layer

**Observation:** The declared test strategy includes an E2E layer, but it remains deferred
(TASK-010, DEC-008), and two page-level acceptance criteria (RVW-043/046) had no automated coverage
until the fix pass.

**Source:** `test-strategy.md`, `review.md` (RVW-043, RVW-046), DEC-008.

**Proposed improvement:** Schedule TASK-010 (the Playwright layer) in the next sprint so the
deferred level stops slipping.

## Totals

- **Observations collected:** 6
- **Themes produced:** 6
- **Severity split:** 2 HIGH / 3 MEDIUM / 1 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream:** none

## Next steps

- Share this file through any channel if desired (it is a standalone document).
- Re-run `/gse:compound --axis methodology` after a few sprints to check whether the branch/record
  and budget themes recur.
- Consider `/gse:integrate` Axe 2 in a later sprint if a theme becomes a confirmed ticket.
