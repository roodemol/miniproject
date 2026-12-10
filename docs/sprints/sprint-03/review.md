---
gse:
  type: review
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    implements: [TASK-005, TASK-015]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Review — Sprint 3

Review execution: isolated (7 perspectives on the sprint-3 diff `main...gse/sprint-03/integration`).
DA execution: isolated.

> **ID convention:** this sprint uses the canonical `RVW-NNN` prefix (spec §P6). Sprint 1 used
> `RVW-001…036`; sprint 2 used a local `S2-NNN` scheme. The next free `RVW` id is **RVW-037**.
> Sprint 3 findings are `RVW-037…061`.

## Summary

| Severity | Count | Resolved | Remaining |
|----------|-------|----------|-----------|
| CRITICAL | 0     | 0        | 0         |
| HIGH     | 1     | 1        | 0         |
| MEDIUM   | 14    | 14       | 0         |
| LOW      | 10    | 10       | 0         |
| **Total**| **25**| 25       | 0         |

**All findings fixed in the `/gse:fix` pass (commits `e87dc80` code/tests, `eb8e5bb` docs/state) — no open HIGH or MEDIUM finding remains; the sprint may proceed to DELIVER.**

Perspectives: code-reviewer, security-auditor, requirements-analyst, architect, test-strategist
(IMPL), ux-advocate, devil-advocate (P16).

**Scope reviewed:** the sprint-3 slice — the categories API + category filter + question sidebar
(TASK-005, REQ-006, DES-006/DEC-017) and the picture answers (TASK-015, REQ-005, DEC-014), plus
the quick fixes folded in (TASK-016 About page, TASK-017 focus ring, TASK-018 header). Test
evidence: TCP-006 (TASK-005) and TCP-007 (TASK-015), both `pass`; full suite green (79 Python +
12 JavaScript).

---

## HIGH

### RVW-037 [HIGH] — The remembered category filter makes "Alle Themen" / the level link unreachable
- status: fixed · fixed_by_commit: e87dc80
- severity: HIGH · perspective: code-reviewer + devil-advocate (both flagged; devil rated HIGH)
- location: `src/static/training.js:33-41` (with `src/templates/topics.html:27`, `src/templates/levels.html:11`)
- finding: `categories` is read back from `sessionStorage` **only when the URL carries no `category`**
  (`training.js:36-40`), and that stored value is written but never cleared. So after a user picks any
  topic once, every later "Alle Themen üben / Tous les thèmes" link (topics.html:27) and every direct
  level link (levels.html:11) — which navigate with a bare `?lang=` and no category — silently
  re-apply the old filter. There is no way to start an unrestricted session short of clearing storage.
  This breaks the "all topics" affordance and REQ-006 AC1's intent.
- suggestion: distinguish "no categories chosen" from "URL carried categories" — e.g. write an
  explicit marker from the server (or `?all=1`) for the all-topics entry, and clear
  `sessionStorage.removeItem(catKey)` when starting an all-topics session. Add a test for
  "choose categories, then navigate to all topics".

---

## MEDIUM

### RVW-038 [MEDIUM] — The sidebar correct/wrong state is colour-only for sighted users
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: ux-advocate
- location: `src/static/training.js:125-136`, `src/static/style.css:139-141`
- finding: `updateSidebar()` distinguishes answered questions only by the `is-correct`/`is-wrong`
  background colours plus an `aria-label`. The label is announced by assistive tech but invisible
  on screen, so a colour-blind candidate cannot tell green from red buttons. This is inconsistent
  with the answer rows, where `markRow()` adds a ✓/✗ badge and a visually-hidden label. No policy
  test covers the sidebar.
- suggestion: append a visible ✓/✗ glyph (or a stripe) to each answered sidebar button and extend
  `tests/policy/test_accessibility_policy.py` to assert the sidebar states are not colour-only.

### RVW-039 [MEDIUM] — Revisiting an answered question drops its feedback and can overwrite its status
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: ux-advocate
- location: `src/static/training.js:139-144`, `151-159` (with `src/static/session.js:77-83`)
- finding: `jump()` calls `renderQuestion()`, which clears the selection, the feedback and re-enables
  the answer inputs. A question already answered (green/red in the sidebar) is therefore rendered as
  unanswered; the candidate can select and submit again, and `submit()` calls `recordAnswer()` which
  **overwrites** the stored status — a wrong answer can silently become correct. The question area
  and the sidebar then disagree, contradicting REQ-006 AC3.
- suggestion: when jumping to an already-answered question, restore its recorded result (disable the
  inputs, re-apply the green/red rows and the feedback line from `statuses`); if re-answering is
  intended, state it explicitly and keep the first result immutable.

### RVW-040 [MEDIUM] — Sidebar buttons are below the 44px minimum touch target
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: ux-advocate
- location: `src/static/style.css:134-138`
- finding: `.sidebar-item { min-width: 2rem; min-height: 2rem; }` is 32×32px — below the 44×44px
  the project applies to every other control (`.site-header nav a`, `.lang-switch a`,
  `.training-actions button` all use `min-height: 44px`). On a phone the sidebar is the primary way
  to move between questions, and 32px targets separated by 0.35rem are hard to hit.
- suggestion: raise `.sidebar-item` to `min-width/min-height: 44px` and check that a large sidebar
  still wraps acceptably at 360px.

### RVW-041 [MEDIUM] — On mobile the whole sidebar renders above the question
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: ux-advocate
- location: `src/static/style.css:143-146` (with `src/templates/training.html:16-17`)
- finding: at `max-width: 600px` the layout is `flex-direction: column`, and because
  `<nav id="question-sidebar">` precedes `.training-main` in the DOM, the sidebar renders **above**
  the question. For a HAREC category that is up to 108 numbered buttons (up to 509 for an all-topics
  session), so the candidate must scroll past a large grid to reach the question — and after a jump,
  `heading.focus()` scrolls the sidebar out of view.
- suggestion: render the question first on small screens (e.g. move the sidebar after `.training-main`
  in the template, or `column-reverse`) and/or collapse the sidebar behind a summary/toggle.

### RVW-042 [MEDIUM] — Sidebar statuses are lost on reload / language switch
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: architect + devil-advocate
- location: `src/static/training.js:60-68`, `346` (claim at `:9`)
- finding: `saveSession` persists only `{order, index}`; on reload `load()` resets
  `statuses = questions.map(… "neutral")`. The file states the session survives a reload (e.g. a
  FR/DE switch, `base.html:21` drops the query string), but the sidebar markers all reset to neutral
  while the order and index are restored — the design's `session_statuses` shared state is thus
  half-persisted, and the "session survives" comment is false for the sidebar.
- suggestion: persist `statuses` alongside `order`/`index` and restore them (guarding for a changed
  order/length), or correct the comment and the design shared-state note to say statuses are
  in-memory only.

### RVW-043 [MEDIUM] — The sidebar rendering (REQ-006 AC2–AC4) has no page/DOM test
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: test-strategist + requirements-analyst + devil-advocate
- location: `src/static/training.js:101-144`; `tests/integration/test_topic_training.py:26`
- finding: the only automated coverage is the DOM-free state model (TST-024) plus an assertion that
  `id="question-sidebar"` exists. Nothing exercises `renderSidebar`/`updateSidebar`/`jump` — the
  numbered buttons, the `is-correct`/`is-wrong`/`is-current` classes, the aria-label and the
  click→jump wiring (REQ-006 AC2–AC4). The sprint's headline feature is unverified in CI; the note
  in `test_topic_training.py` is misleading.
- suggestion: add a DOM-level test (jsdom under `node --test`) that builds a session, answers a
  question, asserts the right button's class/aria-label, and clicks a button to assert the jump — or
  land the deferred Playwright layer (TASK-010, DEC-008).

### RVW-044 [MEDIUM] — The categories API is checked only against a snapshot, not the raw oracle
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: test-strategist
- location: `tests/integration/test_acceptance_r3.py:33-56`
- finding: the category **filter** endpoint is cross-checked against the raw catalogue JSON, but
  `/api/categories` is checked only against a hand-written snapshot (1.1 → 108/69/21) plus
  "every listed category has count>0". Nothing asserts the *set* of categories is complete or that
  any category ≠ 1.1 is counted correctly — a `categories_for` bug omitting a category would pass.
- suggestion: derive the expected `{catid: count}` for a level from the raw `_DATA` file and assert
  the API's category set and per-category counts equal it, mirroring the filter-endpoint oracle.

### RVW-045 [MEDIUM] — The level+type rule is duplicated, with two notions of category membership
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: architect
- location: `src/catalogue.py:216-267` (predicate at `:233-235` and `:256`)
- finding: `questions_for` filters by `type` + level `L` + `question.get("cat") in wanted`, while
  `categories_for` re-expresses the same `type`+`L` predicate inline and defines membership by
  **nesting** (`category["questions"]`), not by the `cat` field. The reader now holds the domain rule
  twice and the two copies disagree on what "belongs to a category" means; `_validate` enforces
  neither that `cat` matches its enclosing `catid` nor a single membership definition. Today's data
  is consistent (latent divergence, not an active defect), but the docstring claim that "the schema
  is read in exactly one place" no longer holds.
- suggestion: extract one private predicate used by both functions, pick a single membership
  definition (prefer the `cat` field), and add its consistency to `_validate`.

### RVW-046 [MEDIUM] — REQ-005 AC5 (picture shown with alt text, answerable) is untested at the page
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: requirements-analyst + test-strategist
- location: `docs/sprints/sprint-03/test-strategy.md:53-65`; `tests/integration/test_acceptance_r3_pictures.py:16-31`; `src/static/training.js:195-205, 262-265`
- finding: TST-023 asserts only that the API serves `image_url` and that the file is fetchable;
  TST-026 asserts the catalogue policy. Neither checks that the page renders
  `<img class="answer-figure" alt="…">` for a picture answer, that such an answer can be selected and
  submitted, nor the wrong-answer feedback that names the correct picture by letter. The user-visible
  half of AC5 is unverified.
- suggestion: add a rendering test for question 65 (assert each answer yields an `<img>` with a
  non-empty alt, and that selecting + submitting it produces the feedback), or extract the alt/feedback
  text builder into a pure function and unit-test it.

### RVW-047 [MEDIUM] — `answer_image_url` stats the filesystem on every request (uncached)
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: code-reviewer + architect
- location: `src/catalogue.py:197-213` (called per answer at `src/app.py:236`)
- finding: `answer_image_url` calls `candidate.exists()` for each picture answer and is invoked for
  every answer of every mcsa question inside `_question_payload` — i.e. on every `/api/questions`
  request. This is exactly the per-request stat that `figure_url` was deliberately shielded from
  (`_FIGURE_URLS` cache, S2-007), and `_question_payload` is on the hot path.
- suggestion: cache resolved answer-image URLs (a dict keyed by `(qn, image)`, cleared in
  `reset_cache`), consistent with `_FIGURE_URLS`.

### RVW-048 [MEDIUM] — The QuestionsAPI output contract omits the `image_url` answer field
- status: fixed · fixed_by_commit: eb8e5bb
- severity: MEDIUM · perspective: architect
- location: `docs/sprints/sprint-03/design.md:119-128` vs `src/app.py:220-246` (field written at `:236`)
- finding: the carried-over QuestionsAPI contract still documents mcsa answers as "each with FR/DE
  text and a `correct` flag" (design.md:125). The implementation now emits a fourth field
  `image_url` on every answer, and picture answers (q65) carry **empty** FR/DE text — so the
  documented shape is contradicted for those questions. `catalogue.answer_image_url` is likewise
  absent from the CatalogueReader contract.
- suggestion: update the QuestionsAPI output contract to state that each mcsa answer carries
  `text_fr`/`text_de` **or** `image_url`, and add `answer_image_url` (plus `questions_for` /
  `categories_for`) to the CatalogueReader contract's public functions.

### RVW-049 [MEDIUM] — The QuestionsAPI input contract says a single `category`, but the API accepts a list
- status: fixed · fixed_by_commit: eb8e5bb
- severity: MEDIUM · perspective: architect
- location: `docs/sprints/sprint-03/design.md:124` and `:68` vs `src/app.py:188-217`
- finding: the contract documents "an optional `category` (a catalogue `catid`, e.g. `1.1`)" —
  singular — and the component diagram shows `&category=<catid>`. The implementation takes a
  **repeatable** parameter (`category: list[str] | None`), the topics page emits one checkbox per
  category and the client appends one `&category=` per selection; tests rely on the plural form.
  The contract no longer describes the served behaviour.
- suggestion: amend the input contract (and the component diagram) to state that `category` may be
  repeated, and that an unknown `category` yields an empty session.

### RVW-050 [MEDIUM] — Marked-answer images (`question.png`) are publicly served
- status: fixed · fixed_by_commit: e87dc80
- severity: MEDIUM · perspective: security-auditor
- location: `src/app.py:24-26` (mount of `data/amateurfunk-ilr/questions`), affecting `data/amateurfunk-ilr/questions/**/question.png`
- finding: the app mounts the entire questions directory with `StaticFiles`, and the Dockerfile
  copies it into the image, so every file beneath it is fetchable unauthenticated. 92 `question.png`
  files exist and are tracked in git. `figure_blocklist.json` states these are withheld because they
  "show the marked correct answer" and are "never used in the app" — yet the API never references
  them, so their only effect is public exposure. Verified: `GET /area/amateurfunk/questions/q065/question.png`
  returns 200 `image/png`. Mitigating factor: the API already returns each answer's `correct` flag by
  design, so incremental leakage is limited — but serving exactly the withheld artifact is unnecessary.
- suggestion: serve only referenced files (delete the `question.png` files and re-generate the
  folders, and/or add them to `.dockerignore`), or replace the directory mount with an allow-list
  route that serves only filenames the catalogue references.

### RVW-051 [MEDIUM] — Budget / bookkeeping drift, and no fresh Gate after DEC-016
- status: fixed · fixed_by_commit: eb8e5bb
- severity: MEDIUM · perspective: devil-advocate
- location: `.gse/plan.yaml` (budget block, coherence ledger), `.gse/status.yaml`
- finding: `budget.total: 8` against the cap of 3, and the `consumed`/`remaining` values and the
  coherence ledger lag behind the ad-hoc additions: the ledger records "7/3" and never notes
  TASK-018 (+1 → 8/3); `alerts`/`risks` still say "5 pts (DEC-016)" and `updated` stayed 17:30 through
  later entries. Process signal: after DEC-016 gated **5/3**, TASK-016/017/018 — including the
  cosmetic `could` TASK-018 — were added ad-hoc without a fresh budget Gate.
- suggestion: recompute `consumed`/`remaining`, append the TASK-018 scope change, refresh `updated`,
  align `risks`/`alerts` with 8/3, and record a Gate decision covering the post-DEC-016 additions
  (or defer the cosmetic TASK-018 to the pool).

---

## LOW

### RVW-052 [LOW] — Duplicated asset-URL resolution logic
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: code-reviewer + architect
- location: `src/catalogue.py:197-213` (duplicating `:156-194`)
- finding: `answer_image_url` re-implements the folder-path construction, the existence check and the
  URL assembly already present in `figure_path`/`figure_url`. Two copies of the same mount/URL
  contract must be kept in step.
- suggestion: extract a private `_asset_url(question_number, filename)` helper both functions delegate
  to; caching can then live in one place.

### RVW-053 [LOW] — `answer_image_url` does not normalise the image name to a basename
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: security-auditor
- location: `src/catalogue.py:197-213` (contrast `:176-194`)
- finding: `figure_url` reduces the file name to a basename (`Path(path).name`), but
  `answer_image_url` interpolates the raw catalogue `image` value into the path and the URL. The
  catalogue is external data and `_validate` does not constrain the `image` field, so an entry such
  as `"../q066/a.png"` would emit a traversal-shaped URL. Not currently exploitable (Starlette's
  `StaticFiles` rejects escapes via `commonpath`), but a defence-in-depth / consistency gap.
- suggestion: normalise with `Path(image).name` (or reject names containing `/`, `\`, `..`) and build
  the URL from the basename; consider a shape check for the `image` field in `_validate`.

### RVW-054 [LOW] — The tested `createSession` helper is unused; initialisation is re-implemented inline
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: code-reviewer + architect
- location: `src/static/training.js:346` (helper at `src/static/session.js:60-67`)
- finding: the sprint adds and unit-tests `session.createSession([...])`, but the production path
  initialises state with `statuses = questions.map(… "neutral")` and never calls it — the tested
  contract and the object the page uses diverge, a second source of truth for the initial-state shape.
- suggestion: initialise the sidebar through `session.createSession(questions)` (reuse its
  `.statuses`), or drop the helper.

### RVW-055 [LOW] — Multi-category (union) filtering is untested; REQ-006 lacks a multi-select AC
- status: fixed · fixed_by_commit: eb8e5bb
- severity: LOW · perspective: test-strategist + devil-advocate + requirements-analyst
- location: `tests/integration/test_acceptance_r3.py:60-73`; `tests/integration/test_topic_training.py:22-26`; `docs/sprints/sprint-03/reqs.md:133-141`
- finding: REQ-006's capability says "one or more topic categories", and the training-page test sends
  `category=1.1&category=1.2`, but only the `data-categories` attribute is asserted — the endpoint
  path that unions several values is never queried, and no AC defines the expected union/order.
- suggestion: add an AC and a test asserting `GET /api/questions?level=harec&type=mcsa&category=1.1&category=1.2`
  equals the raw union of the two categories in catalogue order.

### RVW-056 [LOW] — The category filter is never tested composing with a non-mcsa type
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: test-strategist
- location: `tests/integration/test_acceptance_r3.py:63-67`
- finding: TST-025 states the edge case "the filter composes with `type`", yet every category query
  uses `type=mcsa`. The AND between `type` and `category` in `questions_for` is never exercised for
  open-text/match-text.
- suggestion: add one test for a non-mcsa type ∩ category against the raw oracle, plus one asserting
  a category with no questions of the requested type returns an empty session.

### RVW-057 [LOW] — TST-024's declared edge cases are not materialised in the JS tests
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: test-strategist
- location: `tests/js/session.test.js:56-90`
- finding: TST-024 names three edge cases — an empty session; jumping to the same index twice;
  answering a question twice keeps its last status — none of which is tested, leaving the explicit
  branches in `session.js` (the `length === 0` handling, the index guard) uncovered.
- suggestion: add tests for `createSession([])`, `jumpTo` to the current index, and `recordAnswer`
  applied twice to the same index.

### RVW-058 [LOW] — The "text answer with a picture" edge case is unimplemented; TST-023's wording is false
- status: fixed · fixed_by_commit: eb8e5bb
- severity: LOW · perspective: devil-advocate
- location: `src/static/training.js:194-204` (spec: `docs/sprints/sprint-03/test-strategy.md:64`)
- finding: TST-023's edge case says "a question whose text answer also has a picture keeps the text
  as the primary label", but the renderer takes the image branch whenever `answer.image_url` is set
  and discards the text. No test exercises it, and today the data has zero such answers, so the
  branch is dead — yet the written contract is false.
- suggestion: either render text and image together, or correct the TST-023 edge-case wording to the
  implemented image-priority rule and add a synthetic test.

### RVW-059 [LOW] — `answer_image_url` degrades silently when the referenced file is missing
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: devil-advocate
- location: `src/catalogue.py:197-213` (policy: `tests/policy/test_acceptance_r3_policy.py`)
- finding: on a missing file `answer_image_url` returns `None`, and the client then renders neither
  text nor image — an unanswerable blank answer with no signal. TST-026 only asserts the catalogue
  carries text *or* an image; it never checks the referenced file exists on disk. All 114 picture
  answers resolve today (verified), but the assumption is untested and fails silently.
- suggestion: extend the figure-existence policy to mcsa answer images (assert every `answer.image`
  resolves on disk) and/or surface a missing answer file instead of dropping it.

### RVW-060 [LOW] — The header/layout and focus-ring changes have no regression guard
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: test-strategist
- location: `src/templates/base.html:15-22`; `src/static/style.css:97-99`
- finding: the sprint reshaped the header (`nav.main-menu` + `aria-label="{{ t('nav.menu') }}"`, the
  lang-switch moved out of `<nav>`) and suppressed the programmatic focus ring
  (`.question-text:focus { outline: none; }`). Nothing asserts the new `nav.menu` label or the menu
  structure, and the accessibility policy test does not guard that the global `:focus-visible`
  indicator remains present. (Owning tasks: TASK-017 focus ring, TASK-018 header — same diff.)
- suggestion: add a markup assertion for `nav.main-menu`/`nav.menu` on a rendered page, and a
  stylesheet policy assertion that the global `:focus-visible` outline rule remains.

### RVW-061 [LOW] — Focus after a sidebar jump leaves no visible cue
- status: fixed · fixed_by_commit: e87dc80
- severity: LOW · perspective: ux-advocate
- location: `src/static/training.js:212` (with `:139-144`)
- finding: activating a sidebar button moves focus via `heading.focus()` to the question text, which
  is `tabindex="-1"` and styled `outline: none`. A keyboard user browsing the sidebar loses their
  place — returning means tabbing from the top of the page — and no visible focus indicator appears.
- suggestion: keep focus on the activated sidebar button (or return it there) after a jump, or give
  the question heading a visible focus style while it holds programmatic focus.

---

## AI Integrity Findings (devil-advocate, P16)

Beyond RVW-037, RVW-042, RVW-043, RVW-051, RVW-055, RVW-058, RVW-059 above (all tagged
`[AI-INTEGRITY]`), the devil's advocate raised **two claims that did not survive verification** —
both explained by the branch/record split (code lives on feature branches merged into
`gse/sprint-03/integration`; record files live on `main`), and **counter-checked**:

- **"`campaign-007-TASK-015.md` is absent → the 79/79 claim has no evidence."** — *Not reproducible.*
  The reviewer inspected the integration branch; `campaign-007-TASK-015.md` exists on `main`
  (commit 7180cdd) and records the TASK-015 campaign. `campaign-006` was already present.
- **"TASK-015 never left `planned`."** — *Not reproducible.* TASK-015 is `status: review`,
  `branch_status: committed`, `last_commit: 014f74c` on `main`. The reviewer saw the integration
  branch's stale backlog snapshot.

These are recorded so the false positives are not mistaken for open work; both target files were
verified present and current on `main`.

**Claims that checked out:** `catalogue.categories_for`, `catalogue.answer_image_url`,
`GET /api/categories`, `session.createSession/recordAnswer/jumpTo` all exist and behave as named;
category 1.1 counts verify exactly against the raw catalogue (21 / 69 / 108); picture answers are
genuinely served and rendered (114 answer images, all present on disk); `jumpTo` clamping, empty
sessions and unknown-level/category inputs are handled; the deferrals (contrast DEC-013, E2E
TASK-010/DEC-008, deploy DEC-015) are properly recorded; no temporal-validity problem found.

## Findings from the user (this sprint)

Three issues were reported by the user during the sprint and handled as tasks (not review
findings): the About version/founder-line layout (**TASK-016**), the black focus box around the
question heading (**TASK-017**), and the header menu / language-switch layout (**TASK-018**). All
three are fixed on their own branches.
