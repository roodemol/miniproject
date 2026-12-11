---
gse:
  type: alignment
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    decided_by: []
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Alignment — Sprint 1

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only), after the
> next sprint's starting files were seeded in `docs/sprints/sprint-02/`. It checks that
> requirements and tests still agree across the whole project (all sprints, archive included).
> Read by the next `/gse:plan` Step 0.7 as an Inform display (no question asked).

## Summary

| Measure                          | Count |
|----------------------------------|-------|
| REQs active (end of sprint)      | 7     |
| REQs added this sprint           | 7     |
| REQs changed this sprint         | 2     |
| REQs retired this sprint         | 0     |
| TSTs added this sprint           | 18    |

_Feature slugs inferred during carry-over (REQs that had none):_ none

## Requirements ↔ Tests

_Findings of the `traceability` check (`project-audit.py --check traceability --json`, run 2026-12-10):_

| Severity | Finding                               | IDs                  |
|----------|---------------------------------------|----------------------|
| MEDIUM   | Must REQ without TST: REQ-101         | REQ-101              |

> **Honest note:** the check's heuristic looks for a `**Validates:**` / `**Implements:**` /
> frontmatter `validates:` link. REQ-101 *is* covered by the policy test **TST-014**
> (`docs/sprints/sprint-01/test-strategy.md`), which links it through `**Enforces:**` /
> `enforces: [REQ-101, DEC-003]` instead — a link form the check does not recognise. The finding
> is therefore a false positive of the check's current heuristic, not a real coverage gap; it is
> recorded as-is rather than hidden. No REQ id was lost. Recommendation for a future sprint:
> either the check should also count `enforces:` links, or the policy test should also carry a
> `Validates:` line.

## Design overview changes

_Changes this sprint to the carried-over overview sections of design.md (Architecture Overview,
Component Diagram, Interface Contracts, Data Model, Shared State, Technology Choices), reconciled
in the review/fix pass (RVW-008, commit `0b197c9`) and by DEC-007._

- **Component Diagram** — figures moved from `images/` to `questions/qNNN/` (DEC-007); the documented-but-unimplemented `/api/question/{n}` endpoint was removed; the Static asset line updated.
- **Interface Contracts** — `CatalogueReader` corrected: return types fixed, `counts()` added, `figure_url` added; `figure_path` documented as an implementation detail that consumers must not use for serving (RVW-023).
- **Data Model** — `Question` now records its own `folder` (`data/amateurfunk-ilr/questions/qNNN/`) as the home of its materials (DEC-007).
- **Architecture Overview** — no change.
- **Shared State** — no change (a `FL/DE` typo was corrected to `FR/DE` during carry-over).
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
