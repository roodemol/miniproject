---
gse:
  type: release
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    implements: [TASK-012]
  status: approved
  version: "0.2.0"
  tag: "v0.2.0"
  commit: "5a76340"
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Release Notes — v0.2.0

## Overview

Sprint 2 delivers the **thinnest end-to-end training slice**: a candidate picks a licence
level, gets the **mcsa** questions in random order with answers shuffled, **selects an answer,
submits it**, sees green (correct) or red (wrong, with the correct answer highlighted green),
then moves to the next question.

## What's New

### Features

- **TASK-012** — mcsa training session: the JSON endpoint `GET /api/questions?level=<code>&type=mcsa` plus the client session (random order, shuffled answers, select → submit → green/red feedback, next) — *REQ-005*

### Improvements

- The training session **survives a FR/DE language switch** (session keeps its order + position).
- Accessibility: focus moves to the next question, live announcements, **non-colour ✓/✗ row cues**, correct ARIA.
- Security headers added (CSP, nosniff, frame-options, referrer-policy).
- The level/type filter now lives in the catalogue module; figure URLs are cached; the endpoint serves the sibling types' `solution`.

## Quality Summary

| Measure | Value |
|---|---|
| Tests passed | **64 Python + 7 Node** (100 %) |
| Code coverage | **95 %** Python (target 80 %); client logic covered by `node --test` |
| Open review findings | **0** (30 found, all resolved) |
| Security findings | 0 HIGH/MEDIUM (hardening added) |

## Known Issues

- **E2E browser layer deferred** — DEC-008 (no browser); the session logic is covered by `node --test`.
- **Container build/listen (TST-009) deferred** — DEC-009 (no Docker here).
- **Submit/Next button contrast** accepted as an exception — DEC-013 (≈ 3:1 on `#6599cd`).

## Sprint History

| Sprint | Goal | Completed |
|---|---|---|
| 1 | A running app shell: choose an area, reach Training/About, catalogue loaded | 3 tasks, 9/9 pts |
| 2 | Answer mcsa questions: one level, random order, shuffled answers, immediate feedback | 1 task, 3/3 pts |
