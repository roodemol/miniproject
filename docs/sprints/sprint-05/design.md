---
gse:
  type: design
  sprint: 5
  branch: gse/sprint-05/integration
  carried_from: 4
  traces:
    derives_from: [TASK-006]
    implements: [REQ-009, REQ-010]
    tested_by: []
    decided_by: [DEC-023, DEC-024, DEC-025, DEC-026]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Design — Sprint 5

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 4`): only the six system-overview sections, carried from sprint 4. The first
> activity that edits it sets `status: draft`.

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

### Interface: PageRoutes — study-mode selection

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

### Interface: Progress (client module, `src/static/progress.js`)

- **Provider:** the DOM-free client module `progress.js`
- **Consumer:** the training page (`training.js`)
- **Contract (public functions):**
  - `load(area: string) -> {v: number, questions: object}` — the area's record, or an empty record (`{v:1, questions:{}}`) when none exists or storage is unavailable.
  - `record(area: string, qn: number, entry: {answer, correct, at}) -> record` — upsert the question's record: `attempts += 1`, `correct += 1` when `correct`, set `last_at` (ISO-8601 UTC) and `last_answer` (the answer's position for mcsa, the typed text otherwise); returns the updated record.
  - `reset(area: string) -> void` — remove the area's key.
  - `summary(area: string) -> {answered, correct, rate}` — the aggregate for the summary line.
  - Errors: none thrown — a storage failure degrades to an in-memory record for the session (REQ-009 AC5).
  - Invariants: exactly one key per area (`progress:<area>`); the record is versioned (`v:1`); a question absent from `questions` counts as not answered; `last_answer` is language-neutral (a position, not a label).
  - Side effects: writes `localStorage` (the one shared-state mutation of this increment — DES-009).

## Data Model

_Carried over sprint to sprint._

| Entity | Key Fields | Relationships |
|---|---|---|
| ExamArea | id, enabled, levels (visible label via i18n key `area.<id>`) | has many LicenceLevel |
| LicenceLevel | code (BASE/NOVICE/HAREC), question_count | has many Question |
| Question | number, topic_category, licence_levels, type (mcsa/match-text/open-text), text_fr, text_de, answers (text or picture), solution, folder (`data/amateurfunk-ilr/questions/qNNN/`) | belongs to a LicenceLevel, belongs to a topic_category (its `cat` field); its materials live in its folder |
| Category | catid (e.g. `1.1`), text_fr, text_de, part | has many Question |
| Answer (mcsa) | text_fr, text_de, image (picture answer), correct | belongs to a Question |
| Progress | per-question record `{attempts, correct, last_at, last_answer}` | per exam area, stored in the browser under `progress:<area>` (versioned, `v:1`) — DEC-024, DES-009 |

Sprint 4 added no new entity (match-text and open-text already exist in the catalogue). Sprint 5 makes the **Progress** entity concrete: a versioned per-area record in `localStorage` (DEC-024, DES-009).

## Shared State

_Carried over sprint to sprint._

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `selected_area` | PageRoutes, CatalogueAPI | URL path segment | every area page must know which exam is active | REQ-001 |
| `selected_level` | PageRoutes, CatalogueAPI, QuestionsAPI (and the training client via `data-level`) | URL path segment (pages) / query parameter (API) | drives which questions are offered | REQ-002, REQ-005 |
| `ui_language` | PageRoutes, templates, training client | German (DE) by default; on the training page the FR/DE control switches **in place** (client re-render, no reload); elsewhere via `?lang=`, preserving the query string; the chosen language is remembered | FR/DE text selection | REQ-003, REQ-010 |
| `session_questions` | training page, client JS | in-page JavaScript: the scope's questions (whatever their type), in catalogue order — the session is not shuffled; only the answer options are shuffled once (REQ-005 AC1/AC2, RVW-161) | the session order must be fixed once and stay stable | REQ-005, REQ-007 |
| `session_index` | training page, client JS | in-page JavaScript: the current question index and the feedback state | the current question + its result drive what is displayed | REQ-005 |
| `session_selection` | training page, client JS | in-page JavaScript: the answer the candidate selected/typed and whether it has been submitted | the submit step reveals the feedback before the next question | REQ-005, REQ-007 |
| `session_categories` | home→training flow, client JS | the chosen topic categories, carried in the training-page URL (`?category=` repeated) and preserved by the language switch | the session is built from the chosen categories | REQ-006 |
| `session_statuses` | training page, client JS + sidebar | per-question status (neutral / correct / **partial** / wrong), persisted in `sessionStorage` together with the question order and the answer order so a reload keeps them | the sidebar colours and marks must reflect each question's result, and must survive a reload / language switch | REQ-006, REQ-007 |
| `progress` | training page, client JS (`progress.js`) | `localStorage`, **one key per exam area** (`progress:<area>`, v1) — DEC-024, DES-009 | per-question progress must survive a reload and stay separated per exam area | REQ-009 |

Sprint 5 adds the `progress` shared state (per-area, `localStorage`) and makes `ui_language`
switchable in place on the training page. The mode screen stays a server-rendered route
(`/amateurfunk/{level}/modes`); the selected study mode itself is still not carried in state — only
Thementraining is active so far (REQ-008, DEC-020).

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

## Design Decisions

_This sprint's DES- decisions (per sprint — not carried to the next)._

### DES-009 — Progress persistence (client module + per-area record)

- **Status:** accepted
- **Traces:** implements (REQ-009) | decided_by (DEC-024, DEC-026) | derives_from (TASK-006)

**Decision.** Persist progress in a dedicated **DOM-free client module** `src/static/progress.js` (the same pattern as `session.js`), so it is unit-testable with `node --test` and reused by the training page.

**Interface (public functions).**
- `load(area) -> {v, questions}` — the area's record, or an empty record when none exists / `localStorage` is unavailable.
- `record(area, qn, {answer, correct, at}) -> record` — increment `attempts`, increment `correct` when correct, set `last_at` and `last_answer` (the answer's position for mcsa, the typed text otherwise).
- `reset(area) -> void` — remove the area's key.
- `summary(area) -> {answered, correct, rate}` — the aggregate for the summary line.

**Storage.** Key `progress:<area>` (e.g. `progress:amateurfunk`); value `{v:1, questions:{<qn>:{attempts, correct, last_at, last_answer}}}` (DEC-024).

**UI.** The training page reads the area from a `data-area` attribute; on each answer it calls `record`; it renders the summary line (DEC-026); a **reset** control under the sidebar asks for confirmation, then calls `reset` (OQ-006). The sidebar statuses are seeded from the persisted record on load, so a reload keeps them.

**Error handling & untrusted record (RVW-185, RVW-187).** Every `localStorage` access is wrapped. `load()` treats the stored value as **untrusted**: it parses inside `try/catch`, requires `v === 1` and a plain-object `questions`, ignores entries whose `attempts`/`correct` are not finite non-negative integers, and returns the empty record otherwise; `summary()` guards `rate` against a zero denominator. When storage is unavailable or a write fails, the module falls back to an **in-memory record keyed per area** (so areas never mix) and keeps the last successfully loaded record — the app keeps working (REQ-009 AC5).

**Reset scope (RVW-186).** `reset(area)` is a single `removeItem('progress:' + area)` — never a prefix scan; `area` comes from the server-validated `data-area` value. The remembered language preference lives under a **separate key** that reset never touches.

**Files.** `src/static/progress.js` (new), `src/templates/training.html`, `src/static/training.js`.

### DES-010 — Runtime language switch (client-side re-render)

- **Status:** accepted
- **Traces:** implements (REQ-010) | decided_by (DEC-025) | derives_from (TASK-006)

**Decision.** Switch FR ⇄ DE on the client without a reload (DEC-025). The training page embeds **both** languages' UI labels; the questions already carry FR and DE text; a switch re-renders the current question, the answers, the solution and the labels **in place**, preserving the session (question index, recorded answers, current selection).

**Interface.** The page exposes a language control; on change it sets the active language and calls the existing render path with the other language. The chosen language is remembered (a stored preference) and re-applied on reload.

**Fallback.** `pick(fr, de)` returns the chosen language's text, or the other available language of the area when a text is missing.

**Rendering safety (RVW-184).** The re-render uses `textContent` / `createElement` / property assignment **only**; `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `document.write` are forbidden for any catalogue- or label-derived value. Both label sets stay in the existing non-executable `type="application/json"` + `|tojson` block (RVW-189) — no inline executable script, no CSP relaxation. The remembered preference is constrained to `{fr, de}` (default `de`) before use, via DOM properties (RVW-188). A policy test enforces the safe-API rule.

**Files.** `src/templates/training.html` (embed both label sets), `src/static/training.js`, `src/static/session.js` (the DOM-free `pick` helper).

## Security Notes

_Findings of the `/gse:design` Step 5.5 security pass (security-auditor), sprint 5. **DEC-023 is unchanged** — the RVW-116 tripwire is not tripped: no server-side scoring, no personal data, nothing transmitted or shared._

| ID | Severity | Finding | Resolution |
|----|----------|---------|------------|
| RVW-184 | MEDIUM | DES-010's runtime re-render is the increment's first user-triggered DOM re-render; implemented with `innerHTML` it would turn catalogue/label text into a DOM-XSS sink (OWASP A03) | **Amended** — DES-010 pins the safe-API invariant; a policy test enforces it |
| RVW-185 | LOW | `progress:<area>` is client-writable; `load()` did not validate the parsed shape, and `rate` could divide by zero (OWASP A08) | **Amended** — DES-009 validates the record and guards the rate |
| RVW-186 | LOW | `reset(area)` must remove exactly one key, from a server-validated `area` (OWASP A01) | **Amended** — single `removeItem('progress:' + area)`; `area` is server-rendered; separate key for the language preference |
| RVW-187 | LOW | The graceful-degradation fallback must stay per-area and non-destructive (OWASP A04) | **Amended** — in-memory fallback keyed per area; substitutes only on write failure |
| RVW-188 | LOW | The remembered language preference must be validated against `{fr, de}` (OWASP A03/A04) | **Amended** — constrained to `{fr, de}` (default `de`) via DOM properties |
| RVW-189 | LOW | The second label set must stay in the non-executable `|tojson` block (OWASP A03/A05) | **Amended** — both label sets stay in the `application/json` + `|tojson` block; no CSP relaxation |

## Open Questions

_Open **design** questions needing resolution. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved. On carry-over to the next sprint, only `status: pending` questions are kept._

_None pending — OQ-003 (match-text diacritics) and OQ-004 (mode-screen routing) were resolved in sprint 4 (see `docs/sprints/sprint-04/reqs.md`). Sprint 5's OQ-005…OQ-008 were resolved in DESIGN (see `docs/sprints/sprint-05/reqs.md`)._

## Inform-tier Decisions

_Autonomous design choices made during this activity (P7 / P16), listed for review._

- The progress logic lives in a **dedicated DOM-free module** `progress.js` (mirroring `session.js`) rather than inline in `training.js`, so it stays unit-testable with `node --test`.
- The stored record is **versioned** (`v:1`) so a later format change can migrate instead of discarding progress.
- `last_at` uses **ISO-8601 UTC**.
- The **reset control sits under the question sidebar** on the training page.
- The remembered **language preference uses its own storage key**, separate from the `progress:<area>` keys (so reset never touches it).
- The **Data Model / Shared State / Component** overview sections were **updated in place** rather than adding a separate section.
