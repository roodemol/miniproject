---
gse:
  type: design
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-101, REQ-102, REQ-103]
    tested_by: []
    decided_by: [DEC-012]
  status: approved
  carried_from: 1
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Design — Sprint 2

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 1`): only the six carried system-overview sections and pending Open Questions,
> carried from sprint 1's `design.md`. The first activity that edits it sets `status: draft`.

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

### DES-005 — Client-side training session over a JSON questions API

- **Context:** REQ-005 needs a training session (random order, shuffled answers, immediate feedback, then the next question) while the server stays stateless (DEC-005).
- **Options Considered:**
  1. Client-side session over a JSON API (`GET /api/questions?level=<code>`): the server stays stateless; JavaScript shuffles once and tracks the current question + feedback; prepares the browser-stored progress (R4). *(chosen)*
  2. Server-rendered single page with all questions embedded; JavaScript manages the session — no new endpoint, but a larger page.
  3. Server round-trips per answer — the server tracks the session; contradicts DEC-005.
- **Decision:** Option 1.
- **Rationale:** keeps the server stateless and the pages small, reuses the existing JSON-API pattern, and lays the ground for R4's browser-stored progress.
- **Trade-offs:** needs a small amount of client-side JavaScript; the questions are fetched after the page loads.
- **Implements:** REQ-005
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
   ├── QuestionsAPI        (GET /api/questions?level=<code>&type=<type> — default type mcsa)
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
| QuestionsAPI | serve a level's mcsa questions as JSON for the client session | CatalogueReader |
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
  - Errors: `CatalogueNotFound`, `CatalogueMalformed` (missing file, invalid JSON, schema violation, duplicate number).
  - Invariants: every question in the file is loaded; question numbers are unique.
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
  - Input: query `level` (BASE / NOVICE / HAREC) and an optional `type` (default `mcsa`); an unknown level is rejected with 404.
  - Output: JSON — the level's questions of the requested type, each with its number, FR/DE text, answers (each with FR/DE text and the `correct` flag) and, when present, its figure URL (`figure_url`).
  - Errors: 404 for an unknown level; the catalogue error types surface as 500 if the data is unreadable.
  - Invariants: only questions of the requested type (default `mcsa`); the `correct` flag is present; answers keep their catalogue order (the client shuffles). Additional types (match-text, open-text) reuse the same endpoint with their own `type` value — TST-019 stays valid.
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
| Question | number, topic_category, licence_levels, type (mcsa/match-text/open-text), text_fr, text_de, answers, solution, folder (`data/amateurfunk-ilr/questions/qNNN/`) | belongs to a LicenceLevel, belongs to a topic_category; its materials live in its folder (DEC-007) |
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
