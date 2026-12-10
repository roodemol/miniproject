---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103]
    decided_by: [DEC-003, DEC-004, DEC-007, DEC-012]
  status: approved
  carried_from: 1
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 2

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
> `carried_from: 1`): only `## Test Strategy` and `## Test Data`, carried from sprint 1's
> `test-strategy.md`. The first activity that edits it sets `status: draft`.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 40% / Integration 30% / E2E 25% / Policy 5%
- **Coverage target:** 80% (from `config.yaml → testing.coverage.minimum`)
- **Framework:** pytest (+ `httpx` for the FastAPI TestClient); Playwright for E2E/visual later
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

## Integration Tests

### TST-019 — The questions API serves the level's mcsa questions

- **Validates:** REQ-005
- **Components:** app router + catalogue
- **Scenario:** JSON questions endpoint
- **Setup:** FastAPI `TestClient`
- **Steps:**
  1. `GET /api/questions?level=harec` (the `type` parameter defaults to `mcsa`)
  2. inspect the JSON body
- **Expected:** 200; only `mcsa` questions of that level; each entry carries its number, its FR/DE text and its answers, each with the `correct` flag. An unknown level returns 404. Because `type` is an optional parameter (default `mcsa`), this test stays valid when new question types are added; each new type adds its own test.
- **Edge cases:** a level with no mcsa question returns an empty list; `type=open-text` returns the open-text questions instead.
- **Level:** integration

### TST-020 — The training page renders the question container and the session hook

- **Validates:** REQ-005
- **Components:** app router + `training.html`
- **Steps:**
  1. `GET /amateurfunk/harec/training`
- **Expected:** 200; the existing shell plus a container for the question and the client-session hook (the level is exposed to the script).
- **Level:** integration

## E2E Tests

> **Deferred for sprint 2 (DEC-008):** no browser / Playwright is available, so this level is **not executed**; TST-021's scenarios are covered at the integration level and by the `node --test` unit tests of the session logic (`src/static/session.js`). Re-enabled when the study flow is complete (sprint 3+).

### TST-021 — Select, submit, feedback, next

- **Validates:** REQ-005
- **User flow:** open training → select an answer → Submit → feedback → Next
- **Steps:**
  1. select an answer and submit → the chosen row turns green and „Richtig" appears (when correct)
  2. select a wrong answer and submit → the chosen row turns red, the correct row turns green, „Falsch" appears
  3. press Next → the next question is shown
- **Success criteria:** the feedback and the next question match the selection
- **Note (RVW-006 / DEC-008):** the browser variant is deferred (no browser in this environment); the API and the page hooks are covered by TST-019/020.
- **Level:** e2e

## Policy Tests

### TST-022 — Every mcsa question has exactly one correct answer

- **Enforces:** each `mcsa` question in the catalogue has exactly one answer with `correct: true`
- **Source:** REQ-005, the catalogue data
- **Tool:** custom (data scan)
- **Traces:**
  - enforces: [REQ-005]
- **Level:** policy

## Coverage Map

| Requirement | Unit Tests | Integration | E2E | Risk Level |
|-------------|-----------|-------------|-----|------------|
| REQ-005 | | TST-019, TST-020 | TST-021 | high |
| REQ-005 (data) | | | | low (policy: TST-022) |

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure-resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |
