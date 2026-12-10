---
gse:
  type: alignment
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    decided_by: []
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Alignment — Sprint 3

> Written by `/gse:compound` Step 4.5 — Sprint Consolidation, after the next sprint's starting
> files were seeded in `docs/sprints/sprint-04/`. It checks that requirements and tests still agree
> across the whole project (all sprints, archive included). Read by the next `/gse:plan` Step 0.7
> as an Inform display (no question asked).

## Summary

| Measure | Count |
|---------|-------|
| REQs active (end of sprint) | 9 |
| REQs added this sprint | 1 (REQ-006) |
| REQs changed this sprint | 2 (REQ-005 picture answers; REQ-006 post-review ACs) |
| REQs retired this sprint | 0 |
| TSTs added this sprint | 5 (TST-023…TST-027) |

_Feature slugs inferred during carry-over (REQs that had none):_ none — all REQs already carried a slug.

## Requirements ↔ Tests

_Findings of the `traceability` check (`project-audit.py --check traceability`)._

| Severity | Finding | IDs |
|----------|---------|-----|
| MEDIUM | Must REQ without a recognised TST — **false positive**: TST-014 validates REQ-101 but sprint-1's TST block uses the older `**Source:**` bullet instead of `**Validates:**`, which the check does not accept | REQ-101 / TST-014 (AUD-001) |

Coverage is otherwise complete: every active Must REQ (REQ-001…REQ-006, REQ-101) is validated by
at least one TST; REQ-102/103 (`Should`) are covered (TST-009 deferred, DEC-009; TST-018).

## Design overview changes

- Interface Contracts — added `answer_image_url`, `questions_for`, `categories_for` to CatalogueReader; QuestionsAPI gains a repeatable `category` and the `image_url` answer field.
- Shared State — `session_categories` now travels in the URL; `session_statuses` is persisted with the question and answer order.
- Data Model — new `Answer (mcsa)` entity (text or picture + `correct`).
- Component Diagram — added the topic-selection page and the CategoriesAPI; answer pictures served from the question folders.

## Carried open questions

| OQ ID | Question | From file |
|-------|----------|-----------|
| — | none pending | — |

## REQ id guard

No REQ id lost: OK
