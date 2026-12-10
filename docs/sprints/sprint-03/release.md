---
gse:
  type: release
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    implements: [TASK-005, TASK-015, TASK-016, TASK-017, TASK-018]
  status: approved
  version: "0.3.0"
  tag: "v0.3.0"
  commit: "043128b"
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Release Notes — v0.3.0

## Overview

Sprint 3 turns training into **topic-based revision**: from a licence level the candidate picks one
or more **topic categories** and trains that selection with a **question sidebar** that lists every
session question and shows its status. It also fixes a real data gap — some mcsa questions answer
with **pictures, not text** — so those answers are now served and rendered. Three small user-reported
UI fixes ship alongside. The sprint was reviewed in 7 perspectives (25 findings) and every finding
was fixed before delivery.

## What's New

### Features

- **Topic training with a question sidebar** — pick one or more topic categories for a level; a session is built from their questions (union, catalogue order) and a numbered sidebar lists every question, marks the current one and shows each result (neutral / correct / wrong) with a colour **and** a visible ✓/✗ mark. Clicking a button jumps to that question, and an already-answered question keeps its recorded result (TASK-005, REQ-006).
- **Picture answers** — when an mcsa answer has no text, the API serves its picture URL and the page renders the image with lettered alternative text ("Answer A".."D") (TASK-015, REQ-005). A policy test guarantees no mcsa answer is served without text or a picture.

### Improvements

- The **language switch now preserves the query string**, so a topic-filtered session survives a FR/DE switch, and an entry with no category is a deliberate "all topics" session (no stale filter) (RVW-037).
- The **session survives a reload**: question order, current position, sidebar statuses and answer order are persisted together (RVW-042).
- **Accessibility**: sidebar buttons now meet the 44px touch target, answered buttons carry a non-colour mark, the question is rendered before the sidebar on small screens, focus stays on the sidebar button after a jump, and a text answer that also has a picture keeps its text (RVW-038/040/041/058/061).
- The catalogue reader holds the level+type rule once, enforces the `cat` ↔ `catid` invariant, caches answer-picture URLs, and refuses non-basename image names (RVW-045/047/052/053).
- The QuestionsAPI / CatalogueReader contracts document the repeatable `category` and the `image_url` answer field (RVW-048/049).

### Bug Fixes

- **"All topics" was unreachable** after a first topic pick — the remembered filter is no longer applied to an unrestricted entry (RVW-037).
- **The withheld marked-answer images** (`question.png`) are no longer publicly served (RVW-050).
- **About page** shows the current version (0.3.0) and the founder line sits below the intro (TASK-016).
- **Black focus box** around the question heading removed, while interactive controls keep their focus ring (TASK-017).
- **Header menu** sits on the left like an app menu bar; the FR/DE control reads as a segmented toggle (TASK-018).

## Breaking Changes

_None — the API only added fields (each mcsa answer's `image_url`) and the `category` parameter is now repeatable; existing single-category calls behave the same._

## Quality Summary

| Metric               | Value                                                |
|----------------------|------------------------------------------------------|
| Test coverage        | **97 %** Python (target 80 %)                        |
| Tests passed         | **96 Python + 17 Node** (100 %)                      |
| Review findings open | **0** (25 found — 1 HIGH, 14 MEDIUM, 10 LOW — all fixed) |
| Health score         | 8.6 / 10                                             |
| Security findings    | 0 HIGH/MEDIUM (the withheld-images exposure, RVW-050, fixed) |

## Known Issues

| Issue | Severity | Workaround |
|-------|----------|------------|
| E2E browser layer deferred (TASK-010, DEC-008) | Low | session logic covered by `node --test`; integration tests cover the API |
| Container build/listen test deferred (TASK-009, DEC-009) | Low | no Docker on the dev host; run TST-009 on a Docker-capable host |
| Submit/Next button contrast exception (DEC-013) | Low | ≈ 3:1 on `#6599cd`, accepted |
| Sprint 3 ran over the advised budget (8 vs 3 pts) | Low | DEC-016 + DEC-018; return to the 3-point shape next sprint |

## Dependencies

| Dependency | Version | Change |
|------------|---------|--------|
| fastapi / starlette / uvicorn / jinja2 | pinned in `requirements.txt` | unchanged |

## Installation / Upgrade

```bash
pip install -r requirements.txt
uvicorn src.app:app --host 0.0.0.0 --port 8000
```

## Contributors

- Gilles Risch (LX3GR) — product owner / reviewer
- GSE-One agent — implementation, tests, review, fixes

## Sprint History

| Sprint | Goal | Completed |
|--------|------|-----------|
| 1 | A running app shell: choose an area, reach Training/About, catalogue loaded | 3 tasks, 9/9 pts |
| 2 | Answer mcsa questions: one level, random order, shuffled answers, immediate feedback | 1 task, 3/3 pts |
| 3 | Train by topic with a question sidebar; show picture answers; UI fixes | 5 tasks, 8/3 pts (over budget, DEC-016/018) |

## Notes

- Delivered on `main` at `043128b` and tagged `v0.3.0`; the sprint integration branch and the five
  feature branches were cleaned up, each kept recoverable under a `gse-backup/sprint-03-*` tag.
- The sprint began after a repository reconciliation: three sprints had accumulated on `main`; the
  sprint-3 work was consolidated onto its integration branch and `main` was restored to `v0.2.0`
  before this delivery (backups: `gse-backup/main-before-reconcile-2026-12-10`).
