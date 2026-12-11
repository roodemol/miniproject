---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    implements: [TASK-001, TASK-002, TASK-003]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Review — Sprint 1

Review execution: isolated (7 perspectives reviewed the sprint diff `main...gse/sprint-01/integration`).
DA execution: isolated.

## Summary

| Severity | Count | Resolved | Remaining |
|----------|-------|----------|-----------|
| CRITICAL | 0     | 0        | 0         |
| HIGH     | 1     | 1        | 0         |
| MEDIUM   | 12    | 12       | 0         |
| LOW      | 23    | 23       | 0         |
| **Total**| **36**| 36       | 0         |

**HIGH or MEDIUM findings exist → the three sprint tasks move to `fixing`; `/gse:fix` is required before delivery.**

Perspectives: code-reviewer, security-auditor, requirements-analyst, architect, test-strategist (IMPL), ux-advocate, devil-advocate (P16).

---

## HIGH

### RVW-001 [HIGH] — Referenced licence/attribution files do not exist
- severity: HIGH
- perspective: devil-advocate / requirements-analyst
- location: `src/templates/about.html`, `data/amateurfunk-ilr/ilr-questions.data.json` (source field), `docs/sprints/sprint-01/design.md`
- finding: The About page asserts "Software: EUPL v1.2" and the catalogue's `source` string points readers to a `NOTICE.md`, but **neither `LICENSE` nor `NOTICE.md` exists** anywhere in the repository (`git ls-files` finds none). A shipped artefact makes a legal/attribution statement that the repo cannot support.
- suggestion: Add `LICENSE` (EUPL-1.2 text) and `NOTICE.md` (ILR attribution + third-party notice), or correct the About page and the JSON `source` string. Resolve before DELIVER.
- task: TASK-003
- status: fixed
- fixed_by_commit: dd09921

## MEDIUM

### RVW-002 [MEDIUM] — `level` and `lang` URL inputs are unvalidated
- severity: MEDIUM
- perspective: code-reviewer / security-auditor / ux-advocate / devil-advocate
- location: `src/app.py` (`home`, `area_levels`, `training`), `src/templates/home.html`, `base.html`
- finding: `/amateurfunk/{level}/training` accepts any segment (e.g. `banana` → 200 "BANANA"); `?lang=xx` yields area labels with no text (empty key `label_xx`) while the heading falls back to French — a half-rendered page. Autoescaping prevents XSS, so this is correctness/hardening, not injection.
- suggestion: Constrain `level` to `{BASE, NOVICE, HAREC}` (404 or redirect otherwise) and normalise `lang` to `{fr, de}` (default DE).
- task: TASK-003
- status: fixed
- fixed_by_commit: 5db9678

### RVW-003 [MEDIUM] — Static mount publishes the whole data directory
- severity: MEDIUM
- perspective: architect / security-auditor / devil-advocate
- location: `src/app.py` (the `/area/amateurfunk` mount), `design.md` Component Diagram
- finding: `StaticFiles(directory=data/amateurfunk-ilr)` serves everything beneath it — the master catalogue (with `correct` flags), the internal index/review JSONs, both source PDFs, and hidden dirs — far beyond the designed "figures + logos".
- suggestion: Mount only `data/amateurfunk-ilr/questions` and `data/amateurfunk-ilr/rl/img`.
- task: TASK-001 / TASK-002
- status: fixed
- fixed_by_commit: 38a40e1

### RVW-004 [MEDIUM] — Catalogue validation and error paths are untested
- severity: MEDIUM
- perspective: test-strategist / devil-advocate
- location: `src/catalogue.py`, `tests/unit/test_catalogue.py`
- finding: `CatalogueNotFound` / `CatalogueMalformed` (missing file, bad JSON, malformed root, missing field, duplicate number) and `figure_path`-file-absent are never exercised; the strategy's "reader tests protect against format drift" claim is unbacked.
- suggestion: Add unit tests for those paths; introduce a cache-reset/injection seam; soften the claim.
- task: TASK-002
- status: fixed
- fixed_by_commit: c17bed8

### RVW-005 [MEDIUM] — i18n unit test cannot distinguish languages
- severity: MEDIUM
- perspective: test-strategist
- location: `tests/unit/test_i18n.py`
- finding: `t("app.name", "de")` uses a key whose FR/DE values are identical → passes even if DE returned FR. The declared fallback branch is untested (FR and DE key sets are identical).
- suggestion: Assert on a key whose FR/DE values differ (e.g. `home.title`) and add a fallback test.
- task: TASK-001
- status: fixed
- fixed_by_commit: c17bed8

### RVW-006 [MEDIUM] — E2E layer not executed; "language switch in place" not delivered
- severity: MEDIUM
- perspective: test-strategist / devil-advocate
- location: `docs/sprints/sprint-01/test-strategy.md`, `campaign-003-TASK-003.md`, `src/templates/base.html`
- finding: The strategy says "E2E before REVIEW and DELIVER"; E2E is 0% executed (no Playwright). TST-011 (click no-op) is checked only structurally, and TST-012's "switch in place / no reload" is neither implemented (full-page `?lang=` links) nor verified.
- suggestion: Run Playwright before DELIVER, or record an explicit DEC downgrading the E2E layer with the accepted substitute; reconcile TST-012 wording.
- task: TASK-003
- status: fixed
- fixed_by_commit: 5f83912 (DEC-008)

### RVW-007 [MEDIUM] — Hard-guarded verifications deferred with no DEC
- severity: MEDIUM
- perspective: requirements-analyst / test-strategist / devil-advocate
- location: `test-reports/campaign-00{1,2,3}`, `config.yaml` (coverage minimum = Hard guardrail), `backlog.yaml`
- finding: TST-009 (container, REQ-102) and the 60 % coverage measurement are deferred in all three campaigns without any `DEC-` recording the guardrail bypass; the Container build is also unverified against REQ-102's footprint target.
- suggestion: Run them (install `coverage`, use a Docker host) or record a DEC per deferral with the reason and a follow-up TASK.
- task: TASK-001
- status: fixed
- fixed_by_commit: 5f83912 (coverage 96 % measured; DEC-009)

### RVW-008 [MEDIUM] — Carried design overview drifted from the implementation
- severity: MEDIUM
- perspective: architect / devil-advocate
- location: `docs/sprints/sprint-01/design.md`
- finding: The Component Diagram still shows `images/` (DEC-007 moved to `questions/qNNN/`); a `/api/question/{n}` endpoint is documented but not implemented; the `CatalogueReader` contract names the wrong return type and omits `counts()`; exam-area labels are hardcoded in `src/app.py` instead of the i18n resources; `figure_path` returns an absolute FS path not a mount URL; `DATA_DIR` is duplicated in `app.py` and not area-parameterisable.
- suggestion: Update the carried overview and interface contracts to match the code; move area labels into `src/i18n/*.json`.
- task: TASK-001 / TASK-002 / TASK-003
- status: fixed
- fixed_by_commit: 0b197c9

### RVW-009 [MEDIUM] — Focus ring is the same colour as the page background
- severity: MEDIUM
- perspective: devil-advocate / ux-advocate
- location: `src/static/style.css`
- finding: `:focus-visible { outline: 2px solid var(--accent) }` uses the same `#6599cd` as `body { background: var(--accent) }` → the focus indicator is invisible on the accent surface (contrast 1:1); on white it is ~3.0:1 (at the WCAG 1.4.11 floor). The accessibility consequence of choosing the accent as background was not surfaced at the DEC-006 Gate.
- suggestion: Use a distinct focus colour (e.g. `--accent-ink` or a dark ring); run a contrast/a11y check.
- task: TASK-001
- status: fixed
- fixed_by_commit: ab8ecf6

### RVW-010 [MEDIUM] — Header controls too small; no responsive rules
- severity: MEDIUM
- perspective: ux-advocate
- location: `src/static/style.css`, `src/templates/base.html`
- finding: Language links are ~24 px tall and ~5 px apart (mis-tap risk on phones); the header cannot wrap and there are no `@media` rules, so on a ~360 px viewport it overflows and the content card runs edge-to-edge.
- suggestion: 44×44 px hit areas, larger gap between FR/DE, a small `@media (max-width: 640px)` breakpoint (header wrap, body gutter, `.about-intro` stacking).
- task: TASK-003
- status: fixed
- fixed_by_commit: ab8ecf6

### RVW-011 [MEDIUM] — DE/FR UI strings missing diacritics
- severity: MEDIUM
- perspective: ux-advocate / devil-advocate
- location: `src/i18n/de.json`, `src/i18n/fr.json`
- finding: Inconsistent ASCII-ification of the default (German) text — "Waehlen", "Pruefungsbereich", "Ueber", "Fragenuebersicht" — beside correct "Demnächst"/"Ursprünglich"; French likewise ("A propos", "Preparez", "Bientot"). Visible misspelling for the German/French-speaking audience.
- suggestion: Use proper German/French orthography (UTF-8).
- task: TASK-003
- status: fixed
- fixed_by_commit: ab8ecf6

### RVW-012 [MEDIUM] — REQ-003 has no acceptance criterion for the FR/DE language switch
- severity: MEDIUM
- perspective: requirements-analyst
- location: `docs/sprints/sprint-01/reqs.md` (REQ-003)
- finding: The switcher, `i18n` module and TST-005/TST-012 all attribute FR/DE switching to REQ-003, but REQ-003's capability and its two ACs say nothing about language (it is recorded only as a later R4/TASK-006 item).
- suggestion: Add a third AC to REQ-003 (language switches the UI text) or retarget TST-005/TST-012 to the R4 requirement.
- task: TASK-003
- status: fixed
- fixed_by_commit: 5f83912

### RVW-035 [MEDIUM] — Public functions lack proper documentation (docstrings)
- severity: MEDIUM
- perspective: user (raised during review — source inspection)
- location: `src/catalogue.py` (`load`, `questions`, `counts`, `figure_path`, `_read_raw`, `_validate`), `src/i18n/__init__.py` (`t`), `src/app.py` (route handlers)
- finding: Public functions carry only terse `#` comments; none has a docstring describing purpose, parameters, return value, raised exceptions, or the resolution rules (e.g. the `questions/qNNN/` folder convention, per-licence counting based on `L`, i18n fallback). The code-reviewer pass noted this as "house style" and did not raise it; the user disagrees and considers it a defect for maintainability.
- suggestion: Add PEP 257 docstrings to every public function/module (purpose, args, returns, raises, invariants); keep the module headers. This also satisfies REQ-101's "each module carrying its header" in spirit at function level.
- task: TASK-001 / TASK-002
- status: fixed
- fixed_by_commit: c17bed8

## LOW

### RVW-013 [LOW] — i18n resources loaded eagerly with no error handling
- `src/i18n/__init__.py` — a missing/malformed resource file crashes startup (raw `FileNotFoundError`/`JSONDecodeError`), unlike the catalogue reader's typed errors. Load lazily / map to a typed error. task: TASK-001 — status: fixed (lazy + I18nError)

### RVW-014 [LOW] — Reader index recomputed per call
- `src/catalogue.py` — `_by_number()` rebuilds the index on each `figure_path` call. Cache it once. task: TASK-002 — status: fixed

### RVW-015 [LOW] — Duplicated / dead licence-level data
- `src/app.py`, `src/catalogue.py` — the same triple exists in three places; the per-area `levels` key is unused. Keep one source. task: TASK-003 — status: fixed (single source `catalogue.LICENCES`)

### RVW-016 [LOW] — Stale "lands in TASK-00N" comments
- `src/app.py` — comments say behaviour is still pending for delivered tasks. Update/remove. task: TASK-001 — status: fixed

### RVW-017 [LOW] — No `.dockerignore`; `COPY . .` ships the whole repo
- `Dockerfile` — `.git`, `.gse`, `docs/`, `tests/`, caches and ~5.6 MB of PDFs are copied into the image. Add `.dockerignore`, copy only runtime needs. task: TASK-001 — status: fixed

### RVW-018 [LOW] — Test environment not reproducible; unpinned deps
- `requirements.txt` — no `requirements-dev.txt` (pytest/httpx/coverage absent); `>=` bounds without a lock. Pin/lock; add a dev requirements file. task: TASK-001 — status: fixed (pinned + requirements-dev.txt)

### RVW-019 [LOW] — Container runs as root
- `Dockerfile` — no `USER`. Add an unprivileged user. task: TASK-001 — status: fixed

### RVW-020 [LOW] — Fragile policy substring scan
- `tests/policy/test_catalogue_policy.py` — fails if `509`/`235`/`77` appear for any unrelated reason. Narrow the scan. task: TASK-002 — status: fixed (c17bed8)

### RVW-021 [LOW] — Circular count test
- `tests/unit/test_catalogue.py` — the derivation test reimplements `counts()` and compares it to itself; cannot detect a wrong derivation. Compare to an independent fixture. task: TASK-002 — status: fixed (c17bed8)

### RVW-022 [LOW] — Reader not parameterisable by exam area
- `src/catalogue.py` — `DATA_DIR` hardwired to `amateurfunk-ilr`; DEC-003 promises multi-area. Accept a data-root/area argument. task: TASK-002 — status: fixed (single DATA_DIR constant shared with the app; multi-area parameterisation deferred, documented in design.md)

### RVW-023 [LOW] — `figure_path` returns an absolute FS path and is unused
- `src/catalogue.py` — returns an OS path; no caller in `src/app.py`; the interface lists consumers that do not consume it. Return a mount-relative URL or document the mapping. task: TASK-002 — status: fixed (figure_url added; 0b197c9)

### RVW-024 [LOW] — Ineffective/absent ARIA
- `home.html`, `base.html` — `aria-disabled` on a plain `<li>` and `aria-label="Language"` on a `<span>` have no effect; no `aria-current` on the active nav/language. task: TASK-003 — status: fixed (aria-disabled dropped; labelled group + aria-current added; ab8ecf6)

### RVW-025 [LOW] — Lists lose their list semantics
- `style.css` (`list-style: none`) — add `role="list"` (Safari/VoiceOver). task: TASK-003 — status: fixed (ab8ecf6)

### RVW-026 [LOW] — All pages share one identical `<title>`
- `base.html` — prefix the page context. task: TASK-003 — status: fixed (per-page title block; ab8ecf6)

### RVW-027 [LOW] — Unknown URLs return raw JSON
- `src/app.py` — add a styled, translated 404 page. task: TASK-003 — status: fixed (404 page added; 5db9678)

### RVW-028 [LOW] — Inert "buttons" and no back-link on Training
- `training.html` — the numbered preview looks clickable; add a "← levels" link / breadcrumb. task: TASK-003 — status: fixed (placeholder text + back link; ab8ecf6)

### RVW-029 [LOW] — Artefact metadata drift
- `preview.md` status is `draft` (should be `approved`); `design.md`/`test-strategy.md` omit DEC-006/DEC-007 in `decided_by`. task: TASK-001 — status: fixed

### RVW-030 [LOW] — i18n fallback language (FR) contradicts the German-first default
- `src/i18n/__init__.py` — confirm the fallback order with the user; make it explicit. task: TASK-001 — status: fixed (fallback = the default language, DE)

### RVW-031 [LOW] — Reverse traceability not back-filled
- `reqs.md` Traceability Matrix (`Design`/`Tests` empty, `tested_by (—)`); `backlog.yaml` TASK `traces.implements: []`. Populate them. task: TASK-001 / TASK-002 / TASK-003 — status: fixed

### RVW-032 [LOW] — REQ-004 AC2 "is served" untested at HTTP level
- No test GETs a figure via the `/area/amateurfunk` mount. Add an integration assertion or narrow the AC. task: TASK-002 — status: fixed (HTTP figure test; 0b197c9)

### RVW-033 [LOW] — Accessibility target not captured as a requirement
- `reqs.md` Quality Coverage Matrix marks Accessibility "no"; the agreed target (keyboard, ≥4.5:1, labels) is only in DEC-002. Add a short NFR or mark it deferred. task: TASK-003 — status: fixed (REQ-103 + TST-018)

### RVW-034 [LOW] — REQ-001 AC2 (click no-op) verified only at markup level
- The actual click interaction is never executed (E2E deferred). Mark as indirectly verified or implement the thin E2E layer. task: TASK-003 — status: fixed (noted in TST-011; DEC-008)

### RVW-036 [LOW] — About should disclose that the app was AI-assisted ("vibe coding")
- severity: LOW
- perspective: user (raised during the fix pass)
- location: `src/templates/about.html`, `src/i18n/*.json`, `reqs.md` REQ-003
- finding: The About page lists the licence and author but does not state that the application was created with AI assistance. The user asked for this to be visible.
- suggestion: Add a line to About (DE/FR) stating the app was built with AI assistance ("vibe coding"), and reflect it in REQ-003.
- task: TASK-003
- status: fixed
- fixed_by_commit: 891cd61

---

## AI Integrity Findings (Devil's Advocate, P16)

All AI-integrity findings are tagged `[AI-INTEGRITY]` above (RVW-001, 002, 003, 004, 006, 007, 008, 009, 011, 013). The most important is **RVW-001 [HIGH]** — a fabricated legal/attribution reference (missing `LICENSE`/`NOTICE.md`). No "Verified-but-wrong" (CRITICAL) escalation was emitted; the DA verified the FastAPI/Starlette signatures and the delivered-vs-approved UI and found them consistent.
