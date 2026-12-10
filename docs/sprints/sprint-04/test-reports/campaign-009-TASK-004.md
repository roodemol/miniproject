---
gse:
  id: TCP-009
  type: test-campaign
  title: "Campaign — TASK-004 (match-text and open-text answering)"
  sprint: 4
  status: done
  created: "2026-12-10"
  author: agent
  traces:
    derives_from: [TASK-004]
    implements: [REQ-006, REQ-007, TST-028, TST-029, TST-030, TST-031, TST-036]
---

# Campaign — TASK-004

**Command:** `python3 -m pytest -q` and `node --test tests/js/` (branch `gse/sprint-04/feat/match-open-text`, commit `61cc7c7`).

| Suite | Before | After |
|---|---|---|
| pytest | 96 passed | **102 passed** |
| node --test (client session logic) | 17 passed | **26 passed** |

All green. ATDD order respected: the 9 new JS tests failed first, then implementation turned them green. TST-031 / TST-036 passed immediately — expected, because DES-008 requires the JSON API shape to stay unchanged.

## Tests implemented

| TST | Level | Validates | Result |
|---|---|---|---|
| TST-028 | unit | REQ-007 | pass |
| TST-029 | unit | REQ-007 | pass |
| TST-030 | unit | REQ-007 | pass |
| TST-031 | integration | REQ-007 | pass |
| TST-036 | integration | REQ-006 | pass |

## Scope reconciliation

`git diff --name-status 96c0b17..61cc7c7` — 9 files, all inside TASK-004's scope (client scripts, i18n, label wiring, tests). No `.gse/`, `docs/`, `.gitignore` or question-data change. **Aligned.**

## Notes

- `src/app.py` gained 11 `TRAINING_LABELS` entries (label wiring for the new i18n keys); the JSON API payload is unchanged (DES-008 respected).
- Upstream data gap observed, not fixed: open-text question `qn 482` has an empty solution in both languages; the UI renders "Lösung: —" rather than fabricating text (TST-031 note).
- TST-037 (accessibility policy) is scoped to span the modes screen (TASK-022) and is implemented with that work.
- Not yet run: the TASK-022 campaign; a fix pass if REVIEW raises findings.
