---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: []
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102]
    tested_by: []
    decided_by: [DEC-001, DEC-002, DEC-003, DEC-004, DEC-005, DEC-006, DEC-007]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Design — Sprint 1

> Two kinds of sections (deliberate split — Meta-2 note). The six **system overview**
> sections (Architecture Overview, Component Diagram, Interface Contracts, Data Model,
> Shared State, Technology Choices) are **carried over sprint to sprint**: they describe the
> whole current system and are updated in place, so the latest design.md is always complete.
> **DES- decisions** (and Inform-tier decisions) are **per sprint**: they stay in the sprint
> where they were taken and are not carried. Only pending Open Questions are carried.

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

### DES-001 — Server-rendered pages plus a JSON catalogue API in one FastAPI app

- **Context:** REQ-001/REQ-003 need pages; REQ-004 needs the catalogue available to the client study modes.
- **Options Considered:**
  1. Single FastAPI app serving Jinja2 pages **and** a JSON API — simple to run and deploy, one process (chosen).
  2. Separate front-end SPA (React) consuming a FastAPI API — richer UI, but a build step and more moving parts.
  3. Pure static site with the catalogue fetched client-side — simplest deployment, but no server logic for later features.
- **Decision:** Option 1.
- **Rationale:** matches the course stack fixed by the requirements, keeps the increment small, and leaves room for later features.
- **Trade-offs:** page transitions reload the whole page (acceptable for a 3-page increment).
- **Implements:** REQ-001, REQ-003, REQ-004
- **Status:** accepted

### DES-002 — Catalogue reader module and figure resolution

- **Context:** REQ-004: load 509 questions and resolve each figure.
- **Options Considered:**
  1. A dedicated reader module used by both pages and API (chosen).
  2. Read the JSON ad hoc inside each route — duplicated parsing, harder to test.
- **Decision:** Option 1.
- **Rationale:** one testable access point; the question number is the shared key for catalogue entries and figures.
- **Trade-offs:** an extra module and its tests up front. *(Revised by DEC-007: figures live in per-question folders `questions/qNNN/`.)*
- **Implements:** REQ-004
- **Status:** accepted

### DES-003 — Stateless navigation via the URL

- **Context:** REQ-001/REQ-002: the chosen area and licence level must be known across pages.
- **Options Considered:**
  1. Carry area and level in URL path segments (chosen).
  2. Server-side session state — needs storage and a key, excluded for this increment.
  3. Client-only state (localStorage) — not shareable and lost on first load.
- **Decision:** Option 1.
- **Rationale:** keeps the server stateless, makes URLs shareable, and writes no server-side data (consistent with the requirements).
- **Trade-offs:** URLs are longer, e.g. `/amateurfunk/harec/training`.
- **Implements:** REQ-001, REQ-002
- **Status:** accepted

### DES-004 — Visual identity and accessibility

- **Context:** OQ-001 (look-and-feel) and OQ-002 (accessibility target), decided by the user.
- **Options Considered:** the user provided the visual specification directly; the accessibility target offered solid basics / WCAG 2.1 AA / none.
- **Decision:** accent colour sRGB **#6599cd**, used as the page background with a white content card; the app starts in **German** with an FR/DE switcher; the **RL logo** appears top-left next to "Exam Navigator" inside the amateur-radio area (from data/amateurfunk-ilr/rl/img/) and on the About page; the About page also carries an explanation, the founder note and the author. Accessibility = keyboard operability, contrast >= 4.5:1, labelled controls. *(Revised during PREVIEW — see DEC-006.)*
- **Rationale:** gives the amateur-radio area its sponsor branding while keeping the platform home subject-neutral; a proportionate accessibility baseline.
- **Trade-offs:** no formal WCAG certification is claimed.
- **Implements:** REQ-001, REQ-003, REQ-101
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
| `ui_language` | PageRoutes, templates | German (DE) by default; FR/DE switcher via `?lang=` this sprint; browser storage in sprint 2 | FL/DE text selection | REQ-003 |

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

## Dependency Licences

_Dependency licence check (P15 — Verified against the official licence files on 2026-12-10)._

| Dependency | Licence | Copyright holder |
|---|---|---|
| Uvicorn | BSD 3-Clause | Encode OSS Ltd |
| FastAPI | MIT | Sebastián Ramírez |
| Jinja2 | BSD 3-Clause | Pallets |

All three are permissive licences and are compatible with the project's own licence (EUPL v1.2)
as distributed dependencies: the dependencies keep their own licences; only the project's own
code and produced files are covered by EUPL v1.2. The ILR question data remains © ILR.

## Open Questions

_Open **design** questions needing resolution._

_None pending — OQ-001 (visual identity) and OQ-002 (accessibility) were resolved at the entry of this activity (see `reqs.md`)._

## Inform-tier Decisions

> Low-risk autonomous decisions made during design (Step 7 closure).
> Each was individually below the Gate threshold (P7). Reviewed as a batch
> at activity closure — the user can promote any to a Gate decision.

- Node without a build step for the client (plain JavaScript, no bundler).
- Uvicorn as the ASGI server (instead of gunicorn with uvicorn workers).
- The accent colour is exposed as a CSS custom property (`--accent: #6599cd`).
- The catalogue reader lives in a single module named `catalogue.py`.
- Language resources named `fr.json` / `de.json` under `src/i18n/`.
- Mermaid-style text diagram used for the component diagram (no image tooling).

## Security Notes

_LOW findings from the Step 5.5 security design pass (informational, for PRODUCE / REVIEW). The security-auditor pass ran inline — sub-agent spawn unavailable in this runtime._

- **Figure path resolution (LOW):** build the figure path from an integer question number only, never from raw user input, to avoid path traversal.
- **No secrets, no accounts, no personal data (accepted):** this increment stores nothing server-side; the question catalogue is public ILR data.
- **Repository link (LOW):** the About page's repository link is a fixed constant, not user-supplied.
