---
gse:
  type: test
  sprint: 5
  branch: gse/sprint-05/integration
  carried_from: 4
  traces:
    derives_from: []
    implements: []
    decided_by: []
  status: seeded
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Test Definitions — Sprint 5

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. In this
> single-document form, each TST's `**Level:**` bullet is authoritative.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 4`): only `## Test Strategy` and `## Test Data`, carried from sprint 4's
> `test-strategy.md`. The first activity that edits it sets `status: draft`.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 40% / Integration 30% / E2E 25% (**deferred — 0 E2E tests; pending TASK-010, DEC-008**) / Policy 5%
- **Coverage target:** 80% (from `config.yaml → testing.coverage.minimum`; sprint-3 delivery reached 97%)
- **Framework:** pytest (+ `httpx` for the FastAPI TestClient); `node --test` for the extracted client-session logic (`src/static/session.js`); Playwright for E2E/visual (TASK-010, still deferred — DEC-008)
- **Rationale:** (1) the project is a **web** app with a user-facing interface — E2E catches
  navigation and rendering the unit tests cannot; (2) the `must` acceptance criteria are turned
  straight into tests; (3) the catalogue is **external data** — reader tests protect against format
  drift, and independent-oracle tests compare the API to the raw file.
- **Alternative considered:** unit + integration only, no E2E. Now: faster, no browser tooling;
  3 months: navigation/render regressions escape detection; 1 year: manual re-verification of the
  UI grows costly. Recommended: land the thin E2E layer (TASK-010) in a coming sprint.
- **Revisit when:** a new domain/sub-domain, a security-sensitive module (accounts in a later
  increment), a new HIGH quality gap, or a mode change.
- **CI:** unit + integration + policy on every push; E2E before REVIEW and DELIVER.

**Recommended approach (Inform):** for the code tasks of a sprint, write the acceptance test
**first** (`testing.strategy: auto` → `atdd`), see it fail, then implement.

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure- and answer-picture resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |
