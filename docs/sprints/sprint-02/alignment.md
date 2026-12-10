---
gse:
  type: alignment
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    decided_by: []
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Alignment — Sprint 2

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only), after the
> next sprint's starting files were seeded in `docs/sprints/sprint-03/`. It checks that
> requirements and tests still agree across the whole project (all sprints, archive included).
> Read by the next `/gse:plan` Step 0.7 as an Inform display (no question asked).

## Summary

| Measure                          | Count |
|----------------------------------|-------|
| REQs active (end of sprint)      | 8     |
| REQs added this sprint           | 1     |
| REQs changed this sprint         | 1     |
| REQs retired this sprint         | 0     |
| TSTs added this sprint           | 4     |

_REQs active = REQ-001..REQ-005 (functional) + REQ-101..REQ-103 (non-functional). REQ-005 was
both added and changed this sprint (select-then-submit wording). TSTs added = TST-019..TST-022._

_Feature slugs inferred during carry-over (REQs that had none):_ none

## Requirements ↔ Tests

_Findings of the `traceability` check (`project-audit.py --check traceability --json`, run 2026-12-10):_

| Severity | Finding                               | IDs                  |
|----------|---------------------------------------|----------------------|
| MEDIUM   | Must REQ without TST: REQ-101         | REQ-101              |

> **Honest note:** this is the same heuristic false positive recorded for sprint 1. The check
> looks for a `**Validates:**` / `**Implements:**` / frontmatter `validates:` link. REQ-101 *is*
> covered by the policy test **TST-014**, which links it through `**Enforces:**` /
> `enforces: [REQ-101, DEC-003]` instead — a link form the check does not recognise. The finding is
> therefore a false positive of the check's current heuristic, not a real coverage gap; it is
> recorded as-is rather than hidden. No REQ id was lost. Recommendation (carried from sprint 1):
> either the check should also count `enforces:` links, or the policy test should also carry a
> `Validates:` line. Note that REQ-005, which the sprint-2 review had flagged as `tested_by (—)`
> (S2-009), is now correctly linked and is **not** reported by the check.

## Design overview changes

_Changes this sprint to the carried-over overview sections of design.md (Architecture Overview,
Component Diagram, Interface Contracts, Data Model, Shared State, Technology Choices), reconciled
in the review/fix pass (S2-014)._

- **Component Diagram** — the `QuestionsAPI` line now documents the `type=<type>` query parameter (S2-030/S2-014).
- **Shared State** — the `selected_level` row was corrected: its scope now includes `QuestionsAPI` (and the training client via the `data-level` attribute), and the mechanism is the query parameter for the API, not a path segment (S2-014).
- **Interface Contracts** — `QuestionsAPI` documents the optional `type` parameter (default `mcsa`); the payload shaper now serves the sibling types' `solution` field (S2-003). Other interfaces unchanged.
- **Architecture Overview** — no change.
- **Data Model** — no change (the `Question` entity already lists `solution`).
- **Technology Choices** — no change.

## Carried open questions

_Open questions still `status: pending`, carried into the next sprint's reqs.md / design.md._

| OQ ID  | Question                 | From file   |
|--------|--------------------------|-------------|
| —      | none pending             | —           |

_OQ-001 (visual identity) and OQ-002 (accessibility target) were resolved in sprint 1 (DESIGN)._

## REQ id guard

_Either the line below, or the DEC- recorded when the user chose Override — proceed anyway
(a REQ id present in an earlier reqs.md is missing from the seeded one)._

No REQ id lost: OK
