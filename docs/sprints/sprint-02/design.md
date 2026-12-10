---
gse:
  type: design
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102]
    tested_by: []
    decided_by: []
  status: seeded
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

## Component Diagram

_Carried over sprint to sprint._

```
Browser (HTML / CSS / small JS)
   │  HTTP
   ▼
WebApp (FastAPI)
   ├── PageRoutes          (Jinja2: home, licence levels, training, about)
   ├── CatalogueAPI        (GET /api/catalogue)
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
| `selected_level` | PageRoutes, CatalogueAPI | URL path segment | drives which questions are offered | REQ-002 |
| `ui_language` | PageRoutes, templates | German (DE) by default; FR/DE switcher via `?lang=` this sprint; browser storage in sprint 2 | FR/DE text selection | REQ-003 |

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
