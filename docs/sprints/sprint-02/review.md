---
gse:
  type: review
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    implements: [TASK-012]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Review — Sprint 2

Review execution: isolated (7 perspectives on the sprint-2 diff `main...gse/sprint-02/integration`).
DA execution: isolated. Plus **3 findings reported by the user during their own test run** (S2-001, S2-005, S2-006).

## Summary

| Severity | Count | Resolved | Remaining |
|----------|-------|----------|-----------|
| CRITICAL | 0     | 0        | 0         |
| HIGH     | 3     | 3        | 0         |
| MEDIUM   | 11    | 11       | 0         |
| LOW      | 16    | 16       | 0         |
| **Total**| **30**| 30       | 0         |

**HIGH or MEDIUM findings exist → TASK-012 moves to `fixing`; `/gse:fix` is required before delivery.**

Perspectives: code-reviewer, security-auditor, requirements-analyst, architect, test-strategist (IMPL), ux-advocate, devil-advocate (P16) + user.

---

## HIGH

### S2-001 [HIGH] — The training feedback renders "undefined" (label key mismatch)
- severity: HIGH · perspective: user (test run) + code-reviewer pattern
- location: `src/app.py:122` (labels dict), `src/static/training.js` (`labels.correct`, `labels.wrong`, `labels.correct_answer`, `labels.question_word`, `labels.of_word`, `labels.finished`, `labels.error`)
- finding: the server builds `labels` keyed by the **full i18n keys** (`training.correct`, …) — `{key: t(key, lang) for key in TRAINING_LABELS}` — while the script reads **short** keys (`labels.correct`). Every label resolved from `labels` is therefore `undefined`: on a correct or wrong answer the feedback shows "✅ undefined" / "❌ undefined — undefined: …", and the progress line reads "undefined 1 undefined 447".
- suggestion: make the two sides agree — build the dict with the short keys (`{key.split(".")[-1]: t(key, lang) …}`) or read the full keys in the JS — and add a regression test that renders the page and checks the labels block keys.
- task: TASK-012
- status: fixed
- fixed_by_commit: 56c19ad (regression test 10dad44)

### S2-002 [HIGH] — REQ-005's acceptance criteria have no executing verification (and the coverage headline overstates it)
- severity: HIGH · perspective: test-strategist + devil-advocate (A01) + requirements-analyst
- location: `src/static/training.js` (shuffle, render, submit, next), `docs/sprints/sprint-02/test-reports/campaign-005-TASK-012.md`, `test-strategy.md` TST-021
- finding: REQ-005's four acceptance criteria (random order, shuffled answers, select→submit green/red + reveal, next) live **only** in `training.js`, which has **no test at all** (no JS harness). TST-019/020 test the API and the markup; TST-021 (the only browser test) is deferred (DEC-008). Yet the campaign headline reads "58 passed / 95 %" — Python-only — presenting REQ-005 as verified. The S2-001 defect is the direct proof of the gap.
- suggestion: extract the pure logic (`shuffle`, the chosen-vs-correct decision, next/finish) into importable functions and add `node --test` unit tests (Node is available); qualify the coverage headline as "Python coverage"; and/or record an explicit DEC accepting the client-behaviour gap against REQ-005's ACs.
- task: TASK-012
- status: fixed
- fixed_by_commit: c5c7a86 (session.js + node --test; doc comments)

### S2-003 [HIGH] — The "sibling types reuse the endpoint" contract is hollow; the payload drops `solution`
- severity: HIGH · perspective: architect + devil-advocate (A02)
- location: `src/app.py:132-175` (`questions_api`, `_question_payload`), `docs/sprints/sprint-02/design.md:127`, `.gse/decisions.md` DEC-012, `tests/integration/test_acceptance_r2.py`
- finding: the contract and DEC-012 claim the endpoint serves match-text / open-text by changing `type` ("TST-019 stays valid"). Non-mcsa questions carry **no `answers`**; their answer is in `solution`. `_question_payload` emits `answers: []` and never surfaces `solution`, so the endpoint cannot serve those types — and the test only asserts the question **numbers**, so it cannot catch the gap. A Gate-tier contract and a test encode a capability that does not exist.
- suggestion: either extend the payload with `solution` (+ the type) for non-mcsa types, or correct the contract/DEC/TST-019 to state the endpoint is mcsa-only for now and adjust the test accordingly.
- task: TASK-012
- status: fixed

## MEDIUM

### S2-004 [MEDIUM] — Submit/Next button text fails WCAG AA contrast (REQ-103)
- perspective: code-reviewer + ux-advocate · location: `src/static/style.css` `.training-actions button`
- finding: `#ffffff` text on `var(--accent)` `#6599cd` ≈ **3.0:1**, below the 4.5:1 required for normal text; REQ-103 requires ≥ 4.5:1. TST-018 only scans for the `--accent-ink` token, so it slips through.
- suggestion: use `var(--accent-ink)` (`#2f5e91`, white ≈ 6.7:1) as the button background or dark text; extend the accessibility policy test to cover control text.
- task: TASK-012 · status: fixed

### S2-005 [MEDIUM] — Switching FR/DE restarts the session (the question changes)
- perspective: user (test run) · location: `src/static/training.js` (`load` re-shuffles), `src/templates/base.html` (the language switch is a full-page link)
- finding: the language switch reloads the page; the client re-fetches and re-shuffles, so a different question appears and the session position is lost.
- suggestion: keep the session across a language switch — e.g. persist the session (question order + index) in `sessionStorage` keyed by level, or defer to R4's in-place switch; at minimum, document the limitation.
- task: TASK-012 · status: fixed

### S2-006 [MEDIUM] — `training.js` is undocumented
- perspective: user (source inspection) · location: `src/static/training.js`
- finding: the functions (`pick`, `shuffle`, `renderQuestion`, `submit`, `showFinished`, `next`, `load`) carry no doc comments (purpose, parameters, returns) — the same documentation requirement the user raised for the Python code (RVW-035), not yet applied to the JavaScript.
- suggestion: add concise doc comments to each function and a short file-header contract note.
- task: TASK-012 · status: fixed (documented in the S2-002 fix)

### S2-007 [MEDIUM] — `figure_url` stats the filesystem per question per request
- perspective: code-reviewer + architect · location: `src/app.py` (`_question_payload` → `catalogue.figure_url` → `figure_path` → `exists()`)
- finding: for each returned question the endpoint calls `Path.exists()`; a HAREC session does ~68 `stat()` calls per API request, repeated on each load — an N+1 I/O pattern; the async handler also does blocking I/O.
- suggestion: resolve and cache each question's figure URL once (next to the cached index), so the payload shaper does no I/O.
- task: TASK-012 · status: fixed

### S2-008 [MEDIUM] — Domain logic sits in the web layer; tests re-implement it
- perspective: architect + code-reviewer + test-strategist · location: `src/app.py:132-175`, `tests/integration/test_acceptance_r2.py`
- finding: the level/type filtering and the question→JSON projection are domain rules that reach into the raw catalogue schema, but they live in the router; `tests/.../test_acceptance_r2.py` re-implements the exact predicate to build its expected set, so a shared misreading (e.g. forgetting the level filter) would pass the test.
- suggestion: add a framework-free accessor to `src/catalogue.py` (e.g. `questions_for(level, type)`) and keep the router thin; break the test oracle's mirroring with an independent expectation (disjoint level sets or a spot-checked number).
- task: TASK-012 · status: fixed

### S2-009 [MEDIUM] — Traceability of REQ-005 not reconciled
- perspective: requirements-analyst + devil-advocate (A04) · location: `docs/sprints/sprint-02/reqs.md` (REQ-005 `Traces`, matrix row)
- finding: REQ-005's Traces line is `tested_by (—)` and its matrix row has empty Design/Tests cells, while the test-strategy maps REQ-005 → TST-019/020/021 and the campaign marks it pass. DELIVER's coverage check reads `reqs.md`, so a `must` REQ may be flagged uncovered.
- suggestion: set `tested_by (TST-019, TST-020, TST-022 — TST-021 deferred)` and fill the matrix Design cell (`DES-005`, `DEC-012`).
- task: TASK-012 · status: fixed

### S2-010 [MEDIUM] — Keyboard focus lost after "Next"; the end-of-session is not announced
- perspective: code-reviewer + ux-advocate · location: `src/static/training.js` (`next`, `renderQuestion`, `showFinished`), `training.html`
- finding: after Next, `renderQuestion()` hides the focused Next button → focus falls to `<body>`, so a keyboard user must Tab through the header each question; `showFinished()` writes into a non-live region while the live regions are cleared, so a screen reader gets no "session finished" announcement.
- suggestion: move focus to the new question (heading with `tabindex="-1"` or the answers container) after render, and put the finished message in the live region.
- task: TASK-012 · status: fixed

### S2-011 [MEDIUM] — Fetch failure is silent and offers no recovery; an empty level is reported as "all answered"
- perspective: ux-advocate · location: `src/static/training.js` (`load` `.catch`, empty branch → `showFinished`)
- finding: on a fetch/API failure the error text is written to a non-live element (`#training-status` has no `role`/`aria-live`) with no retry control; and `if (!questions.length) showFinished()` reuses the end-of-session message, so a level with no mcsa questions falsely reports "Alle Fragen beantwortet.".
- suggestion: make the error region live with a Retry button, and add a distinct empty-state message (`training.empty`).
- task: TASK-012 · status: fixed

### S2-012 [MEDIUM] — Per-row correct/wrong is colour-only (contradicts the preview claim)
- perspective: ux-advocate + devil-advocate (A03) · location: `src/static/training.js` `submit`, `src/static/style.css` `.answer-row.correct/.wrong`
- finding: after submit the only per-row signal is a background colour; the preview promised a per-row ✅/❌ label ("not colour-only"). The overall result line carries text, but *which* row is the correct one is conveyed by hue alone — the deuteranopia/protanopia failure case.
- suggestion: add a non-colour cue per row (a ✓/✗ prefix or an `aria-label`), or soften the preview claim.
- task: TASK-012 · status: fixed

### S2-013 [MEDIUM] — REQ-005's capability text contradicts AC3
- perspective: requirements-analyst · location: `docs/sprints/sprint-02/reqs.md` REQ-005 (Capability vs AC3)
- finding: the Capability says "choosing an answer gives an **immediate** result", AC3 (and the code) say "select an answer **and submit it**". The Capability sentence was left stale when AC3 was reworded.
- suggestion: reword the Capability to "selects an answer and submits it to get the result".
- task: TASK-012 · status: fixed

### S2-014 [MEDIUM] — Carried overview drift
- perspective: architect · location: `docs/sprints/sprint-02/design.md` (Shared State `selected_level`, Component Diagram)
- finding: the `selected_level` Shared-State row still lists scope `PageRoutes, CatalogueAPI` (the QuestionsAPI / client JS now also consume it via the query parameter, not a path segment), and the Component Diagram omits the documented `type` parameter.
- suggestion: update the row and the diagram to match the contract.
- task: TASK-012 · status: fixed

## LOW

- **S2-015** [LOW] No security response headers (CSP / nosniff / frame-options): `src/app.py` — add a small header middleware. *(security-auditor)* — status: fixed
- **S2-016** [LOW] `type` query parameter not validated against an allow-list (no exploit, hygiene): `src/app.py` — validate against `{mcsa, match-text, open-text}` (or document the empty-list degradation). *(security-auditor, architect, code-reviewer)* — status: fixed (unknown type → 404)
- **S2-017** [LOW] No rate limiting on the public questions endpoint — hardening note only. — status: accepted (public ILR data; endpoint is cheap — no action)
- **S2-018** [LOW] `role="status"` + `aria-live="assertive"` is contradictory: `training.html` — use `role="status"` alone or `role="alert"`. — status: fixed
- **S2-019** [LOW] Question figures use `alt=""` although a figure can carry needed information: `training.js`. — status: fixed
- **S2-020** [LOW] `type` parameter shadows the Python builtin; no `<noscript>` fallback on the page. — status: fixed
- **S2-021** [LOW] Dead i18n keys `training.placeholder`, `training.sidebar` still in `fr.json`/`de.json` but unused. — status: fixed
- **S2-022** [LOW] Fetch error discards the failure detail (no `console.error`) — undiagnosable. — status: fixed
- **S2-023** [LOW] TST-020 asserts markup strings only (smoke); strengthen by asserting the labels JSON parses with the expected keys. — status: fixed
- **S2-024** [LOW] API edge cases not pinned: unknown `type`, `type=match-text`, missing `level` (422). — status: fixed
- **S2-025** [LOW] Campaign coverage metric not labelled "Python-only" (needs no code change once S2-002 is addressed). — status: fixed
- **S2-026** [LOW] `Excluded alternative:` line absent from the sprint-2 Gate DECs (DEC-010/011/012) — P8 anti-framing. — status: fixed
- **S2-027** [LOW] The sprint-2 planning commits sit on `main` before DELIVER (record-only files, sanctioned by the protect-main hook) — confirm the intended branch model. — status: fixed
- **S2-028** [LOW] `figure_url` boundary (question with no figure) not asserted in the API tests. — status: fixed
- **S2-029** [LOW] `pathlib.Path.exists()` per request also blocks the event loop in the async handler (subset of S2-007). — status: fixed
- **S2-030** [LOW] Component Diagram omits the `type` parameter (subset of S2-014). — status: fixed

---

## AI Integrity Findings (Devil's Advocate, P16)

The three HIGH findings carry `[AI-INTEGRITY]` weight: the sprint's headline evidence ("58 passed / 95 %") does not exercise the sprint's core behaviour (A01/S2-002), the endpoint contract claims a capability that does not exist (A02/S2-003), and the user's own test exposed an undefined-label defect the suite could not catch (S2-001). The DA additionally verified as *true*: `training.js` exists and implements the described flow; the 58/19/30/9 test counts; the claimed change-set; the test-files-unchanged claim; and the installed library versions. No "Verified-but-wrong" (CRITICAL) escalation was emitted.
