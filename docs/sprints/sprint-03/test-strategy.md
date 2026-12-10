---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103]
    decided_by: [DEC-003, DEC-004, DEC-007, DEC-012, DEC-017]
  status: approved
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

## Integration Tests

### TST-023 — Picture answers are served when a text answer is empty

- **Validates:** REQ-005
- **Components:** app router + catalogue
- **Scenario:** questions endpoint, picture-answer question
- **Setup:** FastAPI `TestClient`
- **Steps:**
  1. `GET /api/questions?level=harec&type=mcsa`
  2. find a question whose answers have no text (e.g. number 65)
  3. inspect its answers
- **Expected:** 200; each answer that has a picture carries its `image_url` so the page can render it (picture answers with empty FR/DE text rely on it); the `correct` flag is still present.
- **Edge cases:** a question whose text answer also has a picture shows the text together with the picture (the text stays the primary label); the shuffle stays a client concern.
- **Level:** integration

### TST-024 — The session model tracks each question's status and the current index

- **Validates:** REQ-006
- **Components:** `src/static/session.js` (extracted client session logic)
- **Scenario:** sidebar statuses and jump
- **Setup:** `node --test tests/js/session.test.js`
- **Steps:**
  1. build a session from a set of questions
  2. answer some correctly, some wrongly
  3. read each question's status and set the current index (jump)
- **Expected:** each question reports `neutral` (unanswered), `correct` or `wrong`; the current index follows a jump and the statuses are unchanged by jumping.
- **Edge cases:** an empty session; jumping to the same index twice; answering a question twice keeps its last status.
- **Level:** unit

### TST-025 — The categories API and the category filter

- **Validates:** REQ-006
- **Components:** app router + catalogue
- **Scenario:** categories endpoint + filtered questions endpoint
- **Setup:** FastAPI `TestClient`
- **Steps:**
  1. `GET /api/categories?level=harec`
  2. `GET /api/questions?level=harec&type=mcsa&category=1.1`
- **Expected:** the categories response lists only categories that hold questions for that level, each with its `catid`, FR/DE name and the level's mcsa-question count (category 1.1 → 108 for HAREC, 69 for NOVICE, 21 for BASE); the filtered questions response returns only category 1.1's questions. An unknown level returns 404; an unknown category returns an empty list.
- **Edge cases:** a level with no questions for a category omits that category; the filter composes with `type` (multi-select: several `category` values later).
- **Level:** integration

### TST-027 — The About page shows the current version and the founder note below the intro

- **Validates:** REQ-003
- **Components:** app + templates/about.html + i18n
- **Scenario:** about page render
- **Setup:** FastAPI `TestClient`
- **Steps:**
  1. `GET /about`
  2. inspect the version text and the intro block
- **Expected:** 200; the page shows the app version (it tracks the release tag, currently 0.2.0); the founder note appears as a paragraph **after** the `.about-intro` block, on its own line.
- **Edge cases:** the FR and DE pages both show it; a future version bump updates the single source (`app` version).
- **Level:** integration

## Policy Tests

### TST-026 — Every mcsa answer is served with a text or a picture

- **Validates:** REQ-005
- **Components:** catalogue reader + question folders
- **Scenario:** whole-catalogue invariant
- **Setup:** direct catalogue load (all levels)
- **Steps:**
  1. load every mcsa question of every level
  2. for each answer, check it has FR/DE text **or** a picture
- **Expected:** no mcsa answer is served with neither a text nor a picture (the ~30 picture-answer questions pass; a question with an empty answer fails).
- **Edge cases:** a picture file that is missing on disk is a separate figure-existence check (sprint 1).
- **Level:** policy

## Coverage Map

| Requirement | Tests |
|---|---|
| REQ-003 | TST-003, TST-005, TST-006, TST-012, TST-013, TST-027 |
| REQ-005 | TST-019, TST-020, TST-022, TST-023, TST-026 (TST-021 deferred) |
| REQ-006 | TST-024, TST-025 |

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure-resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |
