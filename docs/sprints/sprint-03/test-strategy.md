---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103]
    decided_by: [DEC-003, DEC-004, DEC-007, DEC-012]
  status: seeded
  carried_from: 2
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 3

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. There are
> no per-level ID ranges: in this single-document form, each TST's `**Level:**` bullet is
> authoritative (the frontmatter `level:` field remains authoritative for standalone TST files).
> Each TST names the REQs it checks in its `**Validates:**` bullet.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 2`): only `## Test Strategy` and `## Test Data`, carried from sprint 2's
> `test-strategy.md`. The first activity that edits it sets `status: draft`.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 40% / Integration 30% / E2E 25% / Policy 5%
- **Coverage target:** 80% (from `config.yaml → testing.coverage.minimum`)
- **Framework:** pytest (+ `httpx` for the FastAPI TestClient); `node --test` for the extracted client-session logic (`src/static/session.js`); Playwright for E2E/visual later
- **Rationale:** (1) the project is a **web** app with a user-facing interface — E2E catches
  navigation and rendering the unit tests cannot; (2) REQ-001/002/003 are `must` priorities, so
  the test-driven approach turns each acceptance criterion straight into a test; (3) the
  catalogue is **external data** (509 questions) — reader unit tests protect against format drift.
- **Alternative considered:** unit + integration only, no E2E. Now: faster, no browser tooling;
  3 months: navigation/render regressions escape detection; 1 year: manual re-verification of the
  UI grows costly. Recommended: keep a thin E2E layer.
- **Revisit when:** a new domain/sub-domain, a security-sensitive module (accounts in a later
  increment), a new HIGH quality gap, or a mode change.
- **CI:** unit + integration + policy on every push; E2E before REVIEW and DELIVER.

**Recommended approach (Inform):** for the code tasks of this sprint, write the acceptance test
**first** (`testing.strategy: auto` → `atdd`), see it fail, then implement. The user may change this.

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure-resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |
