---
gse:
  type: review
  sprint: 4
  branch: gse/sprint-04/integration
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-004, TASK-022]
    decided_by: [DEC-008]
---

# Review — Sprint 4

> Review execution: **isolated** (six sub-agents, launched in parallel, one report each).
> DA execution: **isolated** (fresh context; its [AI-INTEGRITY] findings are below).
> Findings were renumbered uniquely on merge: the six reviewers numbered independently
> (several reused 131+), so ids here run RVW-131.. sequentially. Where two perspectives
> reported the same issue, one entry carries both.

**Scope:** `git diff 96c0b17..HEAD -- src tests` — commits `61cc7c7` (TASK-004, match-text /
open-text answering) and `10fe1f8` (TASK-022, study-mode selection screen). 14 files, +973/−48.

## Summary

| Severity | Count |
|---|---|
| HIGH / CRITICAL | 0 |
| MEDIUM | 14 (9 standard + 5 [AI-INTEGRITY]) |
| LOW | 23 (18 standard + 5 [AI-INTEGRITY]) |
| **Total** | **37** |

Perspectives: code-reviewer, security-auditor (0 findings), requirements-analyst, architect,
test-strategist, ux-advocate, devil-advocate (5 MEDIUM + 5 LOW [AI-INTEGRITY]). **No HIGH finding;
no regression** (full suite green: 113 pytest, 26 node — every test that passed in sprint 3 still
passes).

The devil's advocate found **no hallucinated library/API/URL/i18n key** and **no CRITICAL** (no
claim marked Verified turned out false). Its findings are the *unverifiable-claim* class: two
report statements presented as test-verified are not actually asserted (RVW-158, RVW-159), and one
carried acceptance criterion contradicts the shipped behaviour (RVW-161).

## Fix pass — resolutions (14 MEDIUM)

`/gse:fix --severity MEDIUM` on branch `gse/sprint-04/fix/rvw-medium`; one commit per finding; full
suite after the pass **114 pytest / 41 node** (baseline 113 / 26). No HIGH finding remains.

| Finding | Fix | Commit |
|---|---|---|
| RVW-131 | reqs.md: REQ-007/008/006/103 traceability + matrix rebuilt (DES-007/008, TST-028..039) | `19e44f2` |
| RVW-132 | design.md: DES-007 "Reuses" + Inform-tier bullet corrected (tiles *echo* the styling via `.mode-*`) | `dca51ff` |
| RVW-133 | training.js: one shared `renderTextForm` helper | `6ddc3b8` |
| RVW-134 | tests/js/dom-stub.js + training.test.js: 6 DOM-harness tests | `23e6f08` |
| RVW-135 | session.js: DOM-free `solutionText`/`matchVerdict`/`assessmentFeedbackLabel` + tests | `a8f71b1` |
| RVW-136 | session.js: DOM-free `mergeQuestions`/`rendererFor` + tests | `8014516` |
| RVW-137 | style.css: `.training-actions button` uses `--accent-ink` (≈6.7:1) | `082dc4a` |
| RVW-138 | style.css: `.text-answer` border darkened to ≈3.03:1 | `a316d5e` |
| RVW-139 | training.js: `.solution-block` gets `role="status"` (announced) | `2175174` |
| RVW-158 | policy test: TST-037 focus/44px sub-tests point at the new contracts | `49239c7` |
| RVW-159 | policy test: active-tile contrast pair asserted (6.40:1) | `20ee96d` |
| RVW-160 | `.gse/status.yaml`: `consecutive_acceptances` reconciled via `counters.py` (stale flag cleared) | (state) |
| RVW-161 | training.js: topic sessions keep catalogue order; REQ-005 AC1 / REQ-006 AC5 / design amended; TST-038 pins it; **DEC-022** | `9811ca2` |
| RVW-163 | de.json/fr.json: match-text hint reworded (extra/leading/trailing spaces) | `6b15947` |

**Still open:** the 23 LOW findings (non-blocking; `review_findings_open` counts HIGH+MEDIUM only,
now 0). Notable residuals recorded in the fix pass: RVW-164 (`maxlength` magic number), RVW-165
(no session-reset affordance), RVW-166 (test-strategy `File:` line), and the E2E gap (TASK-010) —
the DOM harness asserts rendered DOM, not layout/real focus.

The new client logic is correctly guarded: diacritic-safe, non-backtracking normalisation; empty
answers rejected; answered questions re-render read-only; `{level}` validated before any `href`;
no new XSS/secret/injection surface; the design's accessibility findings (RVW-119..130) are
verified satisfied in code.

## MEDIUM findings

### RVW-131 [MEDIUM] — REQ-007 / REQ-008 traceability is stale in reqs.md
- **perspective:** requirements-analyst · **task:** TASK-004 / TASK-022 (doc)
- **location:** docs/sprints/sprint-04/reqs.md (REQ-007 `tested_by (—)`, REQ-008 `tested_by (—)`, matrix rows)
- **finding:** Both active REQs show no design and no tests, though design.md implements them and TST-028..037 validate them. REQ-006 omits TST-036; REQ-103 omits TST-037.
- **suggestion:** Rebuild the `Traces:` lines and the Traceability Matrix to list DES-007/DES-008 and TST-028..037.

### RVW-132 [MEDIUM] — DES-007 "Reuses" claim and the Inform-tier note are contradicted by the code
- **perspective:** architect · **task:** TASK-022
- **location:** design.md (DES-007 "Reuses", Inform-tier bullet 1) vs src/static/style.css + src/templates/modes.html
- **finding:** DES-007 says the tiles reuse the licence-level component/CSS, and the Inform-tier note repeats it; the build introduces a parallel `.mode-*` set that echoes the look. A recorded decision misrepresents what was built.
- **suggestion:** Either factor one shared tile component, or amend DES-007's "Reuses" field + the Inform-tier bullet to state "echoes the licence-level styling via dedicated `.mode-*` classes" with the reason.

### RVW-133 [MEDIUM] — Near-duplicate text-form renderers (DRY)
- **perspective:** code-reviewer · **task:** TASK-004
- **location:** src/static/training.js `renderMatchText` / `renderOpenText`
- **finding:** ~50 lines each, sharing almost all structure; only the element type, a few keys and the submit handler differ. Two copies invite drift.
- **suggestion:** Extract one `renderTextForm(question, answered, options)` helper keeping only the two submit callbacks and the answered-branch differences.

### RVW-134 [MEDIUM] — No automated coverage of the training.js DOM behaviour
- **perspective:** code-reviewer · **task:** TASK-004
- **location:** src/static/training.js (render/submit/reveal/assess paths) + load()
- **finding:** Tests cover the pure logic, the API shape and static policy scans; nothing exercises the DOM wiring (union fetch, per-type render, submit/reveal, revisit re-render, partial mark). E2E is deferred (TASK-010), so the gap is unbackstopped.
- **suggestion:** Add a lightweight DOM harness (jsdom / minimal document stub) or record a manual pass as evidence; at minimum link the untested path to TASK-010.

### RVW-135 [MEDIUM] — REQ-007 AC2/AC3/AC4 "solution exposed / revealed / shown as feedback" untested
- **perspective:** test-strategist (corroborated by requirements-analyst) · **task:** TASK-004
- **location:** tests/js/session.test.js; docs/sprints/sprint-04/test-strategy.md (TST-029/TST-030); src/static/training.js
- **finding:** TST-029/TST-030 scenarios name the solution reveal and the feedback display; the implementations assert only the pure helpers. Must-priority ACs, and no level covers the rendering.
- **suggestion:** Move the verdict/solution-text decision into the DOM-free session.js layer and unit-test it, or land the E2E layer (TASK-010), or record a justified coverage exception.

### RVW-136 [MEDIUM] — REQ-007 AC5 / REQ-006 AC1: type-union and per-type interaction unverified
- **perspective:** test-strategist (corroborated by requirements-analyst) · **task:** TASK-004 / TASK-022
- **location:** tests/integration/test_topic_training.py (TST-036) + src/static/training.js load()/renderQuestion
- **finding:** TST-036 verifies the API *serves* each type (a proxy). The client union of the three fetches and the type→renderer branch have no test; a dropped type or a mis-routed branch would fail nothing.
- **suggestion:** Move the list-merge and the type→renderer selection into session.js and add `node --test` cases, or cover with the deferred E2E.

### RVW-137 [MEDIUM] — Training-page primary buttons are 3.00:1 and now clash with the sprint-4 buttons
- **perspective:** ux-advocate · **task:** TASK-004 (with pool TASK-025)
- **location:** src/static/style.css `.training-actions button` (white on `--accent` = 3.00:1) vs the new `--accent-ink` submit buttons (6.71:1) on the same page
- **finding:** The main mcsa action fails WCAG AA (4.5:1) and one page now mixes two different primaries. Pre-existing app-wide (RVW-120 / TASK-025), but the same-page mismatch is introduced here.
- **suggestion:** Give `.training-actions button` the same `--accent-ink` fill, or ship TASK-025 before this page is delivered.

### RVW-138 [MEDIUM] — New text input / textarea boundary is 1.30:1 (WCAG 1.4.11 needs 3:1)
- **perspective:** ux-advocate · **task:** TASK-004
- **location:** src/static/style.css `.text-answer` (1px `--line` `#e2e2e2` on white)
- **finding:** The border is the field's only visual boundary at 1.30:1 — below the 3:1 UI-component threshold.
- **suggestion:** Darken the field border (~#949494) or add a ≥ 3:1 fill; same treatment for input and textarea.

### RVW-139 [MEDIUM] — Revealed solution is not announced to assistive tech; focus jumps away
- **perspective:** ux-advocate · **task:** TASK-004
- **location:** src/static/training.js `paintMatchResult`/`submitMatch`, `revealOpen`/`submitOpen`
- **finding:** Match-text announces only "❌ Falsch" and appends the solution outside a live region; open-text asks for self-assessment before the solution is heard. The learning payload of both types is silent to screen readers.
- **suggestion:** Put the solution in the live region (or `role="status"` on `.solution-block`) and announce it before moving focus.

## LOW findings

| ID | Perspective | Task | Finding / suggestion |
|---|---|---|---|
| RVW-140 | requirements-analyst | doc | REQ-007 under-states the normalisation (diacritic folding added via OQ-003/DES-008 is not in the capability/AC1). Align the text. |
| RVW-141 | requirements-analyst | doc | The Quality Coverage Matrix does not address REQ-007 nor the sprint-4 NFR surface (contrast/focus/aria/44px, bounded input). Add rows. |
| RVW-142 | requirements-analyst | doc | REQ-006 does not document the new **partial** sidebar status; extend AC3 or cross-reference REQ-007. |
| RVW-143 | architect | doc | The Shared State closing line asserts a "mode expressed by the route" that no route expresses (only Thementraining is active). Reword to the present. |
| RVW-144 | architect | doc | DES-008's change inventory is incomplete: app.py (`TRAINING_LABELS`) changed, `training.html` listed but unchanged. Amend DES-008. |
| RVW-145 | architect + code-reviewer | TASK-004 / 022 | Stale comments/docstrings: app.py header + `area_levels` docstring, training.html, session.js header. Update to the new routes/types. |
| RVW-146 | architect | TASK-022 | The topics/training back links jump to the licence list, skipping the new modes step. Point them to `/modes` or record the deliberate skip. |
| RVW-147 | architect + code-reviewer | TASK-004 | `recordResult` widens the public contract without enforcing the status enum; `recordAnswer` is now a legacy test-only shim. Clamp the enum and/or mark/migrate the shim. |
| RVW-148 | code-reviewer | TASK-022 | Dead CSS rule `.level-topics` left after levels.html dropped the direct topics link. Remove it. |
| RVW-149 | code-reviewer | TASK-004 | Heterogeneous `results[index]` shapes with inconsistent null-guarding between the two renderers. Add a discriminator or a shared accessor. |
| RVW-150 | code-reviewer + test-strategist | TASK-004 | The open-text textarea is unbounded while persisted in sessionStorage; a quota failure is swallowed silently. Add a generous `maxlength` and/or surface the failure once. |
| RVW-151 | code-reviewer + test-strategist | TASK-004 | A match-text question with an empty solution can never be answered correctly, and that path is unasserted. Decide the intent (skip / note) and pin it with a test. |
| RVW-152 | code-reviewer | TASK-022 | The five disabled tiles use `role="link" aria-disabled` on a non-focusable `<div>`; not reachable by keyboard. Add `tabindex="0"` or use the `<button disabled>` variant the design allows. |
| RVW-153 | test-strategist | TASK-004 | TST-031 asserts only `"image_url" in answer` (true for every answer) rather than the stated picture condition. Tighten or cross-reference TST-023. |
| RVW-154 | test-strategist | TASK-004 / 022 | TST-id traceability convention is inconsistent (JS in test names, Python mostly in section comments). Standardise so grep resolves per assertion. |
| RVW-155 | ux-advocate | TASK-004 | Open-text Next is hidden until self-assessment live, but shown immediately on reload. Show Next once submitted (assessment optional, re-selectable). |
| RVW-156 | ux-advocate | TASK-022 | The five inactive tiles lack the descriptor line the preview sketched (only the active tile has one). Add `modes.subtitle.<id>` for all six. |
| RVW-157 | ux-advocate | TASK-022 | Inert tiles give no touch feedback. Optionally acknowledge a tap neutrally, consistent with REQ-008 AC3. |

## AI Integrity Findings

_[AI-INTEGRITY] — devil's advocate pass (P16). DA execution: **isolated**. Fresh context, did not
inherit the standard review's findings (RVW-131..157 were left untouched)._

### RVW-158 [MEDIUM] [AI-INTEGRITY] — Two TST-037 policy tests were already green before the sprint
- **perspective:** devil-advocate · **task:** TASK-022 · **confidence:** Verified
- **location:** tests/policy/test_accessibility_policy.py:104-115; campaign-010-TASK-022.md:34
- **finding:** Campaign-010 presents TST-037 as validating the sprint-4 UI (`:focus-visible`, sidebar ≥ 44 px). Both sub-tests were already green on the pre-sprint commit — the global `:focus-visible` rule and `.sidebar-item { min-width:44px }` predate the sprint. So 2 of the 5 TST-037 tests could never have failed, and RVW-122's real requirement (a focus indicator **distinct from the current-question ring**) is enforced by no test. The ≥ 44 px assertion targets the training sidebar, not the new `.mode-tile`.
- **suggestion:** Point the focus test at the new rule/distinctness, and assert ≥ 44 px on `.mode-tile`.

### RVW-159 [MEDIUM] [AI-INTEGRITY] — A contrast value presented as "verified by the tests" is not asserted
- **perspective:** devil-advocate · **task:** TASK-022 · **confidence:** Verified
- **location:** campaign-010-TASK-022.md:36 vs tests/policy/test_accessibility_policy.py:92-101
- **finding:** The campaign states "Contrast verified numerically by the tests: … 6.40:1 active accent-ink." The only contrast test covers `--muted-ink` against the muted tile and the surface; it never touches the active tile (`--accent-ink`). The figure is arithmetically correct but the provenance "verified by the tests" is false.
- **suggestion:** Add the active-tile pair to the contrast test, or drop the "verified by the tests" wording. *(This is a misstatement in the agent's own report — corrected in FIX.)*

### RVW-160 [MEDIUM] [AI-INTEGRITY] — P16 acceptance counter out of sync (note only, 3f)
- **perspective:** devil-advocate · **task:** sprint-level · **confidence:** Verified
- **location:** .gse/status.yaml:36 (`consecutive_acceptances: 0`)
- **finding:** The user accepted the recommended option at every Gate this sprint (4 in a row, at the beginner threshold 3), but the counter was never incremented, so the pushback mechanism never fired. Confirmed by the coach's own note.
- **suggestion:** No action this pass (3f = note only). Reconcile via counters.py and keep the counter maintained at the next Gate sequence.

### RVW-161 [MEDIUM] [AI-INTEGRITY] — REQ-006 AC5 "in catalogue order" contradicts the shipped behaviour
- **perspective:** devil-advocate · **task:** TASK-004 / TASK-022 (doc) · **confidence:** Moderate → escalated to MEDIUM
- **location:** reqs.md:148 (AC5) vs design.md (Shared State, "shuffled once at session start") and training.js `orderSession`
- **finding:** REQ-006 AC5 says a topic session contains the union of the categories' questions "in catalogue order", but the client always shuffles the session. One of the two is wrong; sprint 4 changed neither, and no test pins the order (TST-036 compares sets).
- **suggestion:** Reconcile AC5 with the design — either drop "in catalogue order" or make topic sessions order-preserving.

### RVW-162 [LOW] [AI-INTEGRITY] — `role="link"` on a non-focusable `<div>` is an invalid disabled-widget pattern
- **perspective:** devil-advocate · **task:** TASK-022 · **confidence:** High
- **location:** modes.html:24-27; test_accessibility_policy.py:77-89
- **finding:** Extends RVW-152 with the invalid-ARIA/false-affordance angle: a `role="link"` element is expected to be focusable and activatable; here it is neither. The RVW-123 roadmap-discoverability claim is asserted but not verified by any test (the policy test scans template source only).
- **suggestion:** Replace with plain text + the pill (or a real `<button disabled>`), and drop the "exposed as disabled widgets" wording unless a test asserts an AT contract.

### RVW-163 [MEDIUM] [AI-INTEGRITY] — The match-text hint says "whitespace ignored", the comparison does not
- **perspective:** devil-advocate · **task:** TASK-004 · **confidence:** Verified
- **location:** src/i18n/de.json:52, fr.json:52 vs src/static/session.js:151-160
- **finding:** The hint states spaces are ignored; `normalizeText` only collapses runs and trims, so a single internal space is significant. A candidate following the on-screen instruction is penalised — the displayed guidance is factually wrong about the code.
- **suggestion:** Reword the hint (both languages): "ignored: case, hyphens, accents, and extra/leading/trailing spaces".

### RVW-164 [LOW] [AI-INTEGRITY] — `maxlength = 512` is an unvalidated magic number that silently truncates
- **perspective:** devil-advocate · **task:** TASK-004 · **confidence:** High
- **location:** src/static/training.js:345; design.md
- **finding:** 512 is asserted, not derived; the attribute silently truncates a longer paste, which is then compared — a candidate can be marked wrong by truncation with no feedback (distinct from RVW-150, the unbounded textarea).
- **suggestion:** Derive the bound from the catalogue data (or a documented margin) and add a test; optionally warn on truncation.

### RVW-165 [LOW] [AI-INTEGRITY] — No "new session" affordance; the persisted state is a one-way ratchet
- **perspective:** devil-advocate · **task:** TASK-004 / TASK-022 · **confidence:** High
- **location:** training.js (`storageKey`, `saveSession`/`showFinished`, `orderSession`)
- **finding:** (a) the storage key ignores the category set (correct in practice via the overlap check, but untested); (b) re-entering the same level restores the previous session with no restart control; (c) after finishing, a reload re-renders the last question instead of the finished state.
- **suggestion:** Add a reset affordance, include the category set in the storage key (and test the restore), and persist/restore the finished flag.

### RVW-166 [LOW] [AI-INTEGRITY] — Test-strategy cites a file that has no TST-037 assertion
- **perspective:** devil-advocate · **task:** TASK-022 (doc) · **confidence:** Verified
- **location:** test-strategy.md:119 ("File: … test_accessibility_policy.py, test_structure.py")
- **finding:** All five TST-037 assertions live in test_accessibility_policy.py; test_structure.py has none.
- **suggestion:** Correct the `File:` line to the single real file.

### RVW-167 [LOW] [AI-INTEGRITY] — Unstated invariant: an mcsa question without a `correct` answer crashes the renderer
- **perspective:** devil-advocate · **task:** TASK-004 · **confidence:** Verified (code path)
- **location:** training.js `paintResult` (called by the new `renderMcsaAnswers`); catalogue.py `_validate`
- **finding:** `session.evaluate` returns `correctIndex = -1` when no answer is marked correct; `paintResult` then reads `answers[-1]` → TypeError. The reader validates `qn`/`cat`/`L` but not "exactly one correct answer". Pre-existing, but the sprint's new re-render path widens the surface.
- **suggestion:** Guard `paintResult` against `correctIndex < 0`, and/or add the invariant to the reader's validation with a test.

## Regression

None. Full suite green after both tasks: **113 pytest / 26 node** (sprint-3 baseline 96 / 17). The deliberately-updated TST-010 assertion still checks the level link and the derived question count.

## Triage

HIGH or MEDIUM findings exist (14 MEDIUM) → both TASK-004 and TASK-022 move to `status: fixing`; `/gse:fix` is inserted before `/gse:deliver`.
`review_findings_open` = 14 (HIGH + MEDIUM unresolved).
