---
gse:
  id: TCP-007
  type: test-campaign
  title: "Sprint 3 / TASK-015 — picture answers (R2 defect from advisor ticket #4)"
  sprint: 3
  branch: gse/sprint-03/fix/picture-answers
  traces:
    implements: [REQ-005]
    derives_from: [TASK-015, DEC-014]
  created: "2026-12-10"
---

# Test Campaign TCP-007 — Sprint 3 / TASK-015

## Summary

- Executed: 79 Python tests (19 unit, 50 integration, 10 policy, 0 E2E) + 12 JavaScript tests
- Passed: 79/79 Python (100%) · 12/12 JavaScript (100%)
- Failed: 0
- Code coverage: **95 %** (target 80 %)
- Commands: `python3 -m pytest -q --cov=src` · `node --test tests/js/session.test.js`
- ATDD: the acceptance tests were written first
  (`tests/integration/test_acceptance_r3_pictures.py`, `tests/policy/test_acceptance_r3_policy.py`),
  seen failing (3 red — the payload had no `image_url`), then implemented; all green after.

## New tests this campaign

| ID | Level | What it checks | Result |
|----|-------|----------------|--------|
| TST-023 | integration | a question whose answers are pictures (q65) is served with each answer's `image_url` (the file is actually served: 200 `image/png`); a text answer (q1) has no `image_url` | pass (3) |
| TST-026 | policy | no mcsa answer in the whole catalogue is served with neither text nor a picture (the guard for ticket #4) | pass (1) |

## Defect

`GET /api/questions?level=harec&type=mcsa` returned 29 questions (and 1 NOVICE, 1 BASE) whose
four answers all had empty `text_fr` / `text_de`: the answers are pictures (the catalogue answer
carries an `image` file name such as `a.png`, stored in the question's own folder). The endpoint
dropped that field and the page showed four empty rows, one of which counted as correct.

**Root cause:** `_question_payload` copied only the answers' text and `correct` flag, never the
`image` field; the training script had no picture branch.

**Fix:** `catalogue.answer_image_url` resolves an answer's picture URL (the file must exist on
disk); the payload carries it as `image_url`; the training script renders the picture with an
alternative text `"Antwort A".."D"` and, on a wrong answer, names the correct picture by its
letter. Verified: q65 answers now serve
`/area/amateurfunk/questions/q065/a.png … d.png`.
