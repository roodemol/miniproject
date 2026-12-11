---
gse:
  type: alignment
  sprint: 4
  branch: gse/sprint-04/integration
  traces:
    decided_by: []
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Alignment — Sprint 4

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation, after the next sprint's starting
> files were seeded in `docs/sprints/sprint-05/`. It checks that requirements and tests still agree
> across the whole project (all sprints, archive included). Read by the next `/gse:plan` Step 0.7
> as an Inform display (no question asked).

## Summary

| Measure | Count |
|---------|-------|
| REQs active (end of sprint) | 11 (REQ-001…REQ-008, REQ-101…REQ-103) |
| REQs added this sprint | 2 (REQ-007 match-text/open-text; REQ-008 study-mode selection screen) |
| REQs changed this sprint | 2 (REQ-005 — question order is catalogue order, not random; REQ-006 — session includes match-text/open-text, AC5 order stated as catalogue order) |
| REQs retired this sprint | 0 |
| TSTs added this sprint | 12 (TST-028…TST-039) |

_REQ-003's About-page rework was written at REQS but belongs to pool TASK-019; it was **rolled back**
the same sprint (caught by the DESIGN scope analysis), so REQ-003 is unchanged net — its `Changed:`
still reads sprint 3. See Axe 2, theme 2._

_Feature slugs inferred during carry-over (REQs that had none):_ none — all REQs already carried a slug.

## Requirements ↔ Tests

_Findings of the `traceability` check (`project-audit.py --check traceability --json`)._

| Severity | Finding | IDs |
|----------|---------|-----|
| MEDIUM | Must REQ without a recognised TST — **false positive**: TST-014 validates REQ-101 but sprint-1's TST block uses the older `**Source:**` bullet instead of `**Validates:**`, which the check does not accept | REQ-101 / TST-014 (AUD-001) |

Coverage is otherwise complete: every active Must REQ (REQ-001…REQ-008, REQ-101) is validated by at
least one TST; REQ-102/103 (`Should`) are covered (TST-009 deferred, DEC-009; TST-018, TST-037).
The new REQ-007/REQ-008 trace lines and matrix rows were rebuilt during FIX (RVW-131).

## Design overview changes

- Architecture Overview — added the **study-mode selection** page to the page list.
- Component Diagram — `PageRoutes` now renders `modes` as well; QuestionsAPI note that mcsa answers may carry a picture and match-text/open-text carry a `solution`.
- Interface Contracts — added the **PageRoutes — study-mode selection** route (`GET /amateurfunk/{level}/modes`, level validated, inert non-anchor tiles).
- Data Model — `Question.type` records mcsa/match-text/open-text; no new entity (the types already existed in the catalogue).
- Shared State — `session_questions` fixed to catalogue order (RVW-161); `session_statuses` extended with the **partial** state; the closing line reworded to state the mode screen is a route with only Thementraining active (RVW-143).
- Technology Choices — no change.

## Carried open questions

_Open questions still `status: pending`, carried into the next sprint's reqs.md / design.md._

| OQ ID | Question | From file |
|-------|----------|-----------|
| — | none pending | — |

_OQ-003 (match-text diacritics) and OQ-004 (mode-screen routing) were resolved in sprint 4 (DESIGN)._

## REQ id guard

No REQ id lost: OK
