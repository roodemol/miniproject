---
gse:
  type: test
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  traces:
    derives_from: [PLN-004]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-101, REQ-102, REQ-103]
    decided_by: [DEC-003, DEC-004, DEC-007, DEC-012, DEC-017, DEC-021]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 4

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1. In this
> single-document form, each TST's `**Level:**` bullet is authoritative.
>
> Carry-over: TST definitions stay in the sprint where they were written. Only the
> `## Test Strategy` and `## Test Data` sections are carried to the next sprint.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 3`): only `## Test Strategy` and `## Test Data`, carried from sprint 3's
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
  UI grows costly. Recommended: land the thin E2E layer (TASK-010) this sprint.
- **Revisit when:** a new domain/sub-domain, a security-sensitive module (accounts in a later
  increment), a new HIGH quality gap, or a mode change.
- **CI:** unit + integration + policy on every push; E2E before REVIEW and DELIVER.
- **Sprint 4 change:** new validation tests for REQ-006 (a session now contains all question types), REQ-007 (match-text / open-text answering) and REQ-008 (study-mode selection screen), plus one policy test covering the REQ-103 constraints raised by the UX pass (RVW-119..125). API shapes are unchanged (DES-008), so the existing questions-API tests stay.

**Recommended approach (Inform):** for the code tasks of a sprint, write the acceptance test
**first** (`testing.strategy: auto` → `atdd`), see it fail, then implement.

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure- and answer-picture resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |

## Test Definitions — Sprint 4

### TST-028 — match-text accepts a normalised answer
- **Level:** unit
- **Validates:** REQ-007
- **Scenario:** Given the solution `LIMA X-RAY ONE ROMEO TANGO GOLF YANKEE`, when the answer `lima xray one romeo tango golf yankee` is compared, then it is **correct** (case, whitespace, hyphens and diacritics ignored).
- **File:** `tests/js/session.test.js`

### TST-029 — match-text rejects a different or empty answer
- **Level:** unit
- **Validates:** REQ-007
- **Scenario:** Given a match-text question, when a different text is submitted, then it is **wrong** and the expected solution is exposed; when the answer is empty, then it is **wrong**.
- **File:** `tests/js/session.test.js`

### TST-030 — open-text reveals the solution then records the self-assessment
- **Level:** unit
- **Validates:** REQ-007
- **Scenario:** Given an open-text question, when a free answer is submitted, then the expected solution is exposed and the recorded result follows the candidate's self-assessment (correct / partial / wrong); no AI scoring path exists.
- **File:** `tests/js/session.test.js`

### TST-031 — the questions API serves each question type with its expected shape
- **Level:** integration
- **Validates:** REQ-007
- **Scenario:** Given a level whose catalogue holds match-text and open-text questions, when `/api/questions?level=HAREC&type=match-text` is requested, then each question carries its number, FR/DE text and `solution`; for `mcsa`, answers carry `correct` (and an `image_url` for picture answers).
- **File:** `tests/integration/test_questions_api_edges.py` (or a new `test_question_types.py`)

### TST-032 — the mode-selection screen renders six tiles
- **Level:** integration
- **Validates:** REQ-008
- **Scenario:** Given `GET /amateurfunk/HAREC/modes`, then the page shows six mode tiles (Thementraining, Zufällige Fragen, Wiederholung falscher Fragen, Einzelne Frage per Nummer, Prüfungssimulation, Merkblätter).
- **File:** `tests/integration/test_modes.py` (new)

### TST-033 — Thementraining opens the topic flow; the other tiles are inert
- **Level:** integration
- **Validates:** REQ-008
- **Scenario:** Given the mode screen, then the Thementraining tile links to `/amateurfunk/{level}/topics`; the other five tiles carry no `href` and are marked `aria-disabled` with a visible "coming soon" label.
- **File:** `tests/integration/test_modes.py`

### TST-034 — the mode labels follow the chosen language
- **Level:** integration
- **Validates:** REQ-008
- **Scenario:** Given the mode screen, when `?lang=fr` is added, then the tile labels are the French strings; with `?lang=de`, the German ones.
- **File:** `tests/integration/test_modes.py`

### TST-035 — an unknown level on the mode route is a 404
- **Level:** integration
- **Validates:** REQ-008 (DES-007 boundary, RVW-115)
- **Scenario:** Given `GET /amateurfunk/ZZZ/modes`, then the response is 404 (the styled not-found page), with no level reflected into the page.
- **File:** `tests/integration/test_modes.py`

### TST-036 — a topic session includes the category's match-text and open-text questions
- **Level:** integration
- **Validates:** REQ-006
- **Scenario:** Given a licence level and a topic category that holds match-text and/or open-text questions, when the session is built for that category, then those questions are included alongside the mcsa ones.
- **File:** `tests/integration/test_topic_training.py`

### TST-037 — accessibility policy for the sprint-4 UI
- **Level:** policy
- **Validates:** REQ-103
- **Enforces:** DES-007, DES-008, RVW-119, RVW-122, RVW-123, RVW-124, RVW-125
- **Scenario:** static scan of the stylesheet and the new templates/scripts: inactive mode tiles carry a non-anchor marker + `aria-disabled`; a `:focus-visible` rule exists; text tokens used on `--bg` and on muted tiles reach the contrast target; sidebar targets are ≥ 44 px; the self-assessment exposes `aria-pressed`.
- **File:** `tests/policy/test_accessibility_policy.py`, `tests/policy/test_structure.py`

### TST-038 — the training.js DOM wiring (union, per-type render, submit/reveal, revisit)
- **Level:** unit (DOM harness)
- **Validates:** REQ-006, REQ-007
- **Scenario:** Given the level's three question types served by the API, when training.js loads against a minimal DOM harness, then it requests all three types, unions them into the sidebar, renders each type's own interaction, drives the match-text submit/reveal and the open-text reveal + self-assessment, and re-renders an answered question read-only on revisit — including the partial sidebar mark.
- **File:** `tests/js/training.test.js` (+ `tests/js/dom-stub.js`)
- **Note:** a lightweight substitute for the still-deferred E2E layer (**TASK-010**); it asserts the rendered DOM, not real-browser layout, focus or live-region behaviour (RVW-134).

### TST-039 — DOM-free session helpers for the moved match-text / open-text decisions
- **Level:** unit
- **Validates:** REQ-006 AC1, REQ-007 AC2/AC3/AC4/AC5
- **Scenario:** Given a question's solution in FR/DE (or none), when the solution text is resolved, then the language with fallback and an em dash are returned; the match verdict and the self-assessment feedback label are derived; the three per-type lists are unioned with no type dropped and each type maps to its renderer.
- **File:** `tests/js/session.test.js`
