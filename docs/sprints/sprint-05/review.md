---
gse:
  type: review
  sprint: 5
  branch: gse/sprint-05/integration
  traces:
    implements: [TASK-006]
    decides: []
  status: fixed
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Review — Sprint 5

Review execution: **isolated** (7 perspectives: code-reviewer, security-auditor, requirements-analyst,
architect, test-strategist, ux-advocate + devil-advocate — each in a fresh context).
DA execution: **isolated**.
Reviewed: **TASK-006** — R4 (progress persistence + runtime FR/DE switch), diff
`main...gse/sprint-05/integration` (`src/`, `tests/`).

## Summary

| Severity | Count (merged) | Raw reports |
|----------|---------------|-------------|
| CRITICAL | 0 | — |
| HIGH | **0** | — |
| MEDIUM | **11** | 17 (6 merged duplicates) |
| LOW | **30** | 33 |
| **Total** | **41** | |

**HIGH or MEDIUM findings exist → TASK-006 moves to `fixing`; `/gse:fix` is required before delivery.**

Regression scan: **clean** — 124 pytest / 66 node green vs the sprint-4 baseline 114 / 41; the two
updated pre-existing tests are justified (page contract changed).

## Fix Pass — sprint 5 (`gse/sprint-05/fix/rvw-all`)

All **41** findings are **fixed** (0 HIGH · 11 MEDIUM · 30 LOW). Regression-first: commit
`0bd813a` adds the tests (16 node / 4 pytest red), `e86a709` lands the code, `2def17b` the
doc/consistency updates. Final suite: **126 pytest / 83 node, all green**.

| Findings | Status | fixed_by_commit |
|----------|--------|-----------------|
| RVW-202 (=321), 203 (=300, 322), 204 (=260, 325), 205 (=303, 326), 206, 207, 208, 209, 210, 211 (=242, 262, 323), 212 (=302), 213, 214, 216, 217, 218, 219, 220, 221, 261, 267 (=329), 281 (=215), 301, 324, 330, 332 | fixed | `e86a709` |
| RVW-241 (=280, 327), 243, 244 (=282, 328), 283, 284, 285 | fixed | `0bd813a` |
| RVW-245, 246, 263, 264, 265, 266, 305 (accepted — optional undo, see DES-009), 320 | fixed | `2def17b` |

## HIGH

_None._ No security HIGH; the safe-render invariant holds (no HTML sink anywhere in `src/`), the
untrusted `localStorage` record is validated, `reset` is a single scoped `removeItem`, and DEC-023's
RVW-116 tripwire is confirmed **not tripped** (browser-local only, nothing transmitted).

## MEDIUM

### RVW-202 [MEDIUM] — mcsa `last_answer` is a shuffled display position, not a stable answer identity
- perspectives: code-reviewer, requirements-analyst, devil-advocate (RVW-202 = RVW-240 = RVW-321)
- location: `src/static/training.js:799-806`, `src/static/progress.js:137-150`
- finding: `chosenIndex` is the position in the **shuffled** `question.answers` (the permutation lives only in `sessionStorage`); once the session is gone the stored position no longer identifies the chosen option. REQ-009 wants the record to feed the statistics, so an unstable identity undermines it. Currently write-only (no read path), so no live defect.
- suggestion: persist the answer's **catalogue** index (map back through `answerOrders[qn]`), and add an app-level test (TST-041 currently feeds a hand-supplied value).
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-203 [MEDIUM] — reset dialog claims `aria-modal="true"` but has no focus trap
- perspectives: code-reviewer, ux-advocate, devil-advocate (RVW-203 = RVW-300 = RVW-322)
- location: `src/templates/training.html:46-55`, `src/static/training.js:936-940`
- finding: focus-cancel, Escape and return-focus are implemented, but Tab can leave the panel into the page behind, and the background is not `inert`/`aria-hidden`. `preview.md` RVW-194 explicitly required "trap Tab". Untested (the DOM stub does not model focus).
- suggestion: trap Tab within the panel and/or set `inert` on the background; add a harness assertion.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-204 [MEDIUM] — restored sidebar uses "ever correct", diverging from the last-verdict rule (partial lost)
- perspectives: code-reviewer, architect, devil-advocate (RVW-204 = RVW-260 = RVW-325)
- location: `src/static/training.js:178-188`
- finding: `seedStatusesFromProgress` maps `correct > 0 → "correct"`, while the live sidebar shows the **last** verdict (REQ-006 AC3/AC4). A question answered wrong after an earlier correct is red in-tab but green after reload; an open-text "partial" (`correct: 0`) is restored as "wrong". Also, seeded questions render as interactive/blank while the sidebar shows them answered (re-answerable → inflates `attempts`).
- suggestion: persist/derive the last outcome (`last_status`), seed from it, mark seeded questions answered; align DES-009/Data-Model wording.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-205 [MEDIUM] — the in-place switch does not propagate the language beyond the training page
- perspectives: code-reviewer, ux-advocate, devil-advocate (RVW-205 = RVW-303 = RVW-326)
- location: `src/templates/training.html:74-77`, `src/templates/base.html:11,16,17`
- finding: after switching to FR in place, the URL still reads `?lang=de`; the header/footer links (server-rendered) revert to German on the next navigation, and the header nav labels are not re-rendered in place. REQ-010 AC4 (reload) holds; cross-page coherence does not.
- suggestion: reflect the runtime language in the links/URL (`history.replaceState`) or scope REQ-010 AC1 wording to the training content explicitly.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-206 [MEDIUM] — open-text `attempts`/`correct` are inflated by self-assessment changes
- perspective: code-reviewer (RVW-206)
- location: `src/static/training.js:723-735`
- finding: `assessOpen` records one attempt on **every** assessment change (correct→partial→correct = 3 attempts), whereas mcsa/match-text count one attempt per submission; an unassessed open-text answer is not counted at all. "How often" (REQ-009) means different things per type.
- suggestion: record the attempt once at submit; update only the outcome on re-assessment.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-207 [MEDIUM] — an unsubmitted typed answer is discarded by a language switch
- perspective: code-reviewer (RVW-207)
- location: `src/static/training.js:491-547`, `:358-362`
- finding: mcsa preserves an unsubmitted selection on switch (`keepSelection`); match-text/open-text restore the field only from `recorded.answer`, so switching mid-typing wipes the typed text.
- suggestion: carry the current field value into the re-render (like `keepSelection` for radios).
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-241 [MEDIUM] — the solution re-render on switch is not verified (REQ-010 AC1)
- perspectives: requirements-analyst, test-strategist, devil-advocate (RVW-241 = RVW-280 = RVW-327)
- location: `tests/js/training.test.js:424-443` (TST-046)
- finding: AC1 requires labels, question, answers **and solution** to change; TST-046 only switches on an mcsa question (no solution shown) and its name omits "solution". A regression in the answered re-render path would go undetected.
- suggestion: add a case that reveals a match-text/open-text solution, switches FR⇄DE, and asserts the solution text changed (no re-fetch).
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-281 [MEDIUM] — the i18n completeness test cannot detect a missing translation
- perspectives: test-strategist, code-reviewer (RVW-281 = RVW-215)
- location: `tests/integration/test_acceptance_r4.py:99-116`
- finding: `t(key, lang) != key` passes even for a missing FR key because `t()` falls back to DE; several keys are not protected; `training.lang_changed` is missing from the list.
- suggestion: assert resource membership directly (`key in resources[lang]`); add the missing key.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-320 [MEDIUM] — Scope Reconciliation omits the dirty working tree
- perspective: devil-advocate (RVW-320, `[AI-INTEGRITY]`)
- location: `docs/sprints/sprint-05/test-reports/campaign-011-TASK-006.md:50-57`
- finding: the report says "no `data/`, no `.gitignore` change — aligned", true only for the committed range; the working tree carries uncommitted `.gitignore` (adds `preview/`) and 40 `data/**/*.svg` edits plus two untracked scratch notes. A wholesale `git add -A` at DELIVER would sweep them into the sprint. (These are the parallel illustrator's deliberate work; they must stay out of the sprint-5 delivery.)
- suggestion: re-scope the reconciliation to the working tree and keep the parallel work out of the delivery.
- **status:** fixed
- **fixed_by_commit:** `2def17b`

### RVW-332 [MEDIUM] — re-answering a question requires the reset, which discards the statistics (user-reported)
- perspective: user (manual test) — root cause confirmed by the orchestrator
- location: `src/static/training.js:128-171` (`orderSession` restore), `:358-364` (`renderQuestion` answered), `:876-889` (`confirmReset`)
- finding: after answering a question and re-entering the training session (same tab), the session is fully restored from `sessionStorage` (`training-session:<level>` → order / statuses / results), so `renderQuestion` treats the question as answered and re-renders it read-only with the previous choice shown. There is **no** affordance to start a fresh session: the only "clear" path is the reset control, whose `confirmReset` wipes both the in-tab session **and** the persisted progress — so re-practising costs the statistics.
- suggestion: add a "new session / practise again" affordance that clears only the `sessionStorage` session (not the `progress:<area>` record), so questions become answerable again while the statistics are kept; or scope the session restore to a reload only (a fresh entry from the topic page starts a new session).
- **status:** fixed
- **fixed_by_commit:** `e86a709`

### RVW-301 [MEDIUM] — after confirming reset, focus returns to a control that has just been disabled
- perspective: ux-advocate (RVW-301)
- location: `src/static/training.js:876-889`
- finding: `confirmReset` disables the reset button (summary now 0) then calls `resetBtn.focus()` — a no-op on a disabled button; focus falls to the document body (finished/empty path) or to the heading.
- suggestion: restore focus to a still-focusable target (heading / summary) when the trigger is disabled.
- **status:** fixed
- **fixed_by_commit:** `e86a709`

## LOW

_30 findings; the notable ones grouped (ids from the raw reports)._

| IDs | Perspective | Finding | Suggestion |
|-----|-------------|---------|------------|
| RVW-208 | code | the area record is re-parsed 3–4× per answer | pass the record/aggregate from `record()` |
| RVW-209 | code | `area_input` snake_case in camelCase code | rename `openInput` |
| RVW-210 | code | global `isFinite` | `Number.isFinite` |
| RVW-211 = RVW-262 = RVW-242 = RVW-323 | code/arch/reqs/DA | `session.switchLanguage` is dead code (tested, never called) | wire it in or remove it + its test |
| RVW-212 = RVW-302 | code/ux | the language switch steals focus to the heading | keep focus on the switch |
| RVW-213 | code | dialog title re-queried each render | cache it |
| RVW-214 | code | duplicated label-fallback / rate-guard logic | extract a helper |
| RVW-216 | code | redundant `role="status"` + `aria-live` | keep one |
| RVW-217 | code | `area = "amateurfunk"` magic string in the route | derive from `EXAM_AREAS` |
| RVW-218 | code | "— %" empty-state rate | drop the segment when `answered == 0` |
| RVW-219 | code | reset on a finished session leaves the end-state message stale | reset `endedKind`/feedback |
| RVW-220 | security | `__proto__` key in the untrusted record can set the parsed map's prototype | `Object.create(null)` + skip reserved keys |
| RVW-221 | security | open-text textarea has no length bound (match-text is capped) | bound the textarea / truncate on record |
| RVW-243 | reqs | pytest tests named `tst_049_*` actually verify label embedding, not AC4 | rename to the DES-010/RVW-189 test they are |
| RVW-244 = RVW-282 = RVW-328 | reqs/test/DA | policy tests assert trivially-true substrings | assert the real invariant; broaden the sink scan |
| RVW-245 | reqs | REQ-010 AC1 wording broader than the delivered behaviour | narrow AC1 to the training content |
| RVW-246 | reqs | campaign reconciliation omits `.gse/plan.yaml` | add it |
| RVW-261 | arch | `progress.js` exports `key`/`VERSION` beyond the contract | drop or document |
| RVW-263 | arch | DES Files omit `app.py` + i18n; session.js additions unnamed | update DES-009/010 |
| RVW-264 | arch | "the one shared-state mutation" is inaccurate (`training-lang` too) | rephrase |
| RVW-265 | arch | carried Component Diagram/Overview not updated for client modules | add them |
| RVW-266 | arch | training route's client contract undocumented | add the interface entry |
| RVW-267 = RVW-329 | arch/DA | dead `data-area-label`; test stub sources `lang_group` from a different key | drop the attribute; align the stub |
| RVW-283 | test | partial open-text status not covered after reload | add a test |
| RVW-284 | test | REQ-009 AC3 "all licence levels" not directly tested | add a two-level reset test |
| RVW-285 | test | untrusted-shape branches of `sanitize()` untested | table-driven test |
| RVW-304 | ux | dialog not associated with its consequence text | `aria-describedby` |
| RVW-305 | ux | irreversible reset has no recovery path (RVW-197 optional) | optional undo, or accept |
| RVW-324 | DA | concurrent tabs: read-modify-write loses updates | document the single-tab assumption |
| RVW-330 | DA | FR pluralisation "1 répondues" | neutral phrasing or plural handling |

## AI Integrity Findings

_Devil's advocate (P16), isolated. `[AI-INTEGRITY]`._

- **RVW-320 [MEDIUM]** — see above (the Scope Reconciliation over-claimed "aligned").
- **RVW-321 [MEDIUM]** — see RVW-202 (persisted answer identity).
- **RVW-322 [MEDIUM]** — see RVW-203 (aria-modal without a focus trap).
- **RVW-323–330 [LOW]** — dead code / weak-evidence / edge-case items (see the LOW table).
- **RVW-331 [INFO]** — claims that were independently re-verified and **hold**: test counts (114→124, 41→66); no HTML sink in `src/`; DEC-023 tripwire not tripped; tests are not tautological; contrast/44 px baseline met; `sanitize()`/`summary()` guards correct. Recorded so they are not re-litigated.

_All `[AI-INTEGRITY]` findings (RVW-320…330) are **fixed** in this pass — see the Fix Pass table, the
MEDIUM sections and the LOW table. RVW-320 (over-claimed Scope Reconciliation) is corrected in
`campaign-011-TASK-006.md`; RVW-321/322 restate the answer-identity and focus-trap fixes._

## P16 — Passive Acceptance

`consecutive_acceptances` = 4 at the time of this review (Plan, REQS, DESIGN, PREVIEW Gate acceptances
this sprint, no modifications). This is at/above the beginner threshold (3) — a pushback checkpoint
was already surfaced to the user (the "let the review challenge a decision" nudge). `pushback_dismissed` = 0.

## Verdict

TASK-006 is **substantively sound** (no HIGH; the persistence module is strong; the security posture
holds), but **10 MEDIUM findings** — concentrated in the wiring layer (answer identity, dialog focus,
restored-status fidelity, cross-page language, open-text accounting) and in test strength — must be
triaged before delivery. → TASK-006 → `fixing`; `/gse:fix` recommended (`--severity HIGH` narrows to
none; the MEDIUMs need a fix pass).
