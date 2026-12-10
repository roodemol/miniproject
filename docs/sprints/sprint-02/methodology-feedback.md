---
gse:
  type: methodology-feedback
  sprint: 2
  created: "2026-12-10"
  status: exported
---

# Sprint 2 — Methodology Feedback

> Local export (routing: user chose local-only at the Axe 2 closure Gate). Share manually via any channel.

## Summary

Twelve observations from sprint 2 grouped into **6 themes**. Sprint 2 delivered a thin mcsa slice
(TASK-012, 3 pts) plus a quick-path error-page change (TASK-014). REVIEW gathered **30 findings
(3 HIGH, 11 MEDIUM, 16 LOW)** from 7 perspectives **plus the user's own test run** — all fixed in one
pass. The headline friction is a **"green" verification report that hid untested client behaviour**,
and **claims (contracts, traceability, coverage) that had drifted from the code**.

## Observations grouped by theme

### Theme 1: A green report can hide untested behaviour (and only a user test found it)

**Observation:** the campaign reported "58 passed / 95 % coverage" while REQ-005's entire behaviour
(random order, shuffled answers, feedback, next) lived in `src/static/training.js` with **no test**.
The gap was proven by the user's own test: the feedback rendered "undefined" (the labels dict was
keyed `training.correct` while the client read `correct`). The suite could not catch it.
**Sources:** user test run (S2-001); test-strategist + devil-advocate (S2-002).
**Proposed improvement:** for client-side slices, either add a JS test harness (`node --test`) to the
verification claim, or label the fact clearly as "backend coverage only — client behaviour unverified"
before the number is quoted. The `.js` deliverable should count in the sprint's evidence.

### Theme 2: A written contract can encode a capability that does not exist

**Observation:** the interface contract, DEC-012 and TST-019 all asserted that the sibling question
types (match-text / open-text) "reuse the endpoint" and that "TST-019 stays valid". The payload was
mcsa-shaped and silently dropped `solution`, so the endpoint could not serve them — and the test
asserted only the question **numbers**, so it could not notice.
**Sources:** architect + devil-advocate (S2-003).
**Proposed improvement:** when a contract names a capability, the test must exercise the capability's
**payload**, not only its identity. A green test whose assertions are strictly weaker than the contract
is a false friend.

### Theme 3: Carried artefacts drift after a mid-sprint change (recurring)

**Observation:** after the preview reworded REQ-005's AC (select-then-submit) and the endpoint gained
`solution`, the carried `design.md` overview/contract, REQ-005's capability sentence and its traceability
row were not reconciled — the architect, requirements-analyst and devil-advocate each caught a piece at
REVIEW. The same pattern appeared in sprint 1 (RVW-008/013/029).
**Sources:** S2-008, S2-009, S2-013, S2-014; sprint-1 RVW-008/013/029.
**Proposed improvement:** when a sprint changes an AC, a contract or a field, add a one-line "reconcile
the carried artefacts" checklist to the activity that made the change (REQS/DESIGN/PRODUCE), rather than
discovering it at REVIEW for the second sprint in a row.

### Theme 4: Test oracles that mirror the implementation cannot find its mistakes

**Observation:** `tests/integration/test_acceptance_r2.py` rebuilt the endpoint's own filter predicate
to derive its expected set; the most likely defect (forgetting the licence filter) would produce the
same wrong expectation. The same self-referential pattern was flagged in sprint 1 (the count test).
**Sources:** code-reviewer + test-strategist (S2-008); sprint-1 RVW-021.
**Proposed improvement:** the expected side of an assertion should be derived **independently** of the
production path (disjoint sets, a spot-checked number, a separate fixture) — a short note in the test
template would make the rule visible.

### Theme 5: Guardrail deferrals and Gate choices need their record at the moment, with framing

**Observation:** the E2E/container deferrals and the button-contrast exception were recorded as DECs
only when REVIEW/FIX surfaced them (DEC-008/009/013); the sprint's Gate DECs (DEC-010/011/012) omitted
the `Excluded alternative:` line that makes a Gate auditable (P8 anti-framing).
**Sources:** requirements-analyst + devil-advocate (S2-026); sprint-1 RVW-007 (same class).
**Proposed improvement:** prompt for the deferral DEC (and the excluded alternative) **at the point of
deferral/choice**, not at REVIEW — the exits already exist, they are just applied late.

### Theme 6: Small, showable slices keep `main` demoable (a positive, keep it)

**Observation:** accepting the advisor's thin-slice and 3-point-budget advice produced one small,
**demonstrable** increment (answer a question) instead of a large increment with nothing to show —
and the first three questions of the closure could then be tested by the user in minutes.
**Sources:** advisor tickets #1/#2; DEC-010/011; the user's own test run.
**Proposed improvement:** keep the thin end-to-end slice as the **default shape** before the closure;
it also shortens the review/fix loop because the increment is small.

## Calibration note

Two `plan-summary.md` archives now exist (sprint 1, sprint 2), so the falsifiability review runs:
- **P16 pushback (beginner = 3):** never triggered across two sprints despite many Gates accepted on
  the recommended default — a signal the threshold (or the counter writes) may need revisiting.
- **Findings density:** 36 (sprint 1) → 30 (sprint 2) — still high relative to a 3-point sprint; the
  small-slice shape reduces review surface but the pattern of "claims drifting from code" persists.
- **Velocity:** 9 pts → 3 pts (advisor-shaped) — as intended by the small-sprint recommendation.
