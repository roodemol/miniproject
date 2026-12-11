---
gse:
  type: preview
  sprint: 1
  branch: gse/sprint-01/integration
  preview_variant: scaffold
  scaffold_path: "./"
  traces:
    derives_from: [REQ-001, REQ-002, REQ-003]
    implements: [REQ-001, REQ-002, REQ-003]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Preview — Sprint 1

> Visual / structural preview produced before code. `preview_variant: scaffold` — the
> runnable minimal project is the starting point for PRODUCE (no throwaway code).
> Placeholder code is marked with `PREVIEW:` comments.

## Preview Variant

- **Variant:** scaffold
- **Scaffold path:** `./` (project root)
- **Framework:** FastAPI + Jinja2 (per the design, DEC-003)

## Adjustments after preview feedback (round 1)

The user reviewed the running scaffold and asked for these adjustments (recorded as DEC-006,
superseding DEC-001):

| # | Feedback | Applied |
|---|---|---|
| 1 | App was French-only | FR/DE switcher in the header; the app now **starts in German**; area names and UI text switch live |
| 2 | Background was plain white | Page background = accent **#6599cd**, with a white content card on top |
| 3 | RL logo missing in the amateur-radio part | Small RL logo top-left next to "Exam Navigator" inside the amateur-radio area |
| 4 | About should show the author | About now shows an explanation, the founder note ("originally developed for the RL – Réseau Luxembourgeois"), the RL logo and "Gilles Risch - LX3GR" |

Re-verified after the adjustments: `GET /` (starts in DE), `/about`, `/amateurfunk/harec/training`,
both RL logos → **200**; `pytest` → **3 passed**.

## Scaffold contents

| Path | Purpose | PREVIEW marker |
|---|---|---|
| `main.py` | start the app on port 8000 | yes |
| `src/app.py` | FastAPI app, page routes + catalogue API stub | yes |
| `src/catalogue.py` | catalogue reader (real parsing in TASK-002) | yes |
| `src/i18n/__init__.py` | FR/DE text lookup with fallback | yes |
| `src/i18n/fr.json`, `src/i18n/de.json` | UI text resources | — |
| `src/templates/` | `base`, `home`, `training`, `about` | yes |
| `src/static/style.css` | baseline styles, accent `#6599cd` | yes |
| `tests/` | skeleton smoke tests | yes |
| `requirements.txt`, `Dockerfile` | runtime deps + container (port 8000, ARM64) | — |

## UI Preview — Home screen (REQ-001)

```
┌──────────────────────────────────────────────────┐
│  Exam Navigator               Startseite   Über   │
├──────────────────────────────────────────────────┤
│  Choisissez un domaine d'examen                    │
│  Preparez votre examen                             │
│                                                    │
│  ┃ Amateurfunk (Radioamateur)              ──▶     │ ← aktiv (Akzentlinie links)
│  ┌──────────────────────────────────────────┐     │
│  │ Binnenschifffahrt          demnächst      │     │ ← ausgegraut, nicht klickbar
│  │ Führerscheintheorie        demnächst      │     │ ← ausgegraut, nicht klickbar
│  └──────────────────────────────────────────┘     │
└──────────────────────────────────────────────────┘
```

Interactions:
- Only the amateur-radio area is a link; greyed-out areas render as non-interactive text
  (`aria-disabled="true"`, no anchor) — a click does nothing.
- The home screen uses no colour accent beyond focus outlines (neutral, per DEC-001).

## UI Preview — About page (REQ-003)

```
┌──────────────────────────────────────────────────┐
│  Exam Navigator               Startseite   Über   │
├──────────────────────────────────────────────────┤
│  Über                                              │
│  Exam Navigator — Version 0.1.0                    │
│   • Software: EUPL v1.2                            │
│   • Question catalogue: © ILR – Institut …         │
│   • Repository: github.com/roodemol/miniproject    │
└──────────────────────────────────────────────────┘
```

## UI Preview — Training (placeholder) (REQ-002 / REQ-003)

```
┌──────────────────────────────────────────────────┐
│  Exam Navigator               Startseite   Über   │
├──────────────────────────────────────────────────┤
│  Training                                          │
│  Level: HAREC                                      │
│  (Study modes and the question sidebar arrive in sprint 2.) │
└──────────────────────────────────────────────────┘
```

## Feature Preview — click flow (walkthrough)

1. Open `/` → neutral home screen listing the three exam areas.
2. Choose **Amateurfunk** → licence-level selection (BASE 77 / NOVICE 235 / HAREC 509)
   — the selection screen is finalised in TASK-003.
3. Choose a level → **Training** page at `/amateurfunk/{level}/training`.
4. From any page → **Über** shows the app name/version, EUPL v1.2, © ILR and the repository link.

Edge cases:
- Clicking a greyed-out area does nothing (no navigation, no error).
- `GET /api/catalogue` returns the JSON counts (`BASE 77`, `NOVICE 235`, `HAREC 509`).

## Build evidence (scaffold success = build exits 0)

| Check | Command | Result |
|---|---|---|
| Tests | `python3 -m pytest -q` | **3 passed** |
| Pages served | `uvicorn src.app:app` then `GET /`, `/about`, `/amateurfunk/harec/training` | **200** (each) |
| Static asset | `GET /static/style.css` | **200** |
| JSON API | `GET /api/catalogue` | `{"levels":{"BASE":77,"NOVICE":235,"HAREC":509}}` |

**Defect found and fixed during the build check:** the first server start returned `500` for
every page — modern Starlette expects the request first in `TemplateResponse(request, name, …)`.
The three route calls were corrected; all pages then returned `200`.

## UX Notes

_LOW findings from the Step 2.5 UX heuristic pass (web domain). The ux-advocate pass ran inline — sub-agent spawn unavailable in this runtime._

- **Accent as text colour (fixed):** the brand accent `#6599cd` on white is only ~3:1 contrast —
  below the 4.5:1 target (DEC-002). Kept `#6599cd` as the non-text accent (borders/highlights) and
  added a darker text shade `#2f5e91` (~6.7:1) for links and brand text.
- **Status is not colour-only:** greyed-out areas are also non-interactive (`aria-disabled`).
- **Keyboard:** a visible focus outline (`:focus-visible`) is defined for all interactive elements.
- **Real behaviour of pages** (navigation, level selection) is finalised in TASK-003 — this is a scaffold.

## Inform-tier Decisions

> Low-risk autonomous decisions made during the preview (Step 4 closure).

- Used a runnable scaffold (variant 2) rather than static wireframes, per the user's choice.
- Placeholder code marked `PREVIEW:` and confined to the modules named in the design.
- Live page navigation and the licence-level picker deferred to TASK-003 (scaffold keeps them minimal).
- Darker `--accent-ink` token introduced for accessible text while keeping `#6599cd` as the accent.
