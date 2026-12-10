---
gse:
  type: compound
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    derives_from: [S2-001, S2-002, S2-003]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Capitalization — Sprint 2

> **Alignment report:** [alignment.md](alignment.md) — requirements ↔ tests check and next-sprint carry-over, written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only; remove this line otherwise).

## Axe 1: Project Capitalization

_What was learned during this sprint that improves future production._

### What Went Well

| Item                          | Impact               | Reusable? |
|-------------------------------|----------------------|-----------|
| The user ran their own test session and reported three real defects (S2-001 undefined feedback, S2-005 language switch restart, S2-006 undocumented `training.js`) the seven automated perspectives had not raised | a defect the whole suite could not see (labels rendering "undefined") was caught before delivery; confirms the human test pass is a first-class review perspective, not decoration | Yes |
| FIX extracted the pure session logic out of the DOM into `src/static/session.js` and tested it with `node --test` (7 tests) (S2-002) | closed the client-behaviour verification gap; REQ-005's four acceptance criteria now have executing verification, not only prose | Yes |
| Session persisted across a FR/DE language switch via `sessionStorage` keyed by level (S2-005) | the candidate keeps their place when switching language — removes a silent, data-losing reload | Yes |
| Security response headers middleware added (CSP, nosniff, frame-options, referrer-policy) (S2-015) and the `type` parameter allow-listed (S2-016) | a whole hardening class closed in one place; unknown `type` now degrades to 404 instead of an empty list | Yes |
| The endpoint payload now carries `solution` (and the type) for the sibling question types (S2-003) | the documented "sibling types reuse the endpoint" claim became true instead of aspirational | Yes |
| Accessibility fixes: focus moves to the next question, live-region announcements, non-colour ✓/✗ row cues, corrected ARIA (S2-010, S2-011, S2-012, S2-018, S2-019) | the colour-blind and keyboard cases flagged in review are now handled — and match the PREVIEW promise | Yes |
| Thin 3-point vertical slice (DEC-010): one answerable question flow, no half-built types/modes | `main` stayed demoable at all times; the remaining slices are each showable | Yes |
| All 30 review findings resolved in a single FIX pass; 64 pytest + 7 Node tests pass, 95 % Python coverage | no finding carried past the sprint; one coherent fix commit set | Yes |

### What Could Be Improved

| Item                          | Root Cause           | Action              |
|-------------------------------|----------------------|---------------------|
| S2-001 [HIGH] — training feedback rendered "✅ undefined" / "❌ undefined — undefined: …" because the server keyed the labels dict by full i18n keys (`training.correct`) while the JS read short keys (`labels.correct`) | a JSON contract between server and client JS was built on both sides without a test that rendered the page and checked the labels block; the mismatch could not fail any test because neither side was exercised together | key the dict by the short keys (or read full keys) and add a regression test that asserts the rendered labels block parses with the expected keys (done — commit `56c19ad`, regression test `10dad44`) |
| S2-002 [HIGH] — the campaign headline read "58 passed / 95 %" and presented REQ-005 as verified, while all of REQ-005's core behaviour lived in an untested client script | there was no JS test harness, and the coverage metric was not qualified as "Python-only"; a green report was read as covering the whole sprint | extract the pure logic and add `node --test` unit tests; label the coverage headline "Python coverage"; add a test that exercises the client decision functions (done — commit `c5c7a86`) |
| S2-003 [HIGH] — the "sibling types reuse the endpoint" contract and DEC-012 claimed the endpoint serves match-text/open-text by changing `type`, but non-mcsa questions carry no `answers` and their answer is in `solution`, which the payload never surfaced; the only test asserted question **numbers**, so it could not catch it | a Gate-tier contract asserted a capability the code did not have, and the test oracle was too weak (presence, not behaviour) | extend the payload with `solution` (+type) for non-mcsa types and strengthen the test to assert the served fields; do not let a contract ship ahead of the code |
| S2-008 [MEDIUM] — level/type filtering and the question→JSON projection are domain rules living in the router; the acceptance test re-implements the same predicate to build its expected set | domain logic reached into the web layer and the test mirrored the production predicate, so a shared misreading would pass | add a framework-free `questions_for(level, type)` accessor in `catalogue.py`; break the oracle mirroring with an independent expectation (done) |
| S2-007 [MEDIUM] — `figure_url` performed a `Path.exists()` stat per question per API request (~68 stats per HAREC load), repeated on each call | figure resolution was recomputed on every request instead of resolved once next to the cached index | cache each question's figure URL at load; the payload shaper now does no I/O (done) |
| S2-014 / S2-030 [MEDIUM] — the carried design overview drifted again: the `selected_level` Shared-State row still listed scope `PageRoutes, CatalogueAPI`, and the Component Diagram omitted the documented `type` parameter | the six carried system-overview sections are updated "in place" in principle but were not re-read against the code when the questions API and client JS landed | update the Shared-State row and the diagram at PRODUCE closure; re-verify documented interfaces vs the code (done) |
| S2-009 [MEDIUM] — REQ-005's `Traces` line was `tested_by (—)` and its matrix row had empty Design/Tests cells while the test strategy mapped REQ-005 → TST-019/020/021 | the requirement was written in sprint 2 but its trace links were not reconciled when the tests were defined, so DELIVER's coverage check could flag a `must` REQ uncovered | set `tested_by (TST-019, TST-020, TST-022 — TST-021 deferred)` and fill the Design cell (done) |
| S2-013 [MEDIUM] — REQ-005's Capability text said "choosing an answer gives an **immediate** result" while AC3 (and the code) say "select an answer **and submit it**" | the Capability sentence was left stale when AC3 was reworded | reword the Capability to match AC3; treat the Capability and its ACs as one unit when rewording (done) |

### Patterns Discovered

_Reusable patterns, techniques, or approaches worth remembering._

1. **Extract-and-unit-test the client logic** — pull pure decision logic (shuffle, chosen-vs-correct, next/finish) out of the DOM code into an importable module (`src/static/session.js`) and test it with `node --test`. Apply whenever browser-side behaviour carries acceptance criteria and no E2E layer is available.
2. **Human test run as a first-class review perspective** — before REVIEW closes, have the user actually walk the flow and report; the user found the undefined-label defect, the language-switch restart and the undocumented script that seven automated perspectives missed.
3. **Measure-what-you-claim (metric honesty)** — when a coverage/test headline does not exercise the sprint's core behaviour, qualify it (here: "Python coverage") and name what it does **not** cover. A green number must not imply more than it proves.
4. **Thin vertical slice** — deliver the smallest end-to-end, demoable step (one answerable question flow, 3 pts) and keep the rest as sized pool items; `main` stays demonstrable after every sprint.
5. **Contract-vs-implementation check** — before a documented interface is declared done, assert the served **behaviour** (fields present per type), not just the presence of ids/rows; an endpoint contract must not claim a capability the payload cannot deliver.
6. **Independent test oracle** — never re-implement the production predicate inside the test expected-set; use an independent expectation (disjoint level sets, a spot-checked count) so a shared misreading fails the test.
7. **Level-keyed `sessionStorage` for in-page continuity** — persist the session (order + index) under a level-scoped key so a full-page reload (language switch, refresh) does not lose the candidate's place.

### Best Practices Confirmed

1. **Adversarial review (P16 devil's advocate)** — the DA pass raised the green-report gap (S2-002) and the endpoint contract fiction (S2-003); no "Verified-but-wrong" CRITICAL was needed, but two of the three HIGH findings were AI-integrity findings, not ordinary code defects.
2. **Single coherent FIX pass** — 30 findings (3 HIGH, 11 MEDIUM, 16 LOW) closed in one pass; TASK-012 moved `review → fixing → done` with no rework round.
3. **Test-driven acceptance criteria** — the four REQ-005 acceptance criteria are backed by TST-019/020/022 and the extracted Node tests; REQ-005's core behaviour now has executing verification.
4. **Policy tests as executable guardrails** — the accessibility policy test (TST-018) enforces an accessible-ink token; the S2-004 contrast finding showed it must also cover control text, not only body/link text.
5. **Security as a habit, not a feature** — S2-015/S2-016 added response headers and an allow-list; a security reviewer perspective caught both as LOW hygiene items before delivery.

### Technical Debt

| Debt item                     | Impact               | Remediation         |
|-------------------------------|----------------------|---------------------|
| E2E browser layer still deferred (DEC-008) | REQ-005's browser flow has no true end-to-end (in-browser) regression net; the Node tests cover the extracted logic only | TASK-010 in the pool — add Playwright once the study flow (R3) is broader |
| Container build/listen unverified (TST-009 / REQ-102 / DEC-009) | the deployment footprint target (ARM64, 512 MB, port 8000) is still unproven | TASK-009 in the pool — run on a Docker-capable host before the first deploy |
| Submit/Next button contrast ≈ 3.0:1 (DEC-013, accepted exception) | two control texts fall below the 4.5:1 body-text target of REQ-103; the user accepted it | one CSS value away (`--accent-ink` `#2f5e91` ≈ 6.7:1); align at a design-token refresh |
| Sibling-type endpoint serving (`solution`) is implemented but untested for match-text / open-text | the payload carries `solution` but no test exercises a non-mcsa request's served fields | TASK-004 (R2 types) — add the per-type API test when the types land |
| Session persistence is level-keyed `sessionStorage`, not the R4 per-area progress | no answered/correct counts persist yet; reload of a session keeps place but not progress | TASK-006 (R4) — localStorage per exam area |
| No rate limiting on the public questions endpoint (S2-017, accepted) | a public endpoint can be scraped/enumerated; accepted because the ILR data is public and the endpoint is cheap | reconsider if traffic grows or the endpoint gains cost |
| Dependency pinning is manual, no lockfile | a transitive dependency can move under the pinned set | TASK-011 in the pool — add a lock/constraints file |

### Learning Notes Generated

| Note                          | Topic                | Trigger             |
|-------------------------------|----------------------|---------------------|
| Reading a diff and reviewing code as a non-author — spotting a contract/implementation mismatch (the "undefined" label and the hollow endpoint contract) | AI-assisted development | the user's own test run found S2-001; review found S2-003 |
| Reporting a defect so it can be fixed — symptom, steps to reproduce, expected vs actual | Testing & verification | the three user-reported findings (S2-001, S2-005, S2-006) |
| Steering scope with thin vertical slices — why a 3-point answerable slice beats a 10-point half-built increment | AI-assisted development | DEC-010 / DEC-011 advisor tickets accepted at PLAN |

> These are **proposed** notes (no `docs/learning/` entry written yet) — see Axe 3 for the P14 proposal.

## Axe 2: Methodology Capitalization

_What worked and what did not in the GSE-One methodology itself this sprint.
Aligned with compound.md activity §2.1–§2.6 — Axe 2 (Methodology Capitalization) steps._

> **Routing: local export (user choice at the Step 2.3 Gate).** The 12 observations → 6 themes were
> exported to `docs/sprints/sprint-02/methodology-feedback.md`; GitHub ticket proposals were declined by the user.
> Consequently `compound-tickets-draft.yaml` is **not produced**.

### Observations Gathered

| Observation                   | Source (RVW-/DEC-/activity/conversation) | Theme                | Severity (HIGH/MEDIUM/LOW) |
|-------------------------------|------------------------------------------|----------------------|----------------------------|
| A server/client JSON contract was built on both sides with no test that exercised the two together; the feedback rendered "undefined" and only the user's manual test caught it | S2-001 [HIGH] (user test run) | coverage honesty & client-side verification | HIGH |
| The campaign headline "58 passed / 95 %" presented REQ-005 as verified although its core behaviour was in an untested client script; coverage was not qualified as Python-only | S2-002 [HIGH] (test-strategist + DA) | coverage honesty & client-side verification | HIGH |
| A Gate-tier endpoint contract and its DEC (DEC-012) claimed a capability (sibling types by changing `type`) the payload did not implement; the test asserted ids, not served fields | S2-003 [HIGH] (architect + DA) | contract and claim integrity | HIGH |
| REQ-005's `Traces` line was `tested_by (—)` and its matrix row was empty while the strategy mapped REQ-005 → TST-019/020/021 — the `must` REQ could be flagged uncovered at DELIVER | S2-009 [MEDIUM] (requirements-analyst + DA) | artefact reconciliation at closure | MEDIUM |
| REQ-005's Capability sentence contradicted its own AC3 ("immediate" result vs "select and submit") | S2-013 [MEDIUM] (requirements-analyst) | artefact reconciliation at closure | MEDIUM |
| The carried design overview drifted again from the code (stale `selected_level` Shared-State scope; Component Diagram missing the `type` parameter) | S2-014, S2-030 [MEDIUM] (architect) | carried-artefact freshness | MEDIUM |
| Domain filtering and the question→JSON projection lived in the router, and the acceptance test re-implemented the same predicate to build its expected set (mirror oracle) | S2-008 [MEDIUM] (architect + code-reviewer + test-strategist) | test oracle independence | MEDIUM |
| The button contrast below target was accepted as a known exception with a recorded DEC-013 (a Gate deferral, not a silent skip) | S2-004, DEC-013 | guardrail-deferral & anti-framing discipline | LOW |
| The P8 `Excluded alternative:` line was absent from the sprint-2 Gate DECs (DEC-010/011/012) and had to be added in the fix pass | S2-026 [LOW] (devil-advocate) | guardrail-deferral & anti-framing discipline | LOW |
| The sprint-2 planning/record-only commits sat on `main` before DELIVER (sanctioned by the protect-main hook, but the branch model was unclear enough to raise a finding) | S2-027 [LOW] (review) | guardrail-deferral & anti-framing discipline | LOW |
| Advisor ticket #2 landed: budget lowered 10 → 3 and every pool task sized; the thin slice fit exactly — the smallest sprint yet still shipped something showable | DEC-010, DEC-011, plan-summary.md | sprint sizing / thin slice | LOW (positive) |
| Calibration falsifiability review (2 archives now available): pushback thresholds (beginner=3) never triggered across 2 sprints; findings density 36 → 30 — stable and high; velocity 9 → 3 pts — a large swing driven by the budget change, not by pace | plan-summary.md (sprint-01, sprint-02) → Outcome Metrics | calibration | LOW |

### Themes (Consolidated)

| Theme                         | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------------------------------|---------------------|-----------------|----------------------|----------------------|
| coverage honesty & client-side verification (obs 1 + 2) | the FIX extracted the pure client logic into `session.js` + `node --test` (7 tests) and the coverage headline was relabelled "Python-only"; the gap is now closed for REQ-005 | a green Python coverage number was read as covering the whole sprint while the client behaviour had no harness; a server/client JSON contract had no joint test | a client-side test harness convention (detect JS, offer `node --test`) and a rule that a coverage headline names the language(s) it exercises | at `/gse:tests --strategy`, when the project ships client JS, either mandate a JS test level or explicitly record the client-behaviour gap as a DEC; qualify coverage headlines by language |
| contract and claim integrity (obs 3 + 4 + 5) | the review caught all three and the fix made the payload true (added `solution`), reconciled REQ-005's traces, and corrected the Capability text | a documented interface (via a Gate DEC) asserted a capability the code did not have; requirement text and its trace links drifted from the tests | an interface-verification step that asserts the served **behaviour** (fields per type) before a contract is declared done; automatic reconciliation of REQ `traces` against the TST map at TESTS/REQS closure | add "contract ≠ implementation" to the architect perspective checklist and reconcile REQ `Traces`/matrix cells automatically when the test map changes |
| carried-artefact freshness (obs 6) | the architect perspective caught the drift and it was reconciled in the fix pass | the six carried design-overview sections are updated "in place" in principle but were not re-read against the code when the questions API and client JS landed | a lightweight freshness check comparing documented interfaces/endpoints to the code at PRODUCE closure | re-verify the carried overview (Shared State, Component Diagram, Interface Contracts) against the code at each PRODUCE closure |
| test oracle independence (obs 7) | the fix added a framework-free `questions_for(level, type)` accessor so the router stays thin and the test stops mirroring the production predicate | the acceptance test re-implemented the exact production predicate, so a shared misreading (e.g. a forgotten level filter) would pass | a review reflex that flags any test whose expected set is built with the same logic as the oracle | add "test must not re-implement the predicate under test" to the test-strategist IMPL perspective |
| guardrail-deferral & anti-framing discipline (obs 8 + 9 + 10) | the contrast exception was recorded as DEC-013 rather than skipped silently; the P8 `Excluded alternative:` line was added to the Gate DECs in the fix pass; the on-`main` record commits were confirmed as the intended model | S2-026 and S2-027 show a few Gate/DEC hygiene details still need a post-hoc fix pass to be compliant | a DEC-format check (P8 excluded alternative present on choice-Gates) run at FIX closure, and a short note on which commits are sanctioned on `main` | add a P8 "Excluded alternative present" check to the DEC template validation; document the sanctioned record-only-on-`main` commits in the sprint workflow |
| sprint sizing / thin slice (obs 11) | budget 10 → 3 (advisor #2) produced the fastest, most focused sprint; `main` stayed demoable; velocity is now a deliberate tool, not just an outcome | a 3-point sprint has little slack — one HIGH finding turned the "slice" into a full review+fix cycle | guidance on how much of a 3-point budget is expected to absorb the review/fix cycle | (Inform) note in the sprint plan how much of a small budget the review/fix cycle is expected to consume |
| calibration (obs 12) | the thresholds were confronted with 2 archives; no contradiction forced a recalibration this sprint | pushback (P16) never triggered across 2 beginner sprints; findings density stays high (36 → 30) with a single FIX pass and no devil-advocate escalation; velocity 9 → 3 is explained by the budget change, not a pace signal | ≥ 3 archives needed before the velocity/sustainability axes can be judged as stable or drifting | revisit once sprint 3 archiving gives 3 `plan-summary.md` archives; at that point test the pushback threshold for a beginner (is 3 reachable given the user's collaboration style?) |

### Closure Gate Outcome

- **Observations collected:** 12
- **Themes identified:** 6 (calibration recorded as a theme note, not a separate ticket)
- **Route chosen:** **local export** (option 1) — `docs/sprints/sprint-02/methodology-feedback.md`; GitHub ticket proposals declined by the user.
- **References:**
  - `methodology-feedback.md`: produced (12 observations → 6 themes)
  - `compound-tickets-draft.yaml`: not produced (tickets declined)

**Workflow ledger:** no raw sprint-2 observations were present in `status.yaml → workflow_observations[]`; 4 summarized entries (workflow_health, quality_trends, sprint_velocity, sustainability) were written for sprint 2 from the sprint artefacts (Step 2.7).

## Axe 3: Competency Capitalization

_User's learning journey — update notes, competency map, propose next topics.
Aligned with compound.md activity §3 — Axe 3 (Competency Capitalization) steps._

**Profile read:** `it_expertise: beginner`, `decision_involvement: collaborative`, language `de` (chat) / `en` (artefacts), goals: AI-assisted development, Testing & verification, Git / version control.

### Learning Notes Updated / Created

| LRN- | Topic                | Source (sprint evidence) | Note file                         |
|------|----------------------|--------------------------|-----------------------------------|
| (proposed) | Reading a diff / reviewing code as a non-author | sprint 2 — the user's test run found S2-001; review found S2-003 (a contract that did not match the code) | `docs/learning/` — to create on user consent |
| (proposed) | Reporting a defect — symptom, reproduction, expected vs actual | sprint 2 — the user reported S2-001, S2-005, S2-006 | `docs/learning/` — to create on user consent |
| (proposed) | Steering scope with thin vertical slices | sprint 2 — advisor tickets #1/#2 accepted (DEC-010/011), budget 10 → 3 | `docs/learning/` — to create on user consent |

> No `docs/learning/` folder exists yet; the notes are proposals, offered through the P14 preamble at the next activity start (see Proactive LEARN Proposals).

### Competency Map Updates

| Area                          | Before      | After       | Evidence            |
|-------------------------------|-------------|-------------|---------------------|
| ai-assisted-development       | practising  | practising  | steered a full sprint through every Gate (PLAN decision on advisor tickets, DESIGN, REVIEW findings triage) |
| testing                       | aware       | practising  | ran their own test session and reported three real defects the automated suite missed; asked why the client JS was untested — a verification instinct |
| requirements-and-design       | aware       | practising  | accepted/narrowed scope decisions (DEC-010/011), reviewed the preview feedback and the carried overview (S2-014) |
| git-version-control           | aware       | aware       | a quick-path change was delivered on its own branch (`gse/quick/error-404-image`) and merged — observed, not driven, by the user |

### Proactive LEARN Proposals

1. **Reading a diff / reviewing code as a non-author** — how to read a change and spot a contract/implementation mismatch (the "undefined" label; the hollow endpoint contract). Rationale: the user's own review found the sprint's headline defect.
2. **Reporting a defect** — a short method (symptom, steps, expected vs actual) so a report turns straight into a regression test. Rationale: the user's three reports were the sprint's most valuable input.
3. **Thin vertical slices** — why a 3-point answerable slice beat the original 10-point increment. Rationale: the user drove this scope decision at PLAN (DEC-010/011).

_Low-pressure suggestions — a P14 preamble will be offered at the next activity start._

## Integration Outcomes

*Populated by `/gse:integrate` (Axe 2 routing) — runs after COMPOUND. Empty until integration runs.*

### Submitted Issues

| Source observation | Target | Issue URL |
|---------------------|--------|-----------|
| {OBS-id / theme}    | {repo / backlog} | {url} |

### Deferred

| Source observation | Reason | Re-propose when |
|---------------------|--------|-----------------|
| all Axe 2 themes (routing pending) | the Step 2.3 Closure Gate was deferred by the orchestrator | the user chooses a route at the Gate |
| calibration theme  | fewer than 3 `plan-summary.md` archives carry metrics | ≥ 3 archives carry `## Outcome Metrics` (after sprint 3) |

## Summary

### Key Metrics

| Metric                        | Value       |
|-------------------------------|-------------|
| Items completed               | 2 (TASK-012 sprint slice, 3 pts; TASK-014 quick-path, 1 pt) |
| Complexity consumed           | 3 pts sprint (budget 3) + 1 pt quick-path |
| Review findings resolved      | 30 / 30 (3 HIGH, 11 MEDIUM, 16 LOW) |
| Learning notes generated      | 0 files written (3 proposed) |
| Health score delta            | 8.9 / 10 (status.yaml; no recomputed delta recorded this sprint) |

### Top 3 Takeaways

1. **A green report is only as honest as what it executes** — "58 passed / 95 %" was Python-only while REQ-005 lived in untested client JS; the user's manual test caught the defect the number hid. Qualify coverage by language, and test the server/client contract jointly.
2. **A documented contract is a claim to be verified, not a licence** — the endpoint contract and DEC-012 asserted a capability the payload could not deliver, and a presence-only test let it pass. Assert served behaviour, not just ids.
3. **The human test run is the cheapest HIGH-finding detector** — one manual pass by the user found the undefined-label defect, the language-switch restart and the undocumented script; keep the user's own walk-through as a deliberate review step before REVIEW closes.
