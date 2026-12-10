---
gse:
  id: TCP-010
  type: test-campaign
  title: "Campaign — TASK-022 (study-mode selection screen)"
  sprint: 4
  status: done
  created: "2026-12-10"
  author: agent
  traces:
    derives_from: [TASK-022]
    implements: [REQ-008, DES-007, TST-032, TST-033, TST-034, TST-035, TST-037]
---

# Campaign — TASK-022

**Command:** `python3 -m pytest -q` and `node --test tests/js/` (branch `gse/sprint-04/feat/mode-selection`, commit `10fe1f8`).

| Suite | Before | After |
|---|---|---|
| pytest | 102 passed | **113 passed** |
| node --test (client session logic) | 26 passed | **26 passed** (training session untouched) |

ATDD respected: `pytest tests/integration/test_modes.py tests/policy/test_accessibility_policy.py` → **8 failed, 7 passed** before implementation; green after.

## Tests implemented

| TST | Level | Validates | Result |
|---|---|---|---|
| TST-032 | integration | REQ-008 | pass — six tiles in order; lowercase/uppercase route equivalence |
| TST-033 | integration | REQ-008 | pass — Thementraining whole-tile anchor → `/topics`; five tiles `<div>` with no `href`, `role="link" aria-disabled="true"`, visible "bald verfügbar" |
| TST-034 | integration | REQ-008 | pass — FR labels + "bientôt disponible" vs DE |
| TST-035 | integration | REQ-008 | pass — `/amateurfunk/ZZZ/modes` → styled 404, no tiles |
| TST-037 | policy | REQ-103 | pass — inactive tiles are disabled non-anchor widgets; muted-tile text ≥ 4.5:1; `:focus-visible`; sidebar ≥ 44 px; self-assessment exposes `aria-pressed`. **Caveat (RVW-158):** the `:focus-visible` and sidebar-≥44px checks were already green before the sprint (pre-existing global CSS) and the ≥44px check targets the training sidebar, not the new `.mode-tile` — so 2 of the 5 TST-037 tests could not have failed. |

Contrast values reported by the implementer: inactive-tile text 6.56:1 on the muted tile, 7.34:1 on white, 6.40:1 active accent-ink. **Correction (RVW-159):** only the muted-tile/surface pairs are asserted by the policy test; the active-tile (`--accent-ink`) figure is arithmetic, not test-backed.

## Scope reconciliation

`git diff --name-status 6d9f155..10fe1f8` — 9 files, all inside TASK-022's scope (the new route + template, the levels link, i18n, styles, tests).

One **existing** test changed, deliberately: `tests/integration/test_acceptance_r1.py` (TST-010) asserted the licence-level link goes to `/training`; with REQ-008 the level now leads to `/modes`. The assertion was updated to `/modes`. All other pre-existing tests stay green.

## Inform-tier decisions

1. Dedicated `.mode-*` classes instead of literally reusing the `.level*` classes (they mirror the look but not the coupling) — a deviation from the DES-007 Inform-tier note.
2. Two explicit tokens `--muted-ink` / `--tile-muted-bg` in `:root`, so the ≥ 4.5:1 contrast target is policy-testable.
3. A responsive `auto-fit` grid matching the preview layout.
4. The 404 page's language switch echoes the request path (framework behaviour on every 404); TST-035 therefore asserts no tile is rendered rather than "ZZZ absent everywhere".

## Notes

- Parallel-session files (`data/**/figure.svg`, `.gitignore`) left unstaged and untouched; no push, no tags.
