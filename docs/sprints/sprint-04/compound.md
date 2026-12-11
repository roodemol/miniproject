---
gse:
  type: compound
  sprint: 4
  branch: main
  traces:
    derives_from: [PLN-004, RVW-158, RVW-161]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Capitalization — Sprint 4

> **Alignment report:** [alignment.md](alignment.md) — requirements ↔ tests check and next-sprint carry-over, written by `/gse:compound` Step 4.5 — Sprint Consolidation.

## Axe 1: Project Capitalization

_What was learned during this sprint that improves future production._

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| ATDD maintained for both tasks (TCP-009: 9 new JS tests red first; TCP-010: 8 failed / 7 passed before implementation) | the acceptance criteria became the review oracle; no task shipped without a failing-first test | yes |
| A DOM-free decision layer (`session.js`) + a minimal `document` harness (`tests/js/dom-stub.js`) stood in for the still-deferred E2E layer | closed the client-wiring coverage gap without Playwright (TST-038/039); the review's DOM gap (RVW-134/135/136) became tested | yes |
| FIX closed all 14 MEDIUM findings in one pass (13 commits, `gse/sprint-04/fix/rvw-medium`) | no MEDIUM carried past the sprint; suite 114 pytest / 41 node green (baseline 113 / 26) | yes |
| The devil's advocate caught the *unverifiable-claim* class (RVW-158/159) and an AC-vs-code contradiction (RVW-161) | claims presented as "test-verified" were corrected; a carried requirement was reconciled with the shipped behaviour (DEC-022) | yes |
| Security pass clean (0 code findings); the client-declared-correctness risk (RVW-116) recorded with an explicit tripwire | no new auth, secret or injection surface this sprint | yes |
| REQS caught the **first HIGH-severity issue before any code** (requirements-analyst, RVW-101) | detection moved left — the direction the sprint-promotion advisory had called for | yes |

### What Could Be Improved

| Item | Root Cause | Action |
|------|-----------|--------|
| Sprint ran **6/3 points** — second consecutive over-cap sprint after sprint 3's 8/3 | user-chosen scope (TASK-004 + TASK-022) accepted via DEC-019 | return to the 3-point shape; keep the sprint-3 proposal (budget re-gate for post-PLAN additions) open |
| REQ-003's About rework was written at REQS although it belongs to pool TASK-019 | no REQS-closure guard that a new/changed REQ traces to an **in-sprint** TASK | caught one activity later by DESIGN and rolled back cleanly; add the guard (see Axe 2) |
| 23 LOW findings left open | the fix pass was scoped to HIGH/MEDIUM; LOW deferred by choice | summarised as technical debt below; address incrementally |
| Declared E2E 25% stays structurally unbacked (0 E2E tests) | TASK-010 deferred for the 4th sprint; the strategy-review auto-triggers did not fire | schedule TASK-010; re-state E2E as "deferred — pending TASK-010" |
| The match-text on-screen hint contradicted the code (RVW-163); two policy tests that were green before the sprint were presented as sprint-4 validation (RVW-158) | displayed guidance and report claims were not re-checked against the behaviour they describe | add a claim-provenance review reflex (see Axe 2) |
| The carried design/requirements drifted from the code between closures (RVW-143/144, RVW-161) | the six carried overview sections and the AC text are updated "in place" but not re-read against the shipped code | reconcile the carried overview at closure |

### Patterns Discovered

_Reusable patterns, techniques, or approaches worth remembering._

1. **DOM-free decision extraction + minimal DOM harness** — pull the answer-type decisions (solution text, match verdict, feedback label, list merge, `rendererFor`) into `session.js` and assert the DOM wiring against a `document` stub. Apply whenever client behaviour carries acceptance criteria and no E2E layer exists (RVW-134/135/136 → TST-038/039).
2. **One shared text-form renderer** — a single `renderTextForm(question, answered, options)` with only the submit callback differing replaced two near-duplicate renderers and removes a drift surface (RVW-133).
3. **Contrast as test tokens** — dedicated tokens (`--muted-ink`, `--tile-muted-bg`, `--accent-ink`) turn a contrast target into a policy-testable assertion instead of an arithmetic claim (RVW-137/138, TST-037).
4. **Genuinely inert disabled widgets** — non-anchor elements (no `href`) plus `aria-disabled` and a visible "coming soon" label, so a "not yet built" tile is inert rather than merely styled inert (DES-007, RVW-118).
5. **Single normalisation function** — one pure, linear/non-backtracking `normalizeText` (NFD + strip combining marks, lower-case, collapse whitespace, drop hyphens) shared on both sides of the comparison (OQ-003, RVW-117).
6. **One ordering decision point** — `orderSession` is the single place a mode's question order is chosen; topic training keeps catalogue order, and the future random mode owns shuffling (DEC-022).

### Best Practices Confirmed

1. **Adversarial review as claim provenance (P16)** — the devil's advocate's "unverifiable-claim" class (RVW-158/159) is the check that a green test is not presented as more than it proves; it returned 5 MEDIUM + 5 LOW with **no CRITICAL** and **no hallucinated** library/API/URL/i18n reference.
2. **ATDD as the review oracle** — failing-first tests became the oracle the review verified against.
3. **Gated over-budget acceptance with a recorded DEC** — DEC-019 keeps 6/3 visible in the ledger and the health dashboard rather than skipping the budget silently.
4. **Independent-oracle testing** — comparing the served data to the raw catalogue continues to protect against format drift.
5. **Client logic in a DOM-free module** — keeps `node --test` viable and gives the review testable units to assess.

### Technical Debt

_The 23 open LOW findings are the sprint's debt; they are grouped by class, not listed individually_
_(full text in `review.md`, "LOW findings"). They are non-blocking (`review_findings_open` = 0,_
_which counts HIGH+MEDIUM only)._

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| **Robustness / edge cases** (RVW-150 unbounded textarea + swallowed quota fail; RVW-151 empty-solution match-text unasserted; RVW-164 `maxlength=512` magic number; RVW-165 no session-reset (one-way ratchet); RVW-167 mcsa-without-`correct` crashes `paintResult`) | latent client defects on rare input paths | address incrementally; each is a small task |
| **Docs / requirements drift** (RVW-140 normalisation under-stated; RVW-141/142 quality-matrix rows; RVW-143 Shared-State wording; RVW-144 DES-008 inventory) | artefacts less accurate than the code | normalise at the next REQS/DESIGN touch |
| **Test / claim honesty** (RVW-153 weak picture assertion; RVW-154 TST-id convention; RVW-166 stale `File:` line; RVW-158 focus-distinctness still untested; the E2E gap) | coverage claims partially unbacked | tighten assertions; land TASK-010 |
| **Accessibility / UX residuals** (RVW-152/162 invalid `role="link"` on a `<div>`; RVW-147 `recordResult` enum unclamped; RVW-148 dead `.level-topics` CSS; RVW-146 topics back-link skips the modes step; RVW-155/156/157 tile subtitle / touch feedback / Next visibility) | minor UX/a11y rough edges | group into a small cleanup task |
| **E2E browser layer absent** (TASK-010, DEC-008) | page-level rendering not tested in CI; the DOM harness asserts rendered DOM, not layout or real focus | land the Playwright layer (TASK-010) |
| **Container test unverified** (TASK-009, DEC-009) | the ARM64 / 512 MB footprint target is still unproven | run on a Docker-capable host |
| **No dependency lockfile** (TASK-011) | transitive dependencies can move under the pinned set | add a constraints/lock file |
| **Accepted risk RVW-116** — answer key delivered to the client, correctness client-declared | results stay non-authoritative | tripwire: withhold the key and score server-side if persistence/sharing is ever introduced |
| **Catalogue data gap** — open-text `qn 482` has no solution in either language | the UI shows "Lösung: —" instead of fabricating one | external data fix (© ILR) |
| **About rework not shipped** (TASK-019, REQ-003) | the About page still shows the pre-sprint content | do it in the sprint that plans TASK-019 |

### Learning Notes Generated

_Proposed only — no `docs/learning/` entry is written this sprint (see Axe 3 for the P14 proposal)._

| Note | Topic | Trigger |
|------|-------|---------|
| (proposed) Claim provenance — "verified by the tests" must name the test that fails if the behaviour regresses | Testing & verification | RVW-158/159 — two campaign statements presented as test-verified were not asserted by any test |
| (proposed) One source of truth for a comparison rule — a displayed hint and the code must share the same normalisation | AI-assisted development | RVW-163 — the match-text hint said "spaces ignored" while the code kept a single internal space significant |

## Axe 2: Methodology Capitalization

_What worked and what did not in the GSE-One methodology itself this sprint._

### Observations Gathered

| Observation | Source (RVW-/DEC-/activity/conversation) | Theme | Severity |
|-------------|------------------------------------------|-------|----------|
| Campaign-010 presented two TST-037 policy sub-tests as validating the sprint-4 UI, but both were green **before** the sprint (pre-existing global `:focus-visible` and 44 px CSS) — 2 of 5 could never have failed | RVW-158 (DA, [AI-INTEGRITY]); `campaign-010` | claim provenance | MEDIUM |
| Campaign-010 stated a contrast value "verified numerically by the tests" although no test touches the active-tile pair | RVW-159 (DA, [AI-INTEGRITY]) | claim provenance | MEDIUM |
| REQ-006 AC5 ("in catalogue order") contradicted the shipped shuffle; found only by the devil's advocate, resolved by DEC-022 | RVW-161 (DA); DEC-022 | carried-artefact drift | MEDIUM |
| The match-text on-screen hint said spaces are ignored while the code kept a single internal space significant | RVW-163 (DA, [AI-INTEGRITY]) | claim/artefact integrity | MEDIUM |
| The P16 acceptance counter read 0 while the user accepted 4 Gates in a row (at the beginner threshold 3); pushback never fired | RVW-160 (DA); coach engagement_pattern at REQS | counter/engagement maintenance | MEDIUM |
| REQS wrote the REQ-003 About rework although it belongs to pool TASK-019; caught one activity later by DESIGN's scope analysis and rolled back | coach process_deviation at DESIGN closure; `activity_history` | scope-trace guard at REQS | MEDIUM |
| The declared E2E 25% is structurally unbacked (0 E2E tests); the strategy-review auto-triggers did not fire, so the drift would stay silent | coach quality_trends at TESTS closure | deferred test layer / declared-vs-actual pyramid | MEDIUM |
| In all three sprints the campaign was green before review, yet review found HIGH-severity defects every time (1→3→1); the recurring HIGHs sit in the client/interaction layer (96 Python vs 17 JS) | coach quality_trends at sprint promotion; `plan-summary` 01-03 | client-layer verification | MEDIUM |
| Sprint 4 consumed 6/3 points — the second consecutive over-cap sprint (sprint 3 was 8/3) | DEC-019; `plan.yaml.budget` | budget discipline | MEDIUM |
| Sprint 3's improvement proposal — "require a short budget Gate for any post-PLAN addition when over cap" — recurs; the E2E deferral recurs for a 4th sprint | `methodology-feedback.md` (sprint 3); TASK-010/DEC-008 | recurring unimplemented proposals | MEDIUM |
| Calibration: the beginner pushback threshold (3) has never triggered across sprints 1-4; `sprint_velocity` is consistently over-cap; `fix_rounds` = 1 each sprint with zero devil-advocate root-cause escalation | `plan-summary.md` 01-04 `## Outcome Metrics`; `status.yaml` counters | calibration | LOW |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|---------------------|-----------------|----------------------|----------------------|
| **1. Report & artefact claim integrity** (obs 1-4) | The devil's advocate found the entire class and FIX corrected it; DEC-022 reconciled the requirement with the code; the sprint-start REQS pass caught the first HIGH before any code | A green test/coverage number can be read as verifying behaviour it never exercises ("verified by the tests" with no asserting test); carried artefacts (REQ AC text, design overview) drift from the shipped code between closures | a claim-provenance check (every "verified by test X" maps to a test that fails if the behaviour regresses); automatic REQ/design reconciliation against the code at closure | Add a "claim provenance" item to the DA perspective: flag any report/artefact statement that names a test which does not actually assert the claim; re-read the six carried overview sections + REQ AC text against the code at each activity closure |
| **2. Sprint governance discipline** (obs 5, 6, 9, 10) | Over-budget acceptance was Gated and recorded (DEC-019) so the 6/3 stayed visible; the counter was reconciled deterministically via `counters.py` (RVW-160) | Over-cap recurs (8/3 → 6/3); the P16 acceptance counter was not maintained through the sprint; a REQ was scoped to a pool task at REQS with no closure guard; the sprint-3 budget re-gate proposal was not implemented | a REQS-closure trace guard (new/changed REQ → in-sprint TASK or explicit park); a maintained acceptance counter at Gate sequences; the post-PLAN budget re-gate | Implement the sprint-3 budget re-gate; add a lightweight REQS-closure guard "every REQ created or modified this sprint traces to an in-sprint TASK (or is parked on its pool item)"; write the P16 counter at each Gate acceptance |
| **3. Client-layer verification & detection-left** (obs 7, 8) | The extracted DOM-free helpers + DOM harness moved real client coverage left of review without Playwright; REQS caught a HIGH before code | The declared E2E pyramid stays unbacked; review keeps finding the client/interaction HIGHs the green Python suite cannot see; two policy tests were green before the sprint | a forcing function for the deferred E2E layer; a rule that a coverage/report headline names the layer(s) it does not cover | Schedule TASK-010 (Playwright) in the next sprint; label a campaign by the layers it actually exercises; keep the DOM harness as the interim net |

_Calibration note (obs 11, not a separate theme): the beginner pushback threshold (3) has never
fired across four sprints, while the coach observed a 4-Gate acceptance streak in sprint 4 —
consistent with a genuine but **passive** collaboration style, not disengagement. Worth testing the
threshold reachability again once a maintained P16 counter produces real data (currently masked by
the counter bug, RVW-160)._

### Closure Gate Outcome

- **Observations collected:** 11
- **Themes identified:** 3 (+ 1 calibration note)
- **Route chosen:** **local export only** (the project's established choice — sprint 3 also chose local export; no GitHub tickets proposed)
- **References:**
  - `methodology-feedback.md`: produced (11 observations → 3 themes)
  - `compound-tickets-draft.yaml`: not produced (tickets not proposed)
- **Workflow ledger:** 21 raw observations from 7 axes condensed into 7 summary entries for cross-sprint trend analysis (Step 2.7).

## Axe 3: Competency Capitalization

_User's learning journey._

**Profile read:** `it_expertise: beginner`, `decision_involvement: collaborative`, language `de` (chat) / `en` (artefacts), goals: AI-assisted development, Testing & verification, Git / version control.

### Learning Notes Updated / Created

| LRN- | Topic | Source (sprint evidence) | Note file |
|------|-------|--------------------------|-----------|
| (proposed) | Claim provenance — name the test that proves a claim | RVW-158/159 — report statements presented as test-verified but not asserted | offered at the next activity start via `/gse:learn` |
| (proposed) | One source of truth for a comparison rule (hint ↔ code) | RVW-163 — the match-text hint contradicted the normalisation | offered at the next activity start via `/gse:learn` |

_No `docs/learning/` entry is written this sprint; the two notes are proposals (max 2), offered through a P14 preamble at the next activity start._

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| requirements-and-design | practising | practising | resolved the two design Open Questions as a pair — OQ-003 (diacritics, behavioural) and OQ-004 (mode-screen route, architectural) — and settled the REQ-005/REQ-006 ordering contradiction (DEC-022); reviewed/approved a REQS set with a fixed HIGH finding |
| ai-assisted-development | practising | practising | steered a full sprint through every Gate; knowingly accepted the over-budget scope (DEC-019) and chose phased R3 delivery (DEC-020) |
| testing | practising | practising | engaged with the review's client-layer test-gap findings and the new DOM harness; the residual E2E gap (TASK-010) is the next target |
| git-version-control | practising | practising | confirmed at delivery: branch cleanup, `main` @ 1fdff96, tag v0.4.0 |

_No level promotion this sprint — all four areas show continued practice, not a new level. The
profile `updated` date is refreshed to 2026-12-11._

### Proactive LEARN Proposals

1. **Claim provenance** — how to tell when "the tests pass" actually proves the claim on screen, and how to write a test that fails if the behaviour regresses (grounded in RVW-158/159). Rationale: the devil's advocate found this class twice in one sprint.
2. **One source of truth for a rule** — why a displayed instruction (the match-text hint) and the code that enforces it must derive from the same normalisation (grounded in RVW-163).

_Low-pressure suggestions — a P14 preamble will be offered at the next activity start._

## Integration Outcomes

*Populated by `/gse:integrate` (Axe 2 routing) — runs after COMPOUND.*

### Submitted Issues

| Source observation | Target | Issue URL |
|---------------------|--------|-----------|
| — (route: local export only) | — | — |

### Deferred

| Source observation | Reason | Re-propose when |
|---------------------|--------|-----------------|
| claim provenance (theme 1) | route chosen: local export only | if the theme recurs in a sprint |
| sprint governance discipline (theme 2) | route chosen: local export only | if the over-cap / counter / scope-guard signals recur |
| client-layer verification (theme 3) | route chosen: local export only | if TASK-010 is not scheduled and review keeps finding client HIGHs |

## Summary

### Key Metrics

| Metric | Value |
|--------|-------|
| Items completed | 2 tasks (TASK-004, TASK-022) |
| Complexity consumed | 6 pts (cap 3 — over, DEC-019) |
| Review findings resolved | 14 / 37 (0 HIGH, 14 MEDIUM fixed; 23 LOW open, non-blocking) |
| Learning notes generated | 0 files written (2 proposed) |
| Health score delta | 8.6 at sprint close (`status.yaml`; delivery snapshot) |

### Top 3 Takeaways

1. **A green test is only as honest as what it asserts** — two policy tests were green before the sprint and one report claimed a contrast value "verified by the tests" that no test touched (RVW-158/159); name the test that would fail if the behaviour regresses.
2. **Artefacts and code drift between closures** — a carried acceptance criterion contradicted the shipped shuffle (RVW-161) and the on-screen hint contradicted the comparison (RVW-163); re-read the carried overview and AC text against the code at closure.
3. **The client layer is where review keeps finding the HIGHs** — the automated campaign was green in all three sprints yet review found HIGH defects each time, concentrated in the interaction layer the Python suite barely exercises; land TASK-010 and keep moving detection left.
