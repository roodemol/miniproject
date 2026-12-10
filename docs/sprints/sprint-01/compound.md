---
gse:
  type: compound
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    derives_from: [RVW-001, RVW-006, RVW-007, RVW-008, DEC-008, DEC-009]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Capitalization — Sprint 1

> **Alignment report:** [alignment.md](alignment.md) — requirements ↔ tests check and next-sprint carry-over, written by `/gse:compound` Step 4.5 — Sprint Consolidation (Full mode only; remove this line otherwise).

## Axe 1: Project Capitalization

_What was learned during this sprint that improves future production._

### What Went Well

| Item                          | Impact               | Reusable? |
|-------------------------------|----------------------|-----------|
| Acceptance-test-first (ATDD) on TASK-003 — 7 acceptance tests written from the REQ `Given/When/Then` before the code, 3 red for the right reason | the acceptance criteria became executable before any implementation; no rework of the R1 pages after coding | Yes |
| PREVIEW scaffold reused as the PRODUCE base — the runnable scaffold was validated in PREVIEW (all pages 200, 3 tests pass) and its build check caught a Starlette template-signature 500 before PRODUCE | eliminated a whole class of early rework; PRODUCE started from a green base | Yes |
| Data-driven catalogue reader — per-licence counts (509 / 235 / 77) derived from the data, never hard-coded (`catalogue.counts()`) | adding or editing questions updates the fixture, not the code; the numbers can never silently drift | Yes |
| Per-question folders (DEC-007) — every question's materials live in `data/amateurfunk-ilr/questions/qNNN/` | trivial existence tests (TST-017); an obvious home for future materials (explanations, audio); one owner per question | Yes |
| Single-source constants after RVW-015 — the licence-level triple consolidated into `catalogue.LICENCES` and shared with `app.py` | removed the duplicated/dead copy that had caused RVW-015; one place to change | Yes |
| Defence-in-depth on the figure path — the path is built from an integer question number only, never from raw user input (policy TST-016) | closes the path-traversal vector before it can appear | Yes |

### What Could Be Improved

| Item                          | Root Cause           | Action              |
|-------------------------------|----------------------|---------------------|
| RVW-001 [HIGH]: About asserted "Software: EUPL v1.2" and the JSON `source` pointed at `NOTICE.md`, but neither `LICENSE` nor `NOTICE.md` existed | a legal/attribution statement shipped without verifying the referenced files exist — a fabricated reference, not a wrong file path | added `LICENSE` + `NOTICE.md`; add a pre-DELIVER check (and a policy test) that every file referenced by an artefact exists |
| TASK-002 grew 1 → 3 pts (DEC-007) — the per-question folder convention was decided at TESTS, after DESIGN had fixed `images/<qn>/` | the materials-layout question was not surfaced at DESIGN/PREVIEW; it only became obvious when writing the figure tests | surface a "question materials layout" decision explicitly at DESIGN; keep data-layout questions in the DESIGN checklist |
| RVW-008: carried design overview drifted from the code — Component Diagram still showed `images/`; a `/api/question/{n}` endpoint was documented but never implemented; `CatalogueReader` contract named the wrong return type and omitted `counts()`; exam-area labels hard-coded in `app.py` | the carried system-overview sections are updated in place but were not re-read/updated as DEC-006 and DEC-007 changed the layout | update the carried overview at every PRODUCE closure and re-verify the documented interfaces against the code; both done in the fix pass (0b197c9) |
| RVW-011: German/French UI strings were ASCII-ified ("Waehlen", "A propos", "Bientot") | i18n resource files were authored from an ASCII mental model instead of proper orthography | author i18n resources directly in UTF-8; add a review checklist item for the default-language text |
| RVW-015: duplicated/dead licence-level data (same triple in three places; per-area `levels` key unused) | a domain constant copied into the app for convenience instead of imported from the reader | single source (`catalogue.LICENCES`) — Done |
| RVW-006 / RVW-007: the E2E layer and two Hard-guarded verifications (container, coverage) were deferred with no `DEC-` at first | the environment lacked a browser and Docker; the deferrals happened silently before anyone recorded the guardrail bypass | record a `DEC-` immediately on any guardrail deferral (became DEC-008 and DEC-009) — add this as a TESTS-setup reflex |

### Patterns Discovered

_Reusable patterns, techniques, or approaches worth remembering._

1. **Acceptance-test-first for `code` tasks (ATDD)** — turn each REQ acceptance criterion into an executable `Given/When/Then` test, run it red for the right reason, then implement. Apply to any task with a REQ that carries acceptance criteria (`testing.strategy: auto`).
2. **Derived-not-hardcoded data** — read counts and metrics from the source data (catalogue fixture) at runtime; never embed them in code. Reinforced by policy TST-015 (no question data in `src/`).
3. **Defensive path construction from a typed key** — build a filesystem path from an integer question number only, never from a raw user string. Reinforced by policy TST-016.
4. **Per-item material folders** — give each data item its own folder (`questions/qNNN/`) as the ownership boundary for its materials, so presence is testable and future materials attach without a new convention.
5. **Preview-as-a-base** — validate a runnable scaffold in PREVIEW, then start PRODUCE from that green scaffold instead of rebuilding the shell.
6. **Single-source domain constants** — consolidate a duplicated domain constant into the module that owns it and import it everywhere else.

### Best Practices Confirmed

1. **Test-driven acceptance criteria** — all 7 acceptance tests on TASK-003 were written first; every `must` REQ maps to at least one TST. Evidence: 51/51 tests pass, coverage 96 %.
2. **Policy tests as executable guardrails** — TST-015 (no data in code), TST-016 (integer path only) and TST-018 (accessible ink token / focus indicator) enforce design rules deterministically with no runtime.
3. **PREVIEW before PRODUCE** — the scaffold build check caught a 500 (Starlette template signature) before any production code was written.
4. **Adversarial review (P16 devil's advocate)** — the DA pass caught the HIGH fabricated licence reference (RVW-001) and the design drift (RVW-008); no "Verified-but-wrong" CRITICAL was needed.
5. **User as an active reviewer** — the user raised two real defects the automated perspectives had missed (RVW-035 docstrings, RVW-036 vibe-coding disclosure); confirming that the human review pass is not decorative.

### Technical Debt

| Debt item                     | Impact               | Remediation         |
|-------------------------------|----------------------|---------------------|
| Multi-area reader parameterisation deferred (RVW-022 / DEC-003) — `DATA_DIR` is fixed to `amateurfunk-ilr` | a second exam area (inland waterway / driving theory) cannot be served without touching the reader | backlog TASK (refactor): parameterise the reader by data-root/area before the second area is enabled |
| In-place language switch not implemented (R4 / TASK-006) | switching language reloads the whole page (full-page `?lang=` link) | TASK-006 in sprint 2 (already in the pool) |
| E2E browser layer deferred (DEC-008) | no browser-level regression net; once the study flow (R3) lands, navigation/render regressions can escape | add Playwright when the study flow is built |
| Container build/listen unverified (TST-009 / REQ-102 / DEC-009) | the deployment footprint target (ARM64, 512 MB, port 8000) is unproven | verify in CI or on the deploy host before the first deploy |
| Dependency pinning is manual, no lockfile (RVW-018 fixed the pinning; `requirements-dev.txt` added) | a transitive dependency can move under the pinned set | add a lock (e.g. pip-tools) when the dependency set grows |
| External requirements document still says `images/` (TASK-007 in pool) | the source document contradicts DEC-007 for future readers | TASK-007 (doc) — already in the pool |

### Learning Notes Generated

| Note                          | Topic                | Trigger             |
|-------------------------------|----------------------|---------------------|
| Acceptance-test-first (ATDD) — write the acceptance test from the REQ criterion before the code | Testing & verification | TASK-003 ATDD work (3 tests red for the right reason, then green) |
| Branch-per-task and the GSE branch model — one branch per task, merged to the integration branch, then to `main` | Git / version control | sprint 1 delivered with a branch per task (`gse/sprint-01/…`) |
| The GSE-One sprint lifecycle — HUG → adopt → collect → … → deliver, seen end to end | AI-assisted development | the whole of sprint 1 walked through in one project |

> These are **proposed** notes (no `docs/learning/` entry written yet) — see Axe 3 for the P14 proposal.

## Axe 2: Methodology Capitalization

_What worked and what did not in the GSE-One methodology itself this sprint.
Aligned with compound.md activity §2.1–§2.6 — Axe 2 (Methodology Capitalization) steps._

> **Routing: local export (user choice at the Step 2.3 Gate).** The 10 observations → 6 themes were
> exported to `docs/sprints/sprint-01/methodology-feedback.md`; ticket proposals were declined by the user.
> Consequently `compound-tickets-draft.yaml` is **not produced**.

### Observations Gathered

| Observation                   | Source (RVW-/DEC-/activity/conversation) | Theme                | Severity (HIGH/MEDIUM/LOW) |
|-------------------------------|------------------------------------------|----------------------|----------------------------|
| An artefact (About page + JSON `source`) asserted the existence of `LICENSE`/`NOTICE.md` that were never created | RVW-001 [HIGH] | ai-integrity: fabricated referenced artefact | HIGH |
| The test strategy declared "E2E before REVIEW and DELIVER" but the environment had no browser/Playwright; E2E ran 0 % (TST-010..013) | RVW-006 | environment-aware test strategy | MEDIUM |
| Two Hard-guarded verifications (container TST-009, coverage minimum) were deferred across all three campaigns with no `DEC-` before the fix pass | RVW-007 | guardrail-deferral ergonomics | MEDIUM |
| TASK-002 grew 1 → 3 pts (DEC-007 per-question folders) decided at TESTS, after DESIGN had fixed the layout; budget 7 → 9 | DEC-007, plan.yaml coherence.scope_changes, activity_history | late scope discovery at the test-definition step | MEDIUM |
| Carried design overview drifted from the implementation (stale Component Diagram, a documented-but-unimplemented endpoint, wrong reader contract, hard-coded area labels) | RVW-008 | carried-artefact freshness | MEDIUM |
| The automated code review treated missing docstrings as "house style" and did not raise them; the user disagreed and considered them a maintainability defect | RVW-035 (user-raised during review) | review perspective gaps / user-as-reviewer | MEDIUM |
| The user asked for an AI-assistance disclosure on the About page that no requirement or perspective had captured | RVW-036 (user-raised during fix) | review perspective gaps / user-as-reviewer | LOW |
| User asked for one folder per question so materials have an obvious home — a product-shaping request that arrived during TESTS | DEC-007, conversation | late product decision | MEDIUM |
| The whole project (HUG + adopt + full sprint 1 collect → produce) ran in one long session | status.yaml → sustainability observation, `/gse:pause` | session sustainability | LOW |
| Calibration falsifiability review: only 1 `plan-summary.md` archive exists (sprint 1); the P16 / root-cause / budget constants cannot yet be confronted with ≥ 2 archives | plan-summary.md → Outcome Metrics | calibration | LOW (skipped — below threshold) |

### Themes (Consolidated)

| Theme                         | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------------------------------|---------------------|-----------------|----------------------|----------------------|
| environment-aware test strategy (merges obs 2 + 3) | substitution at the integration level worked and covered the acceptance criteria; both deviations were finally recorded (DEC-008 / DEC-009) | a Hard-ordered level (E2E before DELIVER) and a Hard guardrail (coverage) were bypassed silently before the DEC; the strategy promised what the environment could not deliver | an environment-capability preflight at `/gse:tests --setup` (browser? Docker? coverage tool?) and a reflex to write a `DEC-` at the moment of any guardrail deferral | probe the environment at TESTS setup; if a promised level is unavailable, either adapt the strategy or record the deferral DEC in the same step |
| ai-integrity: fabricated referenced artefact (obs 1) | the P16 devil's advocate caught the HIGH finding before delivery; the fix added the missing files and a policy test | an artefact made a legal/attribution claim the repository could not support; no deterministic check existed for "referenced file exists" | a deterministic pre-DELIVER check (and policy test) that every file referenced by a shipped artefact exists | add a "referenced-target exists" policy check covering licence/notice/asset paths |
| carried-artefact freshness (obs 5) | the architect perspective caught the drift and it was reconciled in one commit (0b197c9) | the system-overview sections were updated "in place" in principle but not re-read/updated as decisions changed the layout | a lightweight freshness check comparing the documented interfaces/endpoints to the code at PRODUCE closure | re-verify the carried overview (interfaces, endpoints, diagram) against the code at each PRODUCE closure |
| late scope discovery at the test-definition step (obs 4 + 8) | the change was handled in place, the budget and coherence log updated, and the plan stayed coherent | a materials-layout decision that DESIGN needed was only surfaced when writing the figure tests; TASK-002 grew 1 → 3 pts late | a DESIGN-time checklist item for the data/materials layout (an explicit question, not an implicit default) | ask the materials-layout question explicitly during DESIGN |
| review perspective gaps / user-as-reviewer (obs 6 + 7) | the user caught two real defects (docstrings, AI-assistance disclosure) the automated perspectives missed | the code-reviewer pass dismissed documentation quality as "house style"; no perspective owned product-disclosure/ethics | a documentation-quality check on the code-reviewer pass and a "product/disclosure" concern in DESIGN or REVIEW | extend the code-reviewer perspective with a documentation-quality check; make disclosure an explicit DESIGN concern |
| session sustainability (obs 9) | the sprint shipped fully (9/9 pts) in one sitting with no lost state | a very long single session — adoption + a full sprint end to end — raises fatigue/error risk | no cadence guidance surfaced at the moment the session got long | (Inform) suggest a `/gse:pause` checkpoint when a session spans multiple phases |
| calibration (obs 10) | — | — | fewer than 2 `plan-summary.md` archives carry the metrics section | **skipped** — revisit once ≥ 2 archives carry `## Outcome Metrics` (threshold not met) |

### Closure Gate Outcome

- **Observations collected:** 10
- **Themes identified:** 6 (+ 1 calibration note, skipped — below threshold)
- **Route chosen:** **local export** (option 1) — `docs/sprints/sprint-01/methodology-feedback.md`; GitHub ticket proposals declined by the user.
- **References:**
  - `methodology-feedback.md`: produced (10 observations → 6 themes)
  - `compound-tickets-draft.yaml`: not produced (pending user Gate)

**Workflow ledger:** 11 raw observations from 3 axes condensed into 3 summary entries for cross-sprint trend analysis (Step 2.7).

## Axe 3: Competency Capitalization

_User's learning journey — update notes, competency map, propose next topics.
Aligned with compound.md activity §3 — Axe 3 (Competency Capitalization) steps._

**Profile read:** `it_expertise: beginner`, `decision_involvement: collaborative`, language `de` (chat) / `en` (artefacts), goals: AI-assisted development, Testing & verification, Git / version control.

### Learning Notes Updated / Created

| LRN- | Topic                | Source (sprint evidence) | Note file                         |
|------|----------------------|--------------------------|-----------------------------------|
| (proposed) | Acceptance-test-first (ATDD) | TASK-003 — acceptance tests written first, 3 red then green | `docs/learning/` — to create on user consent |
| (proposed) | Branch-per-task & the GSE branch model | sprint 1 — one branch per task, integration branch, merge to `main` | `docs/learning/` — to create on user consent |
| (proposed) | The GSE-One sprint lifecycle | HUG → adopt → collect → assess → plan → reqs → design → preview → tests → produce → review → fix → deliver | `docs/learning/` — to create on user consent |

> No `docs/learning/` folder exists yet; the notes are proposals, offered through the P14 preamble at the next activity start (see Proactive LEARN Proposals).

### Competency Map Updates

| Area                          | Before      | After       | Evidence            |
|-------------------------------|-------------|-------------|---------------------|
| ai-assisted-development       | not tracked | practising  | worked through the entire GSE-One lifecycle (HUG → adopt → a full sprint) and followed the Gates |
| testing                       | not tracked | aware       | reviewed the test strategy, requested/validated test concerns (E2E/coverage deferrals; treated missing docstrings as a defect) |
| git-version-control           | not tracked | aware       | sprint delivered with a branch per task; the user did not drive git directly (the agent did) |
| requirements-and-design       | not tracked | aware       | reviewed preview feedback and produced per-question-folder feedback (DEC-007) |

### Proactive LEARN Proposals

1. **Testing & verification** — write a learning note on acceptance-test-first (ATDD): how a REQ `Given/When/Then` becomes a failing test, then the code. Rationale: the user's own goal and directly demonstrated on TASK-003.
2. **Git / version control** — a note on branch-per-task, the integration branch and the merge to `main`. Rationale: the user's own goal; sprint 1 used the model end to end.
3. **AI-assisted development** — a note on the GSE-One lifecycle and how reviews/fixes close the loop. Rationale: the user's own goal and the sprint's dominant activity.

_Low-pressure suggestions — a P14 preamble will be offered at the next activity start._

## Integration Outcomes

*Populated by `/gse:integrate` (Axe 2 routing) — runs after COMPOUND. Empty until integration runs.*

### Submitted Issues

| Source observation | Target | Issue URL |
|---------------------|--------|-----------|
|                     |        |           |

### Deferred

| Source observation | Reason | Re-propose when |
|---------------------|--------|-----------------|
| calibration theme  | fewer than 2 `plan-summary.md` archives carry metrics | ≥ 2 archives carry `## Outcome Metrics` |

## Summary

### Key Metrics

| Metric                        | Value       |
|-------------------------------|-------------|
| Items completed               | 3 (TASK-001, TASK-002, TASK-003) |
| Complexity consumed           | 9 pts (budget 9 — 3 tasks × 3) |
| Review findings resolved      | 36 / 36 (1 HIGH, 12 MEDIUM, 23 LOW) |
| Learning notes generated      | 0 files written (3 proposed) |
| Health score delta            | final 8.9 / 10 (first sprint — no prior baseline) |

### Top 3 Takeaways

1. **A green PREVIEW scaffold is the cheapest way to de-risk a sprint** — validating the shell before PRODUCE removed rework, and the build check caught a 500 before a line of production code was written.
2. **Fabricated references are a real AI-integrity failure mode** — the HIGH finding (missing `LICENSE`/`NOTICE.md`) shows an artefact can assert something the repo cannot support; a deterministic "referenced target exists" check would catch it earlier.
3. **Late data-layout decisions cost budget** — deciding per-question folders at TESTS instead of DESIGN grew TASK-002 by 2 points; surfacing material layouts at DESIGN keeps the plan accurate.
