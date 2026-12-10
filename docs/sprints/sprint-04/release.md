---
gse:
  type: release
  sprint: 4
  version: "0.4.0"
  tag: v0.4.0
  commit: "1fdff96"
  status: done
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    implements: [TASK-004, TASK-022]
---

# Release v0.4.0 — Sprint 4

## Overview

Sprint 4 completes the second of the app's three question types and introduces the study-mode
selection screen. A candidate can now answer **match-text** questions (typed answer, compared
after normalising case, whitespace, hyphens and accents) and **open-text** questions (free answer,
then reveal the solution and self-assess correct / partial / wrong), alongside the existing
mcsa ones. A session serves every question type of its scope, and its sidebar now carries a
**partial** state (≈). Choosing a licence level now leads to a **study-mode selection screen**
(six tiles) from which Thementraining — the only mode built so far — opens the existing topic
training; the other five modes are visible but inert.

## What's New

### Features
- **REQ-007 / TASK-004** — match-text and open-text answering in a session; the session includes
  every question type; the sidebar gains a distinct partial (≈) status (never colour alone).
- **REQ-008 / TASK-022** — study-mode selection screen at `/amateurfunk/{level}/modes`: six tiles,
  Thementraining active (whole-tile link), the other five inert with a bilingual
  "bald verfügbar" / "bientôt disponible" label; an unknown level is a styled 404.

### Improvements
- **REQ-006** — a topic session now contains the category's match-text and open-text questions
  too, and keeps the **catalogue question order** (DEC-022); answer options stay shuffled.
- Accessibility (REQ-103): accessible primary-button fill (≈6.7:1), darkened input boundary
  (≈3.03:1), the revealed solution announced via `role="status"`, and sharper policy tests.
- One shared text-form renderer replaces two near-duplicate ones (RVW-133).

### Bug Fixes
- The match-text hint no longer claims that all spaces are ignored (RVW-163).
- Two accessibility policy tests that were green before the sprint now guard the new contracts
  (RVW-158); the active-tile contrast pair is asserted (RVW-159).

## Quality Summary

| Measure | Value |
|---|---|
| Tests | **114 pytest / 41 node — all green** |
| Test evidence | TCP-009 (TASK-004), TCP-010 (TASK-022) |
| Review findings | 37 total — 0 HIGH, 14 MEDIUM (all fixed), 23 LOW (open, non-blocking) |
| Regression | none (sprint-3 baseline 96 / 17) |
| Security | no findings (code review) |
| Health score at delivery | see `status.yaml → health` |

## Known Issues

- **23 LOW findings** remain open (non-blocking) — e.g. the `maxlength = 512` magic number
  (RVW-164), no session-reset affordance (RVW-165), a stale `File:` line in the test strategy
  (RVW-166).
- **No E2E browser layer** yet (TASK-010, DEC-008); the new DOM harness asserts rendered DOM, not
  layout or real focus.
- **Accepted risk RVW-116** — the answer key is delivered to the client and correctness is
  client-declared; acceptable while results are non-authoritative (tripwire recorded in design.md).
- **Catalogue data gap** — open-text question `qn 482` has no solution in either language; the UI
  shows "Lösung: —" rather than fabricating one.
- **The About-page rework is not in this release** — it belongs to TASK-019 (pool); REQ-003 still
  describes the current About page.

## Sprint History

| Sprint | Goal | Items delivered |
|---|---|---|
| 1 | Catalogue, licence levels, first mcsa session, About | 3 tasks |
| 2 | mcsa session with select-then-submit feedback | 1 task |
| 3 | Topic training with the question sidebar; picture answers | 5 tasks |
| **4** | **Match-text / open-text answering; study-mode selection screen** | **2 tasks** |
