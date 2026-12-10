---
gse:
  type: design
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  traces:
    derives_from: [PLN-004]
    implements: [REQ-006, REQ-007, REQ-008]
    tested_by: []
    decided_by: [DEC-021]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Design — Sprint 4

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> Sprint 4 adds two decisions: **DES-007** (study-mode selection screen) and **DES-008**
> (match-text / open-text answering in a session).

## Architecture Overview

_Carried over sprint to sprint._

Exam Navigator is a single **FastAPI** application. It renders **server-side Jinja2 pages**
(home, licence levels, **study-mode selection**, topic selection, training, about) and exposes a
small **JSON API** (catalogue counts, categories, questions) that serves the question data. UI
text for **FR/DE** lives in separate resource files, kept apart from the application logic.
Static assets (CSS, the RL logos), the ILR figures and the answer pictures are served from the
data folder. The server is **stateless**: the selected exam area, licence level and topic
categories travel in the URL, and the training session (order, position, statuses, answer order)
lives in the browser.

## Component Diagram

_Carried over sprint to sprint._

```
Browser (HTML / CSS / small JS)
   │  HTTP
   ▼
WebApp (FastAPI)
   ├── PageRoutes          (Jinja2: home, licence levels, modes, topics, training, about)
   ├── CatalogueAPI        (GET /api/catalogue)
   ├── QuestionsAPI        (GET /api/questions?level=<code>&type=<type>&category=<catid> — type default mcsa, category repeatable)
   ├── CategoriesAPI       (GET /api/categories?level=<code> — the level's topic categories)
   ├── CatalogueReader  ──▶ data/amateurfunk-ilr/ilr-questions.data.json
   ├── I18n             ──▶ src/i18n/fr.json, src/i18n/de.json
   └── Static           ──▶ src/static (CSS),
                            data/amateurfunk-ilr/questions/qNNN (figures, answer pictures),
                            data/amateurfunk-ilr/rl/img (logos)
```

Component responsibilities:

| Component | Responsibility | Dependencies |
|---|---|---|
| WebApp | route requests, render pages, expose the API | CatalogueReader, I18n |
| PageRoutes | render home / levels / modes / topics / training / about from templates + data | CatalogueReader, I18n |
| CatalogueAPI | serve the catalogue counts as JSON | CatalogueReader |
| QuestionsAPI | serve a level's questions of a type as JSON for the client session (mcsa answers may carry a picture instead of text; match-text/open-text carry a `solution`) | CatalogueReader |
| CatalogueReader | parse + validate the catalogue; derive counts; resolve figures and answer pictures | — (stable) |
| I18n | load FR/DE resource files; lookup with fallback | — (stable) |

## Interface Contracts

_Carried over sprint to sprint._

### Interface: CatalogueReader

- **Provider:** CatalogueReader
- **Consumer:** PageRoutes, CatalogueAPI
- **Contract (public functions):**
  - `load(path: Path | None = None) -> dict` — parsed, validated catalogue (`{version, source, categories}`); cached for the default path.
  - `questions() -> list[dict]` — the catalogue flattened to a list of question entries.
  - `counts() -> dict` — per-licence question counts, **derived** from each question's `L` map.
  - `figure_path(question_number: int) -> str | None` — on-disk path of a question's figure (implementation detail), or `None`.
  - `figure_url(question_number: int) -> str | None` — the serving URL (`/area/amateurfunk/questions/qNNN/<file>`), or `None`.
  - `answer_image_url(question_number: int, image: str | None) -> str | None` — the serving URL of one answer's picture, or `None` when the answer has no picture, the file is missing, or `image` is not a plain file name.
  - `questions_for(level: str, question_type: str, categories: list[str] | None = None) -> list[dict]` — a level's questions of one type, in catalogue order, optionally restricted to a set of `catid` values.
  - `categories_for(level: str, question_type: str = "mcsa") -> list[dict]` — the level's topic categories that hold questions of that type, each with `catid`, `text_fr`, `text_de` and `count`.
  - Errors: `CatalogueNotFound`, `CatalogueMalformed` (missing file, invalid JSON, schema violation including a question whose `cat` does not match its enclosing `catid`, duplicate number).
  - Invariants: every question in the file is loaded; question numbers are unique; a question belongs to the category named by its `cat` field.
  - Side effects: none (read-only).

### Interface: PageRoutes — study-mode selection (NEW, sprint 4)

- **Provider:** PageRoutes (FastAPI route)
- **Consumer:** the browser (the candidate), navigated from the licence-level page
- **Contract:**
  - Route: `GET /amateurfunk/{level}/modes` → HTML page.
  - Input: path parameter `level`; the route validates `level.upper() in AMATEURFUNK_LEVELS` and raises `HTTPException(404)` otherwise (the same boundary as the `topics` and `training` routes — RVW-115). All tile `href`s are built from the validated upper-case code, never from the raw path segment.
  - Output: a page with six mode tiles (Thementraining, Zufällige Fragen, Wiederholung falscher Fragen, Einzelne Frage per Nummer, Prüfungssimulation, Merkblätter). Thementraining links to `/amateurfunk/{level}/topics`; the other five render as **non-anchor** elements (`<div>`/`<span>`) with an i18n "coming soon" label and `aria-disabled="true"` (presentation cue only — no `href`, so they are genuinely inert; RVW-118).
  - Errors: 404 for an unknown level.
  - Invariants: no tile is derived from the request beyond the validated level; the six labels come from a fixed server-side list + i18n keys.
  - Side effects: none (read-only).

### Interface: I18n.t

- **Provider:** I18n
- **Consumer:** PageRoutes, templates
- **Contract:**
  - Input: key (str), language code (`fr`/`de`)
  - Output: translated string; falls back to `de` when a key is missing
  - Errors: `I18nError` when a resource file is missing or malformed
  - Side effects: none (read-only)

## Data Model

_Carried over sprint to sprint._

| Entity | Key Fields | Relationships |
|---|---|---|
| ExamArea | id, enabled, levels (visible label via i18n key `area.<id>`) | has many LicenceLevel |
| LicenceLevel | code (BASE/NOVICE/HAREC), question_count | has many Question |
| Question | number, topic_category, licence_levels, type (mcsa/match-text/open-text), text_fr, text_de, answers (text or picture), solution, folder (`data/amateurfunk-ilr/questions/qNNN/`) | belongs to a LicenceLevel, belongs to a topic_category (its `cat` field); its materials live in its folder |
| Category | catid (e.g. `1.1`), text_fr, text_de, part | has many Question |
| Answer (mcsa) | text_fr, text_de, image (picture answer), correct | belongs to a Question |
| Progress (later) | question_number, answered, correct, last_answered_at | per exam area, stored in the browser |

No new entity in sprint 4: match-text and open-text questions already exist in the catalogue (their `solution` is served by the QuestionsAPI).

## Shared State

_Carried over sprint to sprint._

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `selected_area` | PageRoutes, CatalogueAPI | URL path segment | every area page must know which exam is active | REQ-001 |
| `selected_level` | PageRoutes, CatalogueAPI, QuestionsAPI (and the training client via `data-level`) | URL path segment (pages) / query parameter (API) | drives which questions are offered | REQ-002, REQ-005 |
| `ui_language` | PageRoutes, templates | German (DE) by default; FR/DE switcher via `?lang=`, preserving the rest of the query string | FR/DE text selection | REQ-003 |
| `session_questions` | training page, client JS | in-page JavaScript: the scope's questions (whatever their type), in catalogue order — the session is not shuffled; only the answer options are shuffled once (REQ-005 AC1/AC2, RVW-161) | the session order must be fixed once and stay stable | REQ-005, REQ-007 |
| `session_index` | training page, client JS | in-page JavaScript: the current question index and the feedback state | the current question + its result drive what is displayed | REQ-005 |
| `session_selection` | training page, client JS | in-page JavaScript: the answer the candidate selected/typed and whether it has been submitted | the submit step reveals the feedback before the next question | REQ-005, REQ-007 |
| `session_categories` | home→training flow, client JS | the chosen topic categories, carried in the training-page URL (`?category=` repeated) and preserved by the language switch | the session is built from the chosen categories | REQ-006 |
| `session_statuses` | training page, client JS + sidebar | per-question status (neutral / correct / **partial** / wrong), persisted in `sessionStorage` together with the question order and the answer order so a reload keeps them | the sidebar colours and marks must reflect each question's result, and must survive a reload / language switch | REQ-006, REQ-007 |

No new shared state beyond the `session_statuses` extension: the mode is expressed by the route, not carried in state.

## Technology Choices

_Carried over sprint to sprint._

| Area | Choice | Rationale | Alternatives Considered |
|------|--------|-----------|------------------------|
| Language | Python 3 | the course stack (requirements) | Node.js |
| Web framework | FastAPI | the requirements (course stack) | Flask, Django |
| Templating | Jinja2 | the requirements (HTML pages) | client-side SPA |
| ASGI server | Uvicorn | standard FastAPI server | gunicorn + uvicorn workers |
| Client | minimal vanilla JS + CSS | no build step, easy to read | React/Vue |
| Tests | pytest | TDD per requirements section 20 | unittest |
| i18n | JSON resource files (FR/DE) | text kept out of the logic | gettext |
| Container | root Dockerfile, port 8000, ARM64, 512 MB | the requirements | — |
| Lint/format | ruff + black | consistent style, fast | flake8 |

## Design Decisions — Sprint 4

### DES-007 — Study-mode selection as its own server-rendered page

- **Sprint:** 4
- **Status:** approved
- **Traces:** implements REQ-008 | derives_from TASK-022 | decided_by DEC-021 | tested_by (—)
- **Responsibility:** give the candidate a single, addressable entry screen after the licence level, listing the six study modes; open Thementraining, and show the not-yet-built modes as visible but inert.
- **Interface:** `GET /amateurfunk/{level}/modes` (see Interface Contracts). `{level}` is validated (`404` otherwise, mirroring `topics`/`training`).
- **Layout:** six tiles reusing the licence-level tile styling; Thementraining is an anchor to `/amateurfunk/{level}/topics`; the other five are `<div>`/`<span>` with an i18n "coming soon" label and `aria-disabled="true"` (no `href` — genuinely inert, not merely styled).
- **i18n:** one key per mode label + one "coming soon" key, in `de.json` and `fr.json`.
- **Reuses:** the existing `/topics` route (unchanged); the mode tiles **echo** the licence-level tile styling through dedicated `.mode-*` classes rather than reusing that page's component verbatim — the mode grid needs its own tile body (name + subtitle + open/coming-soon line), so a shared component was not factored (DES-007 amendment, RVW-132).
- **Notes:** R3 is delivered in phases (DEC-020); the tiles for later modes are placeholders until their sprints ship.

### DES-008 — Answering match-text and open-text questions in a session

- **Sprint:** 4
- **Status:** approved
- **Traces:** implements REQ-007 | derives_from TASK-004 | decided_by (—) | tested_by (—)
- **Responsibility:** let the session serve all three question types; render the answering interaction per type; keep the sidebar status meaningful for all of them.
- **API:** unchanged — `GET /api/questions` already emits `solution` for `match-text` / `open-text`. No server change is needed; the work is client-side (`src/static/training.js` + `session.js` + `training.html`).
- **Match-text:** a text input (`maxlength` bounded well above any real solution). Comparison normalises, on both sides: Unicode **NFD** + strip combining marks (**diacritics folded**, OQ-003), lower-case, collapse whitespace, drop hyphens. A different text is wrong; an **empty** answer is wrong. The implementation must stay **linear / non-backtracking** (no regex backtracking) — RVW-117.
- **Open-text:** a textarea → on submit, the expected **solution is revealed** → the candidate self-assesses **correct / partial / wrong**. No AI scoring; the self-assessment is recorded as the answer's result.
- **Sidebar:** neutral / correct / wrong as before, plus a distinct **partial** mark (e.g. `≈`); partial counts as **not correct**. Every status carries a mark, never colour alone (REQ-103).
- **Notes:** correctness is deliberately client-side — accepted risk recorded under Security Notes (RVW-116).

## Security Notes

_Findings of the `/gse:design` Step 5.5 security pass (security-auditor), sprint 4._

| ID | Severity | Finding | Resolution |
|----|----------|---------|------------|
| RVW-114 | MEDIUM | External About links (EUPL, repository) opening a new tab without `rel="noopener noreferrer"` (CWE-1022) | **Deferred with REQ-003** — the About rework belongs to TASK-019 (not in sprint 4). The note is kept here so the REQS step of TASK-019's sprint re-applies it: render every external anchor with `target="_blank" rel="noopener noreferrer"` and add a policy test forbidding `target="_blank"` without `noopener`. |
| RVW-115 | MEDIUM | DES-007's `{level}` path segment must be validated (`404` otherwise) like the sibling routes | **Amended** — stated in DES-007 + the Interface Contract; all `href`s built from the validated upper-case code. |
| RVW-116 | LOW | Answer key / `solution` are disclosed to the client before answering; correctness stays client-declared | **Accepted risk (recorded).** The catalogue is public (© ILR), there are no accounts, no personal data and no authoritative result. Tripwire: if server-side scoring, persistence or result sharing is ever introduced, withhold the answer key until submit and compute correctness server-side (a new DEC- would be required). |
| RVW-117 | LOW | Client-side match-text normalisation could stall on a pathological paste (CWE-1333/400) | **Amended** — DES-008 bounds the input (`maxlength`) and requires a linear / non-backtracking normalisation. |
| RVW-118 | LOW | `aria-disabled` is presentation, not an access control; a placeholder could echo internals | **Amended** — the five inactive tiles are non-anchor elements with no `href`; the styled 404 covers unbuilt URLs; 500 responses never carry catalogue-derived detail. |

No HIGH findings: the sprint adds no authentication surface, no personal data, no secrets and no new dependency.

## Accessibility Notes (sprint 4)

_Constraints carried from the `/gse:preview` UX pass (ux-advocate) into PRODUCE; they refine DES-007 / DES-008 within the REQ-103 baseline._

- **DES-007 — mode tiles:** mute the five inactive tiles via background/border only; their title and subtitle text must reach **≥ 4.5:1** contrast (RVW-119). Expose the five as **disabled widgets** (`role="link" aria-disabled="true"` or `<button disabled>`) so assistive technology announces them, and keep the "bald verfügbar"/"bientôt disponible" text always visible (RVW-123). The **whole** Thementraining tile is the anchor, with an accessible name combining mode + action (RVW-129).
- **DES-008 — session:** the self-assessment marks the chosen button with `aria-pressed` plus a visible confirmation line and stays re-selectable until "next" (RVW-125); match-text uses a visible `<label>` and submits on Enter (RVW-127); every status is conveyed by a mark, never colour alone.
- **Global (verify at PRODUCE):** a `:focus-visible` indicator distinct from the current-question ring (RVW-122); sidebar targets ≥ 44 px (RVW-124); the muted token on the page background ≥ 4.5:1 (RVW-121). The accent-contrast issue (RVW-120) exists app-wide and is tracked as pool **TASK-025**.

## Inform-tier Decisions

_Autonomous design choices made during this activity (P7 / P16), listed for review._

- The mode tiles **echo** the licence-level styling through dedicated `.mode-*` classes (grid of tiles with name/subtitle/open-or-soon lines) rather than reusing the licence-level page's component verbatim (RVW-132).
- The "coming soon" marker is a **bilingual i18n key** (`modes.coming_soon`) rather than per-mode strings.
- The open-text **partial** status is shown in the sidebar with a `≈` glyph (with `aria-label`), not a third colour — to satisfy REQ-103.
- The match-text normalisation lives in the **client** (`session.js`), matching the existing evaluate() code, rather than a new server endpoint.

## Open Questions

_Open **design** questions needing resolution. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved. On carry-over to the next sprint, only `status: pending` questions are kept._

_None pending — OQ-003 (match-text diacritics) and OQ-004 (mode-screen routing) were resolved in sprint 4 (see `reqs.md`)._
