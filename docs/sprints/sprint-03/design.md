---
gse:
  type: design
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103]
    tested_by: []
    decided_by: [DEC-012, DEC-017]
  status: approved
  carried_from: 2
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Design — Sprint 3

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 2`): only the six carried system-overview sections and pending Open Questions,
> carried from sprint 2's `design.md`. The first activity that edits it sets `status: draft`.

## Architecture Overview

_Carried over sprint to sprint._

Exam Navigator is a single **FastAPI** application. It renders **server-side Jinja2 pages**
(home, training, about) and exposes a small **JSON API** that serves the question catalogue.
UI text for **FR/DE** lives in separate resource files, kept apart from the application logic.
Static assets (CSS, the RL logos) and the ILR figures are served from the data folder. The
server is **stateless** in this increment: the selected exam area and licence level travel in
the URL, and per-user progress will live in the browser (sprint 2).

## Design Decisions

_Per sprint — the DES- decisions taken in this sprint (not carried to the next sprint)._

### DES-006 — Categories API, category filter, client-side sidebar

- **Context:** REQ-006 needs topic training (choose categories) with a question sidebar; REQ-005 gains picture answers. The session is already client-side (DES-005).
- **Options Considered:**
  1. A `GET /api/categories?level=<code>` endpoint plus a `category` filter on `GET /api/questions`, with the sidebar rendered **client-side** from the session state. *(chosen)*
  2. Derive the categories client-side from the fetched questions — no new endpoint, but the page must fetch every question to know the categories.
- **Decision:** Option 1.
- **Rationale:** keeps the server stateless and the page light, mirrors the existing questions API, and reuses the client session state for the sidebar.
- **Trade-offs:** one more endpoint; the sidebar status lives in the client.
- **Implements:** REQ-005, REQ-006
- **Status:** accepted

## Component Diagram

_Carried over sprint to sprint._

```
Browser (HTML / CSS / small JS)
   │  HTTP
   ▼
WebApp (FastAPI)
   ├── PageRoutes          (Jinja2: home, licence levels, training, about)
   ├── CatalogueAPI        (GET /api/catalogue)
   ├── QuestionsAPI        (GET /api/questions?level=<code>&type=<type>&category=<catid> — type default mcsa, category repeatable)
   ├── CategoriesAPI       (GET /api/categories?level=<code> — the level's topic categories)
   ├── CatalogueReader  ──▶ data/amateurfunk-ilr/ilr-questions.data.json
   ├── I18n             ──▶ src/i18n/fr.json, src/i18n/de.json
   └── Static           ──▶ src/static (CSS),
                            data/amateurfunk-ilr/questions/qNNN (figures),
                            data/amateurfunk-ilr/rl/img (logos)
```

Component responsibilities:

| Component | Responsibility | Dependencies |
|---|---|---|
| WebApp | route requests, render pages, expose the API | CatalogueReader, I18n |
| PageRoutes | render home / licence levels / training / about from templates + data | CatalogueReader, I18n |
| CatalogueAPI | serve the catalogue counts as JSON | CatalogueReader |
| QuestionsAPI | serve a level's questions of a type as JSON for the client session (mcsa answers may carry a picture instead of text) | CatalogueReader |
| CatalogueReader | parse + validate the catalogue; derive counts; resolve figures | — (stable) |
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
  - `figure_path(question_number: int) -> str | None` — on-disk path of a question's figure (implementation detail), or `None` when the question has no figure or the file is absent.
  - `figure_url(question_number: int) -> str | None` — the serving URL (`/area/amateurfunk/questions/qNNN/<file>`), or `None`.
  - `answer_image_url(question_number: int, image: str | None) -> str | None` — the serving URL of one answer's picture, or `None` when the answer has no picture, the file is missing, or `image` is not a plain file name (RVW-053).
  - `questions_for(level: str, question_type: str, categories: list[str] | None = None) -> list[dict]` — a level's questions of one type, in catalogue order, optionally restricted to a set of `catid` values (REQ-006).
  - `categories_for(level: str, question_type: str = "mcsa") -> list[dict]` — the level's topic categories that hold questions of that type, each with `catid`, `text_fr`, `text_de` and `count` (REQ-006).
  - Errors: `CatalogueNotFound`, `CatalogueMalformed` (missing file, invalid JSON, schema violation including a question whose `cat` does not match its enclosing `catid` (RVW-045), duplicate number).
  - Invariants: every question in the file is loaded; question numbers are unique; a question belongs to the category named by its `cat` field.
  - Side effects: none (read-only).
- **Note (RVW-022, future):** the data directory is currently fixed to `amateurfunk-ilr`; multi-area support (DEC-003) is a later enhancement.

### Interface: CatalogueReader.figure_path

- **Provider:** CatalogueReader
- **Consumer:** PageRoutes, CatalogueAPI
- **Contract:**
  - Input: question number (int)
  - Output: figure path (str) or `None` when the question has no figure
  - Errors: none (returns `None`)
  - Invariants: never raises for a question without a figure
  - Side effects: none (read-only)
  - **Serving contract:** consumers use `figure_url`, not this path (RVW-023).

### Interface: QuestionsAPI

- **Provider:** WebApp (PageRoutes / JSON API)
- **Consumer:** the training page's client-side JavaScript
- **Contract:**
  - Input: query `level` (BASE / NOVICE / HAREC), an optional `type` (default `mcsa`) and an optional **repeatable** `category` (a catalogue `catid`, e.g. `?category=1.1&category=1.2`); an unknown level/type is rejected with 404, an unknown `category` simply yields an empty session. When one or more `category` values are given, the session is their union (REQ-006, RVW-049).
  - Output: JSON — the level's questions of the requested type, each with its number, type and FR/DE text, its figure URL when present (`figure_url`), and its answer model: for `mcsa`, `answers` where each answer carries FR/DE text **or**, when it is a picture answer with empty text, an `image_url` (and always a `correct` flag); for `match-text` / `open-text`, a `solution` (FR/DE text) (S2-003, TASK-015, RVW-048).
  - Errors: 404 for an unknown level; the catalogue error types surface as 500 if the data is unreadable.
  - Invariants: only questions of the requested type (default `mcsa`); the `correct` flag is present; answers keep their catalogue order (the client shuffles). Additional types (match-text, open-text) reuse the same endpoint with their own `type` value — TST-019 stays valid.
  - Side effects: none (read-only).

### Interface: CategoriesAPI

- **Provider:** WebApp (JSON API)
- **Consumer:** the training page's client-side JavaScript
- **Contract:**
  - Input: query `level` (BASE / NOVICE / HAREC); an unknown level → 404.
  - Output: JSON — the level's topic categories, each with its `catid`, its FR/DE name (`text_fr`, `text_de`) and the number of the level's `mcsa` questions it contains.
  - Errors: 404 for an unknown level.
  - Invariants: only categories that hold at least one question **for that level**; names come from the catalogue.
  - Side effects: none (read-only).

### Interface: I18n.t

- **Provider:** I18n
- **Consumer:** PageRoutes, templates
- **Contract:**
  - Input: key (str), language code (`fr`/`de`)
  - Output: translated string
  - Errors: none
  - Invariants: falls back to the default language (`de`) when a key is missing
  - Errors: `I18nError` when a resource file is missing or malformed (RVW-013)
  - Side effects: none (read-only)

## Data Model

_Carried over sprint to sprint._

| Entity | Key Fields | Relationships |
|---|---|---|
| ExamArea | id, enabled, levels (visible label via i18n key `area.<id>`) | has many LicenceLevel |
| LicenceLevel | code (BASE/NOVICE/HAREC), question_count | has many Question |
| Question | number, topic_category, licence_levels, type (mcsa/match-text/open-text), text_fr, text_de, answers (text or picture), solution, folder (`data/amateurfunk-ilr/questions/qNNN/`) | belongs to a LicenceLevel, belongs to a topic_category; its materials live in its folder (DEC-007) |
| Category | catid (e.g. `1.1`), text_fr, text_de, part | has many Question |
| Progress (sprint 2) | question_number, answered, correct, last_answered_at | per exam area, stored in the browser |

## Shared State

_Carried over sprint to sprint._

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `selected_area` | PageRoutes, CatalogueAPI | URL path segment | every area page must know which exam is active | REQ-001 |
| `selected_level` | PageRoutes, CatalogueAPI, QuestionsAPI (and the training client via `data-level`) | URL path segment (pages) / query parameter (API) | drives which questions are offered | REQ-002, REQ-005 |
| `ui_language` | PageRoutes, templates | German (DE) by default; FR/DE switcher via `?lang=` this sprint; browser storage in sprint 2 | FR/DE text selection | REQ-003 |
| `session_questions` | training page, client JS | in-page JavaScript: the level's mcsa questions, shuffled **once** at session start | the session order must be fixed once and stay stable | REQ-005 |
| `session_index` | training page, client JS | in-page JavaScript: the current question index and the feedback state | the current question + its result drive what is displayed | REQ-005 |
| `session_selection` | training page, client JS | in-page JavaScript: the answer the candidate selected and whether it has been submitted | the submit step reveals the feedback before the next question | REQ-005 |
| `session_categories` | home→training flow, client JS | the chosen topic categories, carried in the training-page URL (`?category=` repeated) and preserved by the language switch | the session is built from the chosen categories; an entry with no category is deliberately unrestricted | REQ-006 |
| `session_statuses` | training page, client JS + sidebar | in-page JavaScript: per-question status (neutral / correct / wrong), persisted in `sessionStorage` together with the question order and the answer order so a reload keeps them | the sidebar colours and marks must reflect each question's result, and must survive a reload / language switch | REQ-006 |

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

## Open Questions

_Open **design** questions needing resolution. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved. On carry-over to the next sprint, only `status: pending` questions are kept._

_None pending — OQ-001 (visual identity) and OQ-002 (accessibility) were resolved in sprint 1 (see `docs/sprints/sprint-01/design.md`)._
