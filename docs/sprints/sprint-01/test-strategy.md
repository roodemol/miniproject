---
gse:
  type: test
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102]
    decided_by: [DEC-003, DEC-004, DEC-007]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 1

> Test ID convention: TST ids are project-unique and never reused — the next id is the
> highest TST number found in any sprint (`docs/sprints/` and `docs/archive/`) + 1.
> Each TST names the REQs it checks in its `**Validates:**` bullet.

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

## Unit Tests

### TST-001 — Catalogue reports the licence counts

- **Validates:** REQ-002
- **Component:** `src/catalogue.py`
- **Scenario:** per-licence question counts
- **Given:** the loaded ILR catalogue
- **When:** `counts()` is called
- **Then:** the counts match the current catalogue fixture (HAREC 509, NOVICE 235, BASE 77) — the numbers come from the data, never hard-coded in code
- **Edge cases:** a question with multiple licence levels is counted once per level; adding questions to the catalogue only updates the fixture, not the code
- **Level:** unit

### TST-002 — Figure path resolves by question number

- **Validates:** REQ-004
- **Component:** `src/catalogue.py`
- **Scenario:** figure lookup
- **Given:** a question that has a figure (e.g. 204)
- **When:** `figure_path(204)` is called
- **Then:** the path under `data/amateurfunk-ilr/questions/q204/` is returned
- **Edge cases:** a question with no figure returns `None` (no exception)
- **Level:** unit

### TST-003 — UI text falls back to the first language

- **Validates:** REQ-003
- **Component:** `src/i18n/__init__.py`
- **Scenario:** missing translation key
- **Given:** a key present in `fr.json` but absent in `de.json`
- **When:** `t(key, "de")` is called
- **Then:** the French text is returned
- **Edge cases:** a key absent in both returns the key itself
- **Level:** unit

## Integration Tests

### TST-004 — Home page lists the exam areas

- **Validates:** REQ-001
- **Components:** app router + `home.html`
- **Scenario:** home page render
- **Setup:** FastAPI TestClient
- **Steps:**
  1. `GET /`
  2. inspect the response body
- **Expected:** 200; the amateur-radio area is a link to its training; **every area that is disabled is rendered without a link and marked `aria-disabled`** (property-based — adding a new area later does not break the test)
- **Teardown:** none
- **Level:** integration

### TST-005 — Language switch changes the UI text

- **Validates:** REQ-003
- **Components:** app router + `i18n`
- **Scenario:** FR/DE switch
- **Setup:** TestClient
- **Steps:**
  1. `GET /?lang=de` → German title
  2. `GET /?lang=fr` → French title
- **Expected:** the title changes with the language, no reload of code
- **Level:** integration

### TST-006 — About page shows identity and licences

- **Validates:** REQ-003
- **Components:** app router + `about.html`
- **Scenario:** About content
- **Setup:** TestClient
- **Steps:**
  1. `GET /about`
- **Expected:** 200; body contains the app name, the version, "EUPL v1.2", "ILR", the repository link and the author "Gilles Risch - LX3GR"
- **Level:** integration

### TST-007 — Catalogue API returns the counts

- **Validates:** REQ-004
- **Components:** app router + `catalogue`
- **Scenario:** JSON API
- **Setup:** TestClient
- **Steps:**
  1. `GET /api/catalogue`
- **Expected:** 200; JSON `{"levels": {"BASE": 77, "NOVICE": 235, "HAREC": 509}}` (values **derived** from the catalogue — the fixture moves with the data, not the code)
- **Level:** integration

### TST-008 — Training route serves the chosen level

- **Validates:** REQ-002, REQ-003
- **Components:** app router + `training.html`
- **Scenario:** training route
- **Setup:** TestClient
- **Steps:**
  1. `GET /amateurfunk/harec/training`
- **Expected:** 200; the page shows level "HAREC" and the RL logo in the header
- **Level:** integration

### TST-009 — Container builds and listens on port 8000

- **Validates:** REQ-102
- **Components:** `Dockerfile` + app
- **Scenario:** container readiness
- **Setup:** build the image; start it
- **Steps:**
  1. `docker build .`
  2. run the image
  3. `GET /`
- **Expected:** build exits 0; the app answers 200 on port 8000
- **Edge cases:** image stays within 512 MB on ARM64
- **Level:** integration

### TST-017 — Per-question folders and referenced figures exist

- **Validates:** REQ-004
- **Components:** catalogue + data assets
- **Scenario:** per-question folder and figure references
- **Given:** the loaded catalogue
- **When:** for each question, its folder `questions/qNNN/` is looked up, and every figure it references inside it
- **Then:** every question has a folder, and every referenced figure file exists in it (68 questions currently reference one)
- **Edge cases:** a question without an `image` reference still needs its folder; a missing folder or file is reported by question number
- **Level:** integration

## E2E Tests

> **E2E Evidence (default):** each E2E test captures a final screenshot (saved under
> `tests/e2e/screenshots/`) as execution evidence.

> **Deferred for sprint 1 (DEC-008):** no browser / Playwright is available in this environment, so this level is **not executed** this sprint. The four scenarios are verified at the integration level (`TestClient`). The level is re-enabled when the study flow (R3, sprint 2) needs real-browser coverage.

### TST-010 — Choose an exam area and reach training (all licence levels)

- **Validates:** REQ-001, REQ-002
- **User flow:** home → Amateurfunk → licence level → training, repeated for **BASE, NOVICE and HAREC**
- **Preconditions:** the app runs locally with the catalogue available
- **Steps:**
  1. open `/` → three areas shown, only Amateurfunk is a link
  2. choose Amateurfunk → licence-level selection
  3. choose **BASE** → training for BASE (77 questions)
  4. choose **NOVICE** → training for NOVICE (235 questions)
  5. choose **HAREC** → training for HAREC (509 questions)
  6. screenshot each training page
- **Success criteria:** each level reaches its training page with the expected question count
- **Level:** e2e

### TST-011 — A greyed-out area does nothing

- **Validates:** REQ-001
- **User flow:** click a disabled area
- **Preconditions:** home page open
- **Steps:**
  1. click "Binnenschifffahrt"
  2. observe the page
- **Success criteria:** no navigation and no error; the URL is unchanged
- **Note (RVW-034 / DEC-008):** the browser variant is deferred (no browser in this environment); it is verified at the markup level instead (rendered without an anchor).
- **Level:** e2e

### TST-012 — Switch language and reach About

- **Validates:** REQ-003
- **User flow:** switch FR/DE, open About
- **Preconditions:** home page open
- **Steps:**
  1. switch to DE → the UI text changes to German
  2. open "Über" → About shows the identity, licences, the RL logo and the vibe-coding note
  3. screenshot the About page
- **Success criteria:** the UI text follows the chosen language; About content is complete
- **Note (RVW-006 / DEC-008):** this increment switches via a full-page link; *in-place* switching without reload is R4 (TASK-006, sprint 2).
- **Level:** e2e

### TST-013 — About reachable from every page

- **Validates:** REQ-003
- **User flow:** navigation from home and training
- **Preconditions:** app running
- **Steps:**
  1. from `/`, open About
  2. from the training page, open About
- **Success criteria:** About is reached both times
- **Level:** e2e

## Policy Tests

> Enforce structural rules on the codebase via static analysis (no runtime).

### TST-014 — Source and tests follow the canonical structure

- **Enforces:** all source under `src/`, tests mirroring `src/`, each module carrying its header
- **Source:** REQ-101, design.md (Architecture Overview)
- **Tool:** custom (static scan)
- **Traces:**
  - enforces: [REQ-101, DEC-003]
- **Level:** policy

### TST-015 — Catalogue data is read from data/, never embedded in code

- **Enforces:** no question data hard-coded in `src/`; the catalogue is read from `data/amateurfunk-ilr/`
- **Source:** DEC-004
- **Tool:** custom (static scan of `src/`)
- **Traces:**
  - enforces: [REQ-004, DEC-004]
- **Level:** policy

### TST-016 — Figure path is built from an integer question number only

- **Enforces:** `figure_path` receives an int; the folder is derived from the number (`questions/qNNN`); no user string is concatenated into a filesystem path
- **Source:** design.md (Security Notes)
- **Tool:** custom (static scan)
- **Traces:**
  - enforces: [REQ-004]
- **Level:** policy

### TST-018 — Accessibility baseline is preserved

- **Enforces:** the stylesheet keeps a focus indicator distinct from the page background, and body/link text uses the accessible ink token (contrast >= 4.5:1)
- **Source:** REQ-103, DEC-002
- **Tool:** custom (static scan of `src/static/style.css`)
- **Traces:**
  - enforces: [REQ-103, DEC-002]
- **Level:** policy

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| ILR question catalogue | real data for unit + integration tests | `data/amateurfunk-ilr/ilr-questions.data.json` |
| ILR question folders | figure-resolution + existence tests | `data/amateurfunk-ilr/questions/qNNN/` |
| FR/DE UI text | i18n fallback tests | `src/i18n/fr.json`, `src/i18n/de.json` |

## Coverage Map

| Requirement | Unit Tests | Integration | E2E | Risk Level |
|-------------|-----------|-------------|-----|------------|
| REQ-001 | | TST-004 | TST-010, TST-011 | high |
| REQ-002 | TST-001 | TST-008 | TST-010 | high |
| REQ-003 | TST-003 | TST-005, TST-006 | TST-012, TST-013 | high |
| REQ-004 | TST-002 | TST-007, TST-017 | | medium |
| REQ-101 | | | | medium (policy: TST-014) |
| REQ-102 | | TST-009 | | medium |
| REQ-103 | | | | low (policy: TST-018) |

## Notes

_Test environment: Python 3.12, pytest 8.3 installed. The FastAPI `TestClient` needs `httpx`
(installed with the dev tooling in TASK-001/TASK-002). Playwright is added when the E2E layer is
implemented (TASK-003). The catalogue and figures must be present in the working tree for the
unit/integration tests — they are imported under version control in TASK-002._
