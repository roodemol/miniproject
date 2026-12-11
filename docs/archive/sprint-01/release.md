---
gse:
  type: release
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    implements: [TASK-001, TASK-002, TASK-003]
  status: approved
  version: "0.1.0"
  tag: "v0.1.0"
  commit: "20be6a8"
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Release Notes — v0.1.0

## Overview

First increment of **Exam Navigator**: a runnable FastAPI web application that loads the ILR
question catalogue (509 questions), lets the candidate choose the amateur-radio licence level
(BASE / NOVICE / HAREC), reach the Training and About pages, and switch the UI language FR/DE.
Progress persistence and the answer types / study modes follow in sprint 2.

## What's New

### Features

- **TASK-001** — Application scaffold: FastAPI + Jinja2, canonical structure, Dockerfile (port 8000), FR/DE i18n resources — *REQ-101, REQ-102*
- **TASK-002** — ILR catalogue and figures imported under version control, each question in its own folder (`questions/qNNN/`), data-driven reader (counts derived, figure resolution) — *REQ-004*
- **TASK-003** — Home screen listing the exam areas (amateur radio active, others greyed out), licence-level selection with derived question counts, About page (identity, licences, author, RL logo, vibe-coding note), FR/DE switch — *REQ-001, REQ-002, REQ-003, REQ-103*

### Improvements

- **Accessibility baseline** — keyboard-operable controls, text contrast ≥ 4.5:1, a distinct focus indicator, labelled controls, per-page titles, responsive header — *REQ-103*

## Quality Summary

| Measure | Value |
|---|---|
| Tests passed | 51 / 51 (100 %) |
| Code coverage | 96 % (target 80 %) |
| Open review findings | 0 (36 found, all resolved) |
| Health score | 8.9 / 10 |
| Security findings | 0 HIGH/MEDIUM; 6 LOW hardening items fixed |

## Known Issues

- **E2E browser layer deferred** — DEC-008 (no browser in the delivery environment); the four scenarios are verified at the integration level. *Workaround: none needed for this increment.*
- **Container build/listen (TST-009, REQ-102) deferred** — DEC-009 (no Docker here); verify on a Docker-capable host or in CI.
- **In-place language switching without reload** is not implemented — it belongs to R4 (TASK-006, sprint 2); this increment switches via a full-page link.

## Sprint History

| Sprint | Goal | Completed |
|---|---|---|
| 1 | A running app shell: choose an exam area, reach Training and About, catalogue loaded | 3 tasks, 9/9 points |
