---
gse:
  id: TCP-011
  type: test-campaign
  title: "Campaign — TASK-006 (progress persistence + runtime language switch)"
  sprint: 5
  status: done
  created: "2026-12-11"
  author: agent
  traces:
    derives_from: [TASK-006]
    implements: [REQ-009, REQ-010, DES-009, DES-010, TST-040, TST-041, TST-042, TST-043, TST-044, TST-045, TST-046, TST-047, TST-048, TST-049, TST-050, TST-051]
---

# Campaign — TASK-006

**Command:** `python3 -m pytest -q` and `node --test tests/js/` (branch
`gse/sprint-05/feat/progress-persistence`, commits `ef15fff` test-first, `e8e11ae` implementation).

| Suite | Before | After |
|---|---|---|
| pytest | 114 passed | **124 passed** |
| node --test (client modules) | 41 passed | **66 passed** |

All green. ATDD order respected: the 10 new pytest tests and the 25 new node tests failed first
(module missing, helpers absent, page elements absent), then the implementation turned them green.

## Tests implemented

| TST | Level | Validates | Result |
|---|---|---|---|
| TST-040 | integration (pytest page contract + node DOM harness) | REQ-009 AC1 | pass |
| TST-041 | unit (node) | REQ-009 AC2 | pass |
| TST-042 | integration (pytest + node DOM harness) | REQ-009 AC3 | pass |
| TST-043 | unit (node) | REQ-009 AC4 | pass |
| TST-044 | unit (node) | REQ-009 AC5 | pass |
| TST-045 | unit (node) | DES-009 (RVW-185) | pass |
| TST-046 | integration (pytest + node DOM harness) | REQ-010 AC1 | pass |
| TST-047 | unit (node) + DOM harness | REQ-010 AC2 | pass |
| TST-048 | unit (node) | REQ-010 AC3 | pass |
| TST-049 | integration (pytest + node DOM harness) | REQ-010 AC4 | pass |
| TST-050 | policy (pytest) | DES-010 (RVW-184) | pass |
| TST-051 | policy (pytest) | DEC-024, DES-009 | pass |

The client behaviour runs against the project's DOM stub (`tests/js/dom-stub.js`, no jsdom); the
Playwright E2E layer stays deferred (TASK-010, DEC-008). The pytest layer checks the server-rendered
page contract (area hook, summary live region, reset dialog semantics, in-place switch, both
language label sets).

## Scope reconciliation

`git diff --name-status a83f76e..HEAD` — source: `src/static/progress.js` (new), `session.js`,
`training.js`, `style.css`, `templates/training.html`, `templates/base.html`, `src/app.py`,
`src/i18n/{fr,de}.json`; tests: `tests/js/progress.test.js` (new), `tests/js/{session,training}.test.js`,
`tests/integration/test_acceptance_r4.py` (new), `tests/integration/test_review_fixes_s2.py` and
`_s3.py` (contract updates), `tests/policy/test_acceptance_r4_policy.py` (new); state:
`.gse/{plan,backlog,status}.yaml`. The committed range adds no `data/` file and no `.gitignore`
change.

**Working-tree caveat (RVW-320).** The working tree carries the parallel illustrator's uncommitted
work — a `.gitignore` edit (adds `preview/`), 40 `data/**/*.svg` edits and two untracked scratch
notes (`data/amateurfunk-ilr/questions/review-tabelle.md`, `svg-konvertierung.md`). This is
deliberate parallel work, **not part of this sprint's delivery**: a wholesale `git add -A` at
DELIVER would sweep it into the release. DELIVER must stage only the files this task changed.
**Aligned within the committed range; the parallel work stays out.**

## Notes

- `src/app.py` now builds **both** language label sets (`{"fr":…, "de":…}`) for the training page
  and adds 12 `TRAINING_LABELS` entries; the JSON API payload is unchanged.
- Two pre-existing tests were updated because the page contract changed: `test_review_fixes_s2.py`
  (the labels block is now nested by language) and `test_review_fixes_s3.py` (RVW-037 — the
  training page's switch is now in place, so the categories travel in `data-categories`; the header
  switch on other pages still carries the query string).
- `base.html` gained a `{% block lang_switch %}` (default = the existing reload links); the training
  page overrides it with in-place buttons. Other pages are unchanged.
- Not yet run: `/gse:review` and `/gse:deliver` (out of this activity's scope).

## Inform-tier Decisions

_Autonomous production choices made during this activity (P7 / P16), accepted by the user as-is._

- Seeded sidebar statuses use "correct if ever correct, else wrong" — the record keeps cumulative counts, not the last verdict.
- Reset also clears the current in-tab session view (statuses + recorded results) so the view matches a reload; other exam areas are never touched.
- The area-level summary stays visible at end-of-session and re-renders on a language switch.
- The remembered language preference uses its own key (`training-lang`), separate from `progress:*`.
- The training page's switch replaces the header reload links with in-place buttons via a new `base.html` `{% block lang_switch %}`; other pages keep the default links.
- Page chrome outside the training app (header nav, back links) is not re-rendered in place on a switch; it updates on the next navigation.
- CSS: one `--danger` token shared by the reset trigger and its dialog confirm (RVW-196); 44 px targets on all new controls (RVW-199).
