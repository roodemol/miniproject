---
gse:
  type: compound
  sprint: 3
  branch: gse/sprint-03/integration
  traces:
    derives_from: [RVW-037, RVW-051]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Capitalization — Sprint 3

> **Alignment report:** [alignment.md](alignment.md) — requirements ↔ tests check and next-sprint carry-over, written by `/gse:compound` Step 4.5 — Sprint Consolidation.

## Axe 1: Project Capitalization

_What was learned during this sprint that improves future production._

### What Went Well

| Item | Impact | Reusable? |
|------|--------|-----------|
| ATDD for the new slice (acceptance tests written first, seen red, then implemented) | kept REQ-005/006 honest; the tests became the review oracle | yes |
| The review's independent-oracle approach (raw catalogue JSON) | caught that the categories API was only snapshot-tested (RVW-044) | yes |
| Caching resolved asset URLs next to the existing figure cache | one contract, no per-request stat (RVW-047/052) | yes |
| The reconcile-before-deliver move | recovered a messy split without losing work | yes |

### What Could Be Improved

| Item | Root Cause | Action |
|------|-----------|--------|
| Sprint ran 8/3 points | ad-hoc user requests after DEC-016, un-gated at the time | gate ad-hoc additions at PLAN; keep the 3-point shape |
| Records committed on `main` while code lived on the branch | mid-sprint commits made on the wrong branch (record-only exemption of `protect_main`) | keep all sprint writes on the sprint branch; review the exemption |
| Backlog/plan lagged behind git | status written out of band | reconcile state at each activity closure |

### Patterns Discovered

1. **Single source of truth for the domain rule** — one `_questions_of` predicate feeds both the filter and the categories count, and `_validate` enforces `cat == catid` (RVW-045).
2. **Shared UI mark helper** — `session.statusMark`/`answerLetter` keep the non-colour cues and the A–D mapping in one DOM-free place, unit-tested with `node --test` (RVW-038/046).
3. **URL as the state carrier** — carrying the chosen categories in the query string (and letting the language switch preserve it) removed a whole class of stale-storage bugs (RVW-037).

### Best Practices Confirmed

1. **Independent oracle in tests** — comparing the API against the raw data file, not a hand-written snapshot, is what makes coverage claims trustworthy (S2-008, RVW-044).
2. **Defence in depth at the mount** — the withheld `question.png` is blocked in middleware because a static directory mount exposes everything under it (RVW-050).

### Technical Debt

| Debt item | Impact | Remediation |
|-----------|--------|-------------|
| E2E browser layer still absent (TASK-010, DEC-008) | page-level rendering untested in CI | land the Playwright layer next sprint |
| Sprint-1 `test-strategy.md` uses `**Source:**`, not `**Validates:**` | `project-audit.py` reports REQ-101 as uncovered (false positive) | normalise the heading when that file is next touched |
| `session.js` persistence now stores answer-order permutations | slightly more state to keep in step | covered by unit tests; revisit if it grows |

### Learning Notes Generated

| Note | Topic | Trigger |
|------|-------|---------|
| (proposed) Git branch hygiene | keeping state and code on one branch | the main/integration split this sprint |

## Axe 2: Methodology Capitalization

_What worked and what did not in the GSE-One methodology itself this sprint._

### Observations Gathered

| Observation | Source | Theme | Severity |
|-------------|--------|-------|----------|
| Sprint-3 record commits landed on `main` while the code lived on the integration branch; the review's devil's advocate retracted two claims because of it and a reconcile was required | review.md §P16, conversation | branch/record hygiene | HIGH |
| Sprint consumed 8/3 points; DEC-016 gated 5/3 but the later TASK-016/017/018 additions had no fresh budget Gate (only DEC-018, retrospective) | RVW-051, DEC-016, DEC-018 | budget/Gate discipline | HIGH |
| Governance state lagged git (TASK-015 `planned` vs committed/merged; plan workflow still `produce` after PRODUCE was done) | review.md §P16, status/plan files | state-vs-git consistency | MEDIUM |
| Sprint-1 TST definitions use `**Source:**`; later sprints use `**Validates:**` → `project-audit.py` reports REQ-101 as uncovered | AUD-001, sprint-01 `test-strategy.md` | cross-sprint format drift | MEDIUM |
| The whole project (HUG, adopt, 3 sprints) ran on one day; sprint 3 packed 8 activities + a 25-finding review + fix into ~3h | coach sustainability axis | session sustainability | MEDIUM |
| E2E level declared in the strategy but still deferred; page-level ACs (RVW-043/046) had no automated coverage | TASK-010/DEC-008, RVW-043/046 | deferred test layer | LOW |

### Themes (Consolidated)

| Theme | Effective practices | Friction points | Missing capabilities | Improvement proposal |
|-------|---------------------|-----------------|----------------------|----------------------|
| Branch/record hygiene | reconciliation before delivery worked; backup tags made it safe | record commits can land on `main` mid-sprint (record-only `protect_main` exemption) | a clearer rule/banner that all sprint writes go on the sprint branch | keep `protect_main` covering state/record commits too, or warn on any `main` commit during an active sprint |
| Budget/Gate discipline | DEC-016 caught the first overrun | ad-hoc additions after a Gate are not re-gated | a lightweight re-gate for post-plan additions | require a short budget Gate for any addition after PLAN when over cap |
| State-vs-git consistency | closure updates fixed it | TASK/plan lag git between closures | automated check at closure | extend the closure check to flag TASK-status vs git divergence |
| Cross-sprint format drift | clean carry-over of reqs/design/tests | older TST format hides coverage from the audit | format-tolerant audit | make `project-audit.py` accept `**Source:**` as long as later `**Validates:**` |
| Session sustainability | single-day shipping possible | very long single session; fatigue risk | — (user choice) | encourage `/gse:pause` between activities |
| Deferred test layer | strategy explicitly records deferrals | E2E keeps slipping | a forcing function | schedule TASK-010 in the next sprint |

### Closure Gate Outcome

- **Observations collected:** 6
- **Themes identified:** 6
- **Route chosen:** local export
- **References:**
  - `methodology-feedback.md`: produced
  - `compound-tickets-draft.yaml`: not produced

## Axe 3: Competency Capitalization

_User's learning journey._

### Learning Notes Updated / Created

| LRN- | Topic | Source (sprint evidence) | Note file |
|------|-------|--------------------------|-----------|
| (proposed) | Git branch hygiene — keeping code and records on one branch | the main/integration split and its reconcile | offered at the next activity start via `/gse:learn` |

### Competency Map Updates

| Area | Before | After | Evidence |
|------|--------|-------|----------|
| git-version-control | aware | practising | chose merge strategies for delivery, followed the reconcile, accepted branch cleanup |
| requirements-and-design | practising | practising | steered scope (accepted over-budget additions), reviewed the intent of AC changes |
| testing | practising | practising | accepted the review's test-gap findings and the new coverage |

### Proactive LEARN Proposals

1. **Git branch hygiene** — the sprint's split (records on `main`, code on the branch) is a teachable moment; a short note on "keep one branch per sprint and commit records with the code" would prevent the recurrence.

## Integration Outcomes

*Populated by `/gse:integrate` (Axe 2 routing) — runs after COMPOUND.*

### Submitted Issues

| Source observation | Target | Issue URL |
|---------------------|--------|-----------|
| — (route: local export only) | — | — |

### Deferred

| Source observation | Reason | Re-propose when |
|---------------------|--------|-----------------|
| branch/record hygiene | route chosen: local export only | if the theme recurs, propose a ticket |
| budget/Gate discipline | route chosen: local export only | if the theme recurs |

## Summary

### Key Metrics

| Metric | Value |
|--------|-------|
| Items completed | 5 tasks |
| Complexity consumed | 8 pts (cap 3 — over, DEC-016/018) |
| Review findings resolved | 25 / 25 (1 HIGH, 14 MEDIUM, 10 LOW) |
| Learning notes generated | 1 proposed (git branch hygiene) |
| Health score delta | 8.9 (sprint 2 close) → 8.6 (sprint 3 close) |

### Top 3 Takeaways

1. **The reconcile was the win of the sprint** — a split repository was recovered with zero loss, but it should never have happened: keep state and code on the sprint branch.
2. **Independent oracles keep test claims honest** — comparing the API to the raw catalogue found real gaps a snapshot would have hidden.
3. **Ad-hoc scope creeps past Gates** — three small user additions after DEC-016 took the sprint to 8/3; a short re-gate would have kept it visible.
