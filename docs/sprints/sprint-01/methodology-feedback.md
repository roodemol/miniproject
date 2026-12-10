---
gse:
  type: methodology-feedback
  sprint: 1
  created: "2026-12-10"
  status: exported
---

# Sprint 1 — Methodology Feedback

> Local export (routing: user chose local-only at the Axe 2 closure Gate). Share manually via any channel.

## Summary

Ten observations from sprint 1 grouped into **6 themes**. The sprint ran the full lifecycle
(HUG → adopt → COLLECT → ASSESS → PLAN → REQS → DESIGN → PREVIEW → TESTS → PRODUCE ×3 → REVIEW →
FIX → DELIVER) in a single session, with one review pass and one fix pass closing all 36 findings.
The headline friction is **guardrail deferrals without a record** and **carried-artefact drift**
after an in-sprint design change.

## Observations grouped by theme

### Theme 1: A deferred Hard guardrail needs a first-class record at the point of deferral

**Observation:** Two guardrailed verifications could not run in the environment — the container
build (TST-009, REQ-102) and the code-coverage minimum — and were marked "deferred" only in free-text
campaign notes across all three PRODUCE runs. The devil's advocate had to reconstruct the missing
record during REVIEW, and a DEC (DEC-009) was only written later at FIX time.
**Sources:** `test-reports/campaign-00{1,2,3}`, RVW-007, DEC-009.
**Proposed improvement:** when a Hard guardrail cannot be satisfied, prompt for its DEC at the point
of deferral (in PRODUCE), not at REVIEW/FIX. The exit already exists (Blocks and their exits) — it is
just applied too late.

### Theme 2: Carried artefacts drift after an in-sprint design change

**Observation:** DEC-007 (per-question folders) was taken during TESTS; the carried Component Diagram
and the `CatalogueReader` interface contract in `design.md` kept the old `images/` layout and the old
return types until the architect flagged it at REVIEW (RVW-008). The same document then contradicted
itself (Data Model updated, overview not).
**Sources:** RVW-008, DEC-007, architect perspective.
**Proposed improvement:** when a `DEC-` shapes a carried section of `design.md` (`Architecture
Overview`, `Component Diagram`, `Interface Contracts`, `Data Model`, `Shared State`, `Technology
Choices`), the recording activity should flag those sections for update — a checklist line, not a new gate.

### Theme 3: Mid-sprint scope growth is handled, but manually

**Observation:** DEC-007 grew TASK-002 from 1 to 3 points during TESTS. It was handled correctly via
`plan.yaml.coherence.scope_changes` + budget update, but the backlog `complexity`, the plan budget
(`total`/`remaining`) and the branch naming were edited by hand in separate steps.
**Sources:** `plan.yaml.coherence.scope_changes`, TASK-002.
**Proposed improvement:** a small "adjust task size" affordance that updates the TASK complexity and
the plan budget in one operation, recording the scope change automatically.

### Theme 4: Artefact frontmatter metadata is easy to leave stale

**Observation:** `preview.md` stayed `status: draft` after being approved, and `design.md` /
`test-strategy.md` omitted DEC-006/DEC-007 in `decided_by` — caught only by the devil's advocate
(RVW-029). A deterministic project-audit check would catch these without an LLM pass.
**Sources:** RVW-029, DA perspective.
**Proposed improvement:** extend `project-audit.py` with a frontmatter-consistency check (an approved
artefact whose `status` is still `draft`; a `DEC-` that names an artefact not listed in its `decided_by`).

### Theme 5: Localised resource files were ASCII-fied

**Observation:** the German and French UI strings were written with ASCII substitutions
("Waehlen", "Pruefungsbereich", "Ueber"; "Bientot", "A propos") while the same files also used correct
diacritics — a visible defect for the German/French-speaking audience, later fixed (RVW-011).
**Sources:** RVW-011, ux-advocate + DA perspectives.
**Proposed improvement:** a validation rule (or generator hint) that flags non-ASCII target languages
whose resource files lack the expected diacritics — cheap, deterministic, and it protects exactly the
audience the i18n layer exists for.

### Theme 6: `branch-only` + untracked inputs needs explicit guidance

**Observation:** the project imported large untracked inputs (`data/`). Under `branch-only`, several
small workarounds were needed: choosing `branch-only` over the Full-mode default `worktree` because
worktrees cannot see untracked data; deferring the merge of each finished task branch into the
integration line before the next dependent task; and one `.git/index.lock` collision when git commands
were chained in a single shell call.
**Sources:** DEC on `git.strategy`; FIX/DELIVER steps; conversation.
**Proposed improvement:** a short guidance note for `branch-only` when inputs are untracked (when to
copy them into the tree, when to commit them first), and a recommendation to serialise git commands
(no chained `add && commit` in one shell invocation) to avoid index-lock races.

## Calibration note

Only one `plan-summary.md` archive exists (sprint 1), below the ≥ 2 threshold for the calibration
falsifiability review — **skipped**, as the skill prescribes.
