---
gse:
  type: test
  sprint: 5
  branch: gse/sprint-05/integration
  carried_from: 4
  traces:
    derives_from: [PLN-005]
    implements: [REQ-009, REQ-010]
    decided_by: [DES-009, DES-010, DEC-024, DEC-025, DEC-026]
  status: approved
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

**Changes for sprint 5** (state only what changes — the rest is carried): two new **DOM-free
client modules** join `session.js` and are unit-tested with `node --test` — `progress.js`
(read/write/reset/summary over the per-area `localStorage` record, DES-009) and the runtime
language re-render logic (DES-010). One new **policy test** guards the safe-render rule
(no `innerHTML` for catalogue/label values — RVW-184) and the per-area key rule (DEC-024). No new
domain, no new framework; E2E stays deferred (TASK-010, DEC-008).

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure- and answer-picture resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |

## Test Definitions

_New for sprint 5. TST ids are project-unique; the `**Level:**` bullet is authoritative._

### TST-040 — Progress survives a reload

- **Level:** integration
- **Validates:** REQ-009 (AC1)
- **Given** I answer 2 questions in the amateur-radio area (1 correct, 1 wrong),
- **When** I reload the training page,
- **Then** the app still records 2 answered and 1 correct (1 of 2 = 50 %).

### TST-041 — Record holds attempts, correct, last answer and timestamp

- **Level:** unit
- **Validates:** REQ-009 (AC2)
- **Given** I answered a question twice (first wrong, then correct),
- **Then** its record holds `attempts = 2`, `correct = 1`, the last answer's option, and an ISO-8601 (UTC) timestamp.

### TST-042 — Reset clears only the current area

- **Level:** integration
- **Validates:** REQ-009 (AC3)
- **Given** progress exists for the amateur-radio area,
- **When** I reset it,
- **Then** that area's progress (all its licence levels) is gone and any other area's progress is untouched.

### TST-043 — Progress is isolated per exam area

- **Level:** unit
- **Validates:** REQ-009 (AC4)
- **Given** progress recorded in one exam area,
- **Then** it never appears in, or affects, another area (separate `progress:<area>` keys).

### TST-044 — Graceful degradation when storage is unavailable

- **Level:** unit
- **Validates:** REQ-009 (AC5)
- **Given** `localStorage` is unavailable or a write throws (quota),
- **Then** the app still works (no crash) and simply does not persist (in-memory, per area).

### TST-045 — Untrusted record is validated; rate is guarded

- **Level:** unit
- **Enforces:** DES-009 (RVW-185)
- **Given** a corrupted `progress:<area>` value (bad JSON, non-numeric counts, `v` ≠ 1),
- **Then** `load()` returns the empty record and `summary()` never divides by zero.

### TST-046 — Language switches in place, without reload

- **Level:** integration (DOM harness; the Playwright E2E layer stays deferred — TASK-010, DEC-008)
- **Validates:** REQ-010 (AC1)
- **Given** a question is displayed,
- **When** I switch FR ⇄ DE,
- **Then** the labels, question, answers and solution change in the same view and the page is not reloaded.

### TST-047 — Switch preserves the session

- **Level:** unit (DOM-free decision)
- **Validates:** REQ-010 (AC2)
- **Given** I switch language mid-question,
- **Then** I stay on the same question index, with my recorded answers preserved.

### TST-048 — Missing text falls back to the other language

- **Level:** unit
- **Validates:** REQ-010 (AC3)
- **Given** a text missing in the chosen language,
- **Then** the other available language of the exam area is shown.

### TST-049 — Chosen language is remembered across a reload

- **Level:** integration
- **Validates:** REQ-010 (AC4)
- **Given** I chose a language,
- **When** I reload,
- **Then** the same language is shown again.

### TST-050 — Safe re-render: no `innerHTML` for catalogue/label values

- **Level:** policy
- **Enforces:** DES-010 (RVW-184)
- **Given** the client scripts,
- **Then** no `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `document.write` is used with catalogue- or label-derived values.

### TST-051 — One versioned key per exam area

- **Level:** policy
- **Enforces:** DEC-024, DES-009
- **Given** the progress module,
- **Then** it reads/writes exactly one key `progress:<area>` holding a versioned record (`v:1`), and `reset` removes only that key.
