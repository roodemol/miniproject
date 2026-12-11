---
gse:
  type: release
  sprint: 5
  version: "0.5.0"
  tag: v0.5.0
  commit: "3a5272a"
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    implements: [TASK-006]
---

# Release v0.5.0 — Sprint 5

## Overview

Sprint 5 delivers **R4**: the application now **remembers the candidate's learning progress** per
question and per exam area in the browser, and the interface language switches **FR ⇄ DE in place**
(no reload) — including mid-question — while the session stays intact.

## What's New

### Features

- **REQ-009 / TASK-006 — progress persistence.** A new DOM-free client module (`src/static/progress.js`)
  stores, per exam area (`progress:<area>`, versioned `v:1`), each question's attempts, correct count,
  last timestamp and last answer. The training page restores the sidebar statuses on load and shows a
  **progress summary line** ("2 beantwortet · 1 richtig — 1/2 (50 %)"). A **reset** control (with
  confirmation) clears the current area only; a **practise-again** affordance restarts the session
  **without losing the statistics**; storage failures degrade gracefully (no crash).
- **REQ-010 / TASK-006 — runtime language switch.** FR ⇄ DE switches in place — labels, question text,
  answers and solution change in the same view, the session (question index, recorded answers, current
  selection) is preserved, the chosen language is remembered and kept across navigation, and
  `<html lang>` is updated.

### Improvements

- Accessibility: the language switch is a keyboard-operable button group with a visible focus ring; the
  confirmation dialog traps focus and inerts the background; the progress summary is a live region;
  interactive targets are ≥ 44 px; one danger token for the destructive action.
- The redrawn **ILR figures and answer pictures** (illustrator pass, 216 SVG files) are now in the
  repository.

### Bug Fixes

- The user-reported issue — *re-answering a question forced the reset, which discarded the statistics* —
  is fixed (RVW-332): a "practise again" control restarts the session while keeping the progress.

## Quality Summary

| Measure | Value |
|---|---|
| Tests | **126 pytest + 83 node — all green** |
| Test evidence | TCP-011 (TASK-006) |
| Review findings | 41 total (0 HIGH, 11 MEDIUM, 30 LOW) — **all fixed** (RVW-305 undo accepted as optional) |
| Regression | none (baseline 114 pytest / 41 node) |
| Health score | refreshed at delivery |
| Security | no HIGH/MEDIUM; DEC-023 tripwire **not tripped** (browser-local only) |

## Known Issues

| Issue | Severity | Reference |
|-------|----------|-----------|
| Playwright E2E browser layer deferred; client wiring covered by the DOM harness | Low | TASK-010, DEC-008 |
| No dependency lockfile | Low | TASK-011 |
| Undo after reset not implemented (optional) | Low | RVW-305 (accepted) |

## Sprint History

| Sprint | Goal | Items delivered |
|--------|------|-----------------|
| 1 | Catalogue, licence levels, first pages, About | 3 tasks |
| 2 | mcsa session with select-then-submit feedback | 1 task |
| 3 | Topic training + sidebar; picture answers | 5 tasks |
| 4 | Match-text / open-text; study-mode selection screen | 2 tasks |
| **5** | **Progress persistence + runtime FR/DE switch (R4)** | **1 task** |
