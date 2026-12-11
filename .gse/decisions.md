# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

## Format

Each DEC-NNN entry follows this canonical structure — the single DEC format; activities and spec §11.2 — Format follow it. The `sprint:` field is REQUIRED — it lets `/gse:compound` Axe 2 filter entries by sprint.

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

## DEC-001 — Visual identity and branding

- **Sprint:** 1
- **Type:** cosmetic
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Use accent colour sRGB #6599cd, keep the home screen neutral, and show the RL logo inside the amateur-radio area.
- **Context:** OQ-001 asked for the baseline look-and-feel. The user provided a direct specification rather than choosing among generated options.
- **Options considered:** the user supplied the specification directly (accent #6599cd, neutral home screen, RL logo inside the amateur-radio area).
- **Chosen:** accent sRGB #6599cd; neutral home screen; RL logo (of the two provided GIFs) shown only inside the amateur-radio area.
- **Rationale:** keeps the subject-neutral platform home plain while giving the amateur-radio area its sponsor (RL) branding.
- **Consequence horizon:**
  - **Now:** CSS accent token + logo placement in the amateur-radio area.
  - **3 months:** the accent is a reusable theme token; a new exam area can carry its own branding without renaming the app.
  - **1 year:** brand-neutral platform home with per-area branding.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [OQ-001, REQ-001, REQ-003]
  - impacts: [DES-004, TASK-003]
  - supersedes: []
- **Status:** superseded by DEC-006
- **Decided by:** user

## DEC-002 — Accessibility target

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Target "solid basics" accessibility — keyboard operability, colour contrast >= 4.5:1, labelled interactive controls; no formal WCAG certification claimed.
- **Context:** OQ-002 asked what accessibility level the app should aim for.
- **Options considered:** (1) solid basics (recommended), (2) full WCAG 2.1 AA, (3) no specific target.
- **Chosen:** solid basics.
- **Rationale:** proportionate to a small exam trainer for a single learner; keeps review effort focused on the study flow; can be raised to WCAG AA later without rework.
- **Consequence horizon:**
  - **Now:** keyboard-usable controls, adequate contrast, labels on interactive elements.
  - **3 months:** a consistent baseline to extend if the audience widens.
  - **1 year:** upgrade path to WCAG 2.1 AA remains open.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [OQ-002, REQ-101]
  - impacts: [DES-004, TASK-003]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-003 — Application architecture

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Build one FastAPI application that serves server-rendered Jinja2 pages plus a small JSON API for the question catalogue; keep FR/DE UI text in separate resource files, away from application logic.
- **Context:** The requirements document fixes the stack (FastAPI + HTML pages via Jinja2 + JSON API); the design has to turn that into a concrete module layout.
- **Options considered:** not applicable (Inform tier)
- **Rationale:** matches the course stack and the requirements; server-rendered pages keep the UI simple and robust; the JSON API feeds the client-side study modes; separate language files keep i18n out of the logic (eases the FR/DE requirement).
- **Consequence horizon:**
  - **Now:** a single deployable app with pages + catalogue API.
  - **3 months:** new pages reuse the same layout and language files.
  - **1 year:** additional exam areas plug in as data folders.
- **Reversibility:** Medium cost
- **Traces:**
  - derives_from: [REQ-001, REQ-003, REQ-004, REQ-101, REQ-102]
  - impacts: [DES-001, TASK-001, TASK-003]
  - supersedes: []
- **Status:** accepted
- **Decided by:** agent

## DEC-004 — Catalogue data model and reader

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Load the catalogue from data/amateurfunk-ilr/ilr-questions.data.json through a dedicated reader module, and resolve a question's figure by its number under data/amateurfunk-ilr/images/<qn>/.
- **Context:** REQ-004 requires the 509 questions and their figures to be loaded and served.
- **Options considered:** not applicable (Inform tier)
- **Rationale:** keeps data access in one module (testable, reusable by pages and API); the question number is the natural key shared by catalogue and figures.
- **Consequence horizon:**
  - **Now:** one reader serving both the pages and the API.
  - **3 months:** new study modes read the same model.
  - **1 year:** additional exam areas reuse the reader with a different data folder.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [REQ-004]
  - impacts: [DES-002, TASK-002]
  - supersedes: []
- **Status:** superseded by DEC-007
- **Decided by:** agent

## DEC-005 — Stateless navigation and session state

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Carry the selected exam area and licence level in the URL (path segments) instead of server-side session state; keep per-user progress in the browser (localStorage) as required for the later increment.
- **Context:** REQ-001/REQ-002 need the chosen area and level to be known across pages, while this increment stores no server-side data.
- **Options considered:** not applicable (Inform tier)
- **Rationale:** a stateless server is simpler to run and deploy; URLs stay shareable; no database is written, consistent with the requirements.
- **Consequence horizon:**
  - **Now:** pages derive area/level from the URL.
  - **3 months:** progress and the last selection persist in the browser.
  - **1 year:** a server-side account option could be added without changing the URL scheme.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [REQ-001, REQ-002]
  - impacts: [DES-003, TASK-003]
  - supersedes: []
- **Status:** accepted
- **Decided by:** agent

## DEC-006 — Visual identity revision after preview feedback

- **Sprint:** 1
- **Type:** cosmetic
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:preview
- **Branch:** gse/sprint-01/integration
- **Decision:** the page background is the accent colour sRGB #6599cd (with a white content card on top); the app starts in German (DE) with an FR/DE switcher; the RL logo appears top-left next to "Exam Navigator" inside the amateur-radio area; the About page carries a short explanation, the RL logo, the founder note ("originally developed for the RL – Réseau Luxembourgeois") and the author "Gilles Risch - LX3GR".
- **Context:** preview feedback — the first scaffold was French-only, white-backgrounded, and lacked the RL logo and the author; the user revised the visual identity.
- **Options considered:** the user provided the revision directly.
- **Chosen:** background = accent #6599cd; default UI language German; RL logo in the amateur-radio header and on About; About explanation + founder note + author.
- **Rationale:** gives the app its intended RL brand presence and a bilingual default, improving recognisability.
- **Consequence horizon:**
  - **Now:** coloured page background, header logo, About content, German default.
  - **3 months:** per-area branding can reuse the same accent/logo tokens.
  - **1 year:** the platform home is no longer strictly neutral — a per-area theme boundary should be defined.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [OQ-001, REQ-001, REQ-003]
  - impacts: [DES-004, TASK-003]
  - supersedes: [DEC-001]
- **Status:** accepted
- **Decided by:** user

## DEC-007 — Per-question data folders

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:tests
- **Branch:** gse/sprint-01/integration
- **Decision:** every question's materials live in `data/amateurfunk-ilr/questions/qNNN/` (NNN zero-padded to 3 digits, e.g. `q034`); the JSON `image` field names the figure file inside that folder (e.g. `figure.png`); the catalogue reader resolves materials from the question's folder.
- **Context:** the figures currently live in `data/amateurfunk-ilr/images/<qn>/` while the catalogue is elsewhere; the user wants one folder per question so future materials (explanations, audio) have an obvious home and their presence can be tested.
- **Options considered:** (A) per-question folders `questions/qNNN/` — clean, testable, extensible; (B) keep `images/<qn>/` plus an existence test only — no migration; (C) hybrid — per-question folders only when extra materials exist.
- **Chosen:** Option A.
- **Rationale:** clean per-question ownership; trivial existence tests; a natural home for future materials; the migration is small and mechanical.
- **Consequence horizon:**
  - **Now:** migrate the figure files, update the 68 image references in the JSON; TASK-002 grows (1 → 3 pts).
  - **3 months:** explanations/audio attach to a question without a new convention.
  - **1 year:** consistent per-question packaging reused for new exam areas.
- **Reversibility:** Medium cost
- **Traces:**
  - derives_from: [REQ-004]
  - impacts: [DES-002, TASK-002]
  - supersedes: [DEC-004]
- **Status:** accepted
- **Decided by:** user

## DEC-008 — Browser E2E layer deferred for sprint 1

- **Sprint:** 1
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-01/fix/review-fixes
- **Decision:** Deliver sprint 1 without executing the browser E2E layer (TST-010..013); the acceptance criteria are verified at the integration level (FastAPI `TestClient`) instead.
- **Context:** No browser / Playwright in this environment; the strategy declares "E2E before REVIEW and DELIVER" (RVW-006).
- **Options considered:** install Playwright and run the E2E; accept the integration-level substitute and record the deviation.
- **Chosen:** accept the substitute and record this deviation (exit of the strategy's Hard ordering).
- **Rationale:** the four scenarios (navigation, inert disabled area, level→training, About) are covered at the integration level; the only uncovered nuance is a *true in-place* language switch, which belongs to R4 (TASK-006, sprint 2) and is not a sprint-1 requirement.
- **Consequence horizon:**
  - **Now:** no browser-level regression net this increment.
  - **3 months:** add Playwright when the UI grows (R3 study modes).
  - **1 year:** E2E expected for the full study flow.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [RVW-006]
  - impacts: [TASK-003, TASK-006]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-009 — Container test deferred; coverage now measured

- **Sprint:** 1
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-01/fix/review-fixes
- **Decision:** Deliver with the container test (TST-009, REQ-102) deferred until a Docker-capable host; the code-coverage target is now measured (**96 %**, minimum 60 %) instead of deferred.
- **Context:** No Docker in the environment; the coverage tool was missing and the 60 % minimum is a Hard guardrail (RVW-007).
- **Options considered:** run TST-009 on a Docker host now; measure coverage and record the container deferral with a follow-up.
- **Chosen:** coverage measured now (`pytest-cov`); container deferral recorded, to be verified at DELIVER/CI.
- **Rationale:** coverage is measurable here and closes that half of the gap; the container build is environment-blocked, so it is deferred with an explicit record rather than a silent skip.
- **Consequence horizon:**
  - **Now:** container build/listen unverified.
  - **3 months:** verify in CI or on the deploy host.
  - **1 year:** container is part of the release gate.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [RVW-007]
  - impacts: [TASK-001]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-010 — Advisor ticket #1 accepted: thinnest end-to-end slice is sprint 2

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Decision:** Sprint 2 delivers the thinnest end-to-end slice: answer **mcsa** questions within one licence level, in random order, shuffled answers, immediate correct/incorrect feedback (TASK-012). The match-text / open-text types (TASK-004 narrowed) and the remaining study modes (TASK-005 narrowed + TASK-013 split) follow as later slices.
- **Context:** Advisor ticket #1 observed that after sprint 1 a visitor could pick a level and then do nothing — no route serves a question, so the demo needs a candidate who answers.
- **Options considered:** (1) accept the thin slice; (2) keep the original larger R2+R3 scope; (3) discuss.
- **Chosen:** Option 1.
- **Excluded alternative:** the larger R2+R3 scope (the original TASK-004 + TASK-005) — excluded because the closure would still have nothing answerable and the course budget is 3 points (§P8).
- **Rationale:** makes `main` demoable (a candidate answers a question); mcsa is 88 % of the catalogue; small sprints keep each deliverable showable.
- **Consequence horizon:**
  - **Now:** one answerable question flow; the other types/modes remain in the pool.
  - **3 months:** the remaining slices land one by one, each demoable.
  - **1 year:** the full four-mode trainer, built from small verified slices.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: ["https://github.com/roodemol/miniproject/issues/1"]
  - impacts: [TASK-012, TASK-004, TASK-005, TASK-013]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-011 — Advisor ticket #2 accepted: sprint budget 3, pool tasks sized

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Decision:** the sprint budget is lowered from 10 to **3** complexity points (the course sprint size); every pool task is sized and any task above 3 points is split into showable slices (TASK-004 narrowed; TASK-005 split → TASK-013).
- **Context:** Advisor ticket #2 — sprint 1 consumed 9 points in one sitting; the four open tasks had `complexity: null`; each of TASK-004/005/006 covered a whole requirement.
- **Options considered:** (1) lower the budget and split; (2) keep 10; (3) discuss.
- **Chosen:** Option 1.
- **Excluded alternative:** keep the 10-point budget — excluded because small sprints deliver ~3× more often and keep `main` demoable at any moment (§P8).
- **Rationale:** 3-point sprints deliver about three times more often, each with something showable, and keep `main` demoable; a late task then costs one small sprint instead of the whole increment.
- **Consequence horizon:**
  - **Now:** budget 3; sized pool; the thin slice fits exactly.
  - **3 months:** a steady cadence of small, verifiable deliveries.
  - **1 year:** the whole trainer built from small, always-demoable increments.
- **Reversibility:** Low cost (a config value)
- **Traces:**
  - derives_from: ["https://github.com/roodemol/miniproject/issues/2"]
  - impacts: [TASK-004, TASK-005, TASK-006, TASK-013]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-012 — Client-side training session over a JSON questions API

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-02/integration
- **Decision:** the training session runs **client-side**: the server stays stateless and serves the level's questions via `GET /api/questions?level=<code>&type=<type>` (the `type` is optional and defaults to `mcsa`, so TST-019 stays valid when new question types are added); JavaScript shuffles the questions **once** at session start and tracks the current question and the feedback state.
- **Context:** REQ-005 needs a session (random order, shuffled answers, immediate feedback) while the server stays stateless (DEC-005).
- **Options considered:** (1) client session over a JSON API — chosen; (2) server-rendered page with the questions embedded; (3) server round-trips per answer.
- **Chosen:** Option 1.
- **Excluded alternative:** server-rendered page with the questions embedded — excluded because it bloats the page and re-introduces the server-side session state DEC-005 avoids (§P8).
- **Rationale:** keeps the server stateless and the pages small, reuses the existing JSON-API pattern, and prepares the browser-stored progress (R4).
- **Consequence horizon:**
  - **Now:** a small client script; one new JSON endpoint.
  - **3 months:** R4 progress reuses the same client session.
  - **1 year:** the other question types plug into the same session.
- **Reversibility:** Medium cost
- **Traces:**
  - derives_from: [REQ-005]
  - impacts: [DES-005, TASK-012]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-013 — Training button contrast accepted as a known exception

- **Sprint:** 2
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-02/fix/review-fixes
- **Decision:** keep the Submit/Next button style (white text on `#6599cd`, ≈ **3.0:1**) for this increment instead of darkening it; the user reviewed it and finds it acceptable.
- **Context:** finding S2-004 — REQ-103 targets ≥ 4.5:1 for body/link text; these two control texts fall short (a WCAG SC 1.4.11 / AA text constraint).
- **Options considered:** (1) darken the button background to `--accent-ink` (`#2f5e91`, white ≈ 6.7:1); (2) accept the exception and record it.
- **Chosen:** Option 2 (accept the exception).
- **Rationale:** the user's explicit decision after reviewing the rendered buttons; the text remains legible in context; the change is a CSS value away if the palette is revisited.
- **Consequence horizon:**
  - **Now:** the two buttons sit at ≈ 3:1.
  - **3 months:** revisit if the palette or control set changes.
  - **1 year:** align with a design-token refresh (the `--accent-ink` value is ready).
- **Reversibility:** Low cost (one CSS value)
- **Traces:**
  - derives_from: [S2-004]
  - impacts: [TASK-012]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-014 — Advisor ticket #4 accepted: picture answers are shown

- **Sprint:** 3
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Decision:** the questions API sends each mcsa answer's **picture URL** when its text is empty, and the training page **shows the picture** (alt text „Antwort A"…„D"), keeping the shuffle; a catalogue test ensures no mcsa answer is served with neither text nor picture.
- **Context:** advisor ticket #4 — ~30 mcsa questions answer with pictures (`a.png`…`d.png`), and the page showed empty rows.
- **Options considered:** (1) accept and fix; (2) keep in the pool; (3) decline.
- **Chosen:** Option 1 (TASK-015).
- **Rationale:** a candidate meets one such question in every 15 and cannot answer it — a correctness defect in the delivered slice.
- **Consequence horizon:** Now: picture answers are answerable; 3 months: the topic statistics are correct for graph topics; 1 year: the same answer model extends to the other types.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: ["https://github.com/roodemol/miniproject/issues/4"]
  - impacts: [TASK-015, REQ-005]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-015 — Advisor ticket #3 deferred: deploy after sprint 3

- **Sprint:** 3
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Decision:** defer the v0.2.0 deployment until **after sprint 3** (the user's choice); the demo will then run on the deployed app.
- **Context:** advisor ticket #3 — the demo is presented "on the deployed app", but the container has never been built (TST-009 deferred, DEC-009).
- **Options considered:** (1) deploy now; (2) deploy after sprint 3 (chosen).
- **Chosen:** Option 2.
- **Rationale:** the user prefers to deploy once sprint 3 is delivered; the deploy step is an activity (`/gse:deploy`), not a sprint task.
- **Consequence horizon:** Now: still no public app; 3 months: deploy after sprint 3; 1 year: routine deploy per delivery.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: ["https://github.com/roodemol/miniproject/issues/3"]
  - impacts: []
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-016 — Sprint 3 accepted over budget (5/3)

- **Sprint:** 3
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Decision:** accept sprint 3 at **5 points** against the 3-point budget (TASK-005 3 + TASK-015 2).
- **Context:** the user wants both the picture-answer fix (ticket #4) and topic training in sprint 3 (PLAN Step 4 — over-budget guardrail).
- **Options considered:** (1) defer one task; (2) split; (3) accept over budget (chosen).
- **Chosen:** Option 3.
- **Rationale:** the user's explicit choice; the increment remains small in absolute terms (5 pts) though it exceeds the advised sprint size.
- **Consequence horizon:** Now: slightly higher risk; REVIEW will flag it; 3 months: back to the 3-point shape; 1 year: budget discipline maintained.
- **Reversibility:** Low cost (defer one task)
- **Traces:**
  - derives_from: [DEC-011]
  - impacts: [TASK-005, TASK-015]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-017 — Categories API, category filter, client-side sidebar

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-03/integration
- **Decision:** add `GET /api/categories?level=<code>` (the level's topic categories with FR/DE names and question counts) and a `category` filter on `GET /api/questions`; the question sidebar is rendered **client-side** from the session state (per-question status: neutral / correct / wrong).
- **Context:** REQ-006 needs topic training (choose categories) with a question sidebar; the session is already client-side (DES-005).
- **Options considered:** (1) a categories endpoint + a category filter, sidebar client-side (chosen); (2) derive the categories client-side from the fetched questions.
- **Chosen:** Option 1.
- **Excluded alternative:** client-side category derivation — excluded because the page would fetch every question to know the categories (heavy), whereas the server already knows them (P8).
- **Rationale:** keeps the server stateless and the page light, mirrors the existing questions API, reuses the client session state.
- **Consequence horizon:**
  - **Now:** one new endpoint; the sidebar lives in the client.
  - **3 months:** other study modes reuse the categories endpoint.
  - **1 year:** a new exam area brings its own categories unchanged.
- **Reversibility:** Medium cost
- **Traces:**
  - derives_from: [REQ-006]
  - impacts: [DES-006, TASK-005]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-018 — Post-DEC-016 ad-hoc additions covered by one budget decision (8/3)

- **Sprint:** 3
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-03/fix/rvw-037-061
- **Decision:** accept, under a single retrospective budget decision, the three ad-hoc additions made after DEC-016 — TASK-016 +1, TASK-017 +1, TASK-018 +1 — taking sprint 3 to **8 points** against the 3-point cap (TASK-005 3 + TASK-015 2 + TASK-016/017/018 1 each).
- **Context:** RVW-051 — after DEC-016 gated 5/3, three small user-requested tasks were added without a fresh budget Gate, and the plan ledger / risks / alerts still read 5/3.
- **Options considered:** (1) defer the cosmetic TASK-018 to the pool; (2) accept all three additions and record one covering Gate decision (chosen).
- **Chosen:** Option 2.
- **Excluded alternative:** deferring TASK-018 — excluded because it is already produced and merged on the sprint line and its cost is 1 point, so deferring it now would cost more than it saves (P8).
- **Rationale:** the additions are small, individually requested by the user, and already implemented; recording them keeps the sprint ledger honest and the over-budget state visible.
- **Consequence horizon:**
  - **Now:** sprint 3 stands at 8/3 (over cap), visible in the ledger and the health dashboard.
  - **3 months:** a one-off increment; the sprint shape returns to the 3-point budget next sprint.
  - **1 year:** the item to watch is the ad-hoc pattern, not the total; PLAN should gate additions earlier.
- **Reversibility:** Low cost (defer TASK-018)
- **Traces:**
  - derives_from: [DEC-016]
  - impacts: [TASK-016, TASK-017, TASK-018]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-019 — Sprint 4 accepted over the 3-point budget (6/3)

- **Sprint:** 4
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:plan
- **Branch:** gse/sprint-04/integration
- **Decision:** accept sprint 4 at **6 points** against the 3-point cap — TASK-004 (match-text + open-text question types, 3) and TASK-022 (study-mode selection screen, 3).
- **Context:** the PLAN --strategic budget Gate ran with the user's chosen scope (TASK-004 + TASK-022) at 6/3; the user knowingly accepted the over-budget option.
- **Options considered:** (1) defer TASK-022 to a later sprint; (2) split the sprint into two smaller ones; (3) accept over-budget (chosen).
- **Chosen:** Option 3.
- **Excluded alternative:** splitting into two sub-sprints — excluded because the two tasks have disjoint surfaces (question-type handling vs a new mode-selection screen) and the user wants R2 completed plus the R3 entry point in one increment; deferring TASK-022 would delay the study-mode entry for no integration benefit (P8).
- **Rationale:** TASK-004 closes goal R2 entirely; TASK-022 opens R3 and, once built, lets the not-yet-implemented modes show as greyed tiles. Both are user-chosen; the over-budget state stays visible in the ledger and the health dashboard.
- **Consequence horizon:**
  - **Now:** sprint 4 stands at 6/3 (over cap); review will flag the over-budget effect.
  - **3 months:** second consecutive over-cap sprint (sprint 3: 8/3) — the 3-point shape is at risk if the pattern repeats.
  - **1 year:** the item to watch is the recurring over-budget pattern (sprints 3 and 4), not this increment; PLAN should keep gating additions earlier.
- **Reversibility:** Low cost (defer TASK-022 to the pool)
- **Traces:**
  - derives_from: [DEC-016, DEC-018]
  - impacts: [TASK-004, TASK-022]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-020 — Study modes delivered in phases: the mode screen activates Thementraining only (R3)

- **Sprint:** 4
- **Type:** scope
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:reqs
- **Branch:** gse/sprint-04/integration
- **Decision:** the study-mode selection screen (REQ-008) shows six tiles but activates only **Thementraining** in this increment; Zufällige Fragen, Wiederholung falscher Fragen and Einzelne Frage per Nummer are deferred (pool: TASK-023, TASK-013), and Prüfungssimulation and Merkblätter stay out of scope. Project card R3 is delivered in phases.
- **Context:** the requirements quality pass (RVW-101, HIGH) flagged that the draft REQ-008 contradicts project card R3 (four in-scope modes) and the demo (step 5 runs "repeat wrong answers"). The user's explicit request was six tiles with the not-yet-implemented options greyed out and not selectable.
- **Options considered:** (1) activate all four R3 modes this increment; (2) deliver R3 in phases, greyed tiles, recorded decision (chosen).
- **Chosen:** Option 2.
- **Excluded alternative:** activating all four modes now — excluded because the user deliberately scoped this increment to the mode screen plus the two question types, and the two remaining modes are already captured as pool tasks (TASK-013, TASK-023) for a later sprint (P8).
- **Rationale:** honours the user's scope while keeping the card honest; greyed tiles keep the not-yet-built modes visible without implying they work.
- **Consequence horizon:**
  - **Now:** only Thementraining opens; five tiles are greyed and non-clickable.
  - **3 months:** Zufällige Fragen and the R3 slices are implemented; the tiles light up without re-layout.
  - **1 year:** exam simulation and fact sheets remain out of scope (project card "Out of scope"); the demo reaches its full six steps only after the remaining R3 modes ship.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [REQ-008]
  - impacts: [TASK-022, TASK-023, TASK-013]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-021 — The study-mode selection is its own page at /amateurfunk/{level}/modes

- **Sprint:** 4
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-04/integration
- **Decision:** the study-mode selection screen is a **server-rendered page with its own URL** (`GET /amateurfunk/{level}/modes`), not an inline block. `{level}` is validated against the known levels (404 otherwise, like the `topics`/`training` routes); the six tiles reuse the licence-level styling; Thementraining links to `/amateurfunk/{level}/topics` and the five not-yet-built modes are inert non-anchor tiles.
- **Context:** OQ-004 asked where the mode screen lives. It is the single route to a session (REQ-008 Must), so its shape affects navigation, linking and the Back behaviour.
- **Options considered:** (1) its own page with its own URL; (2) an inline block inside an existing page.
- **Chosen:** Option 1.
- **Excluded alternative:** the inline block — excluded because it would leave the entry screen without a stable address, break the browser Back button's natural behaviour, and force the tile markup into a page with a different purpose (P8).
- **Rationale:** matches the existing server-rendered routing pattern, keeps the server stateless, makes the screen linkable and testable, and mirrors the security boundary already used by the sibling routes (RVW-115).
- **Consequence horizon:**
  - **Now:** one new route + template; the licence-level page links to it.
  - **3 months:** the later modes light up their tiles without a routing change.
  - **1 year:** further exam areas reuse the same `/area/{id}/{level}/modes` shape.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [OQ-004, REQ-008]
  - impacts: [DES-007, TASK-022]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-022 — Topic training keeps the catalogue question order

- **Sprint:** 4
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-04/fix/rvw-medium
- **Decision:** a topic-training session serves its questions in **catalogue order**; shuffling the question order is reserved for the future "Zufällige Fragen" mode (pool TASK-023). Answer **options** stay shuffled (REQ-005 AC2).
- **Context:** RVW-161 (devil's advocate, MEDIUM) found REQ-006 AC5 ("the union … in catalogue order", added sprint 3) contradicted the shipped behaviour — `training.js` shuffled every session — while REQ-005 AC1 (sprint 2) asked for a random question order. The user resolved the contradiction: catalogue order for topic training; a separate mode for shuffling.
- **Options considered:** (1) keep shuffling and drop "in catalogue order" from REQ-006; (2) make topic training order-preserving and re-scope REQ-005's random question order to the future random mode (chosen).
- **Chosen:** Option 2.
- **Excluded alternative:** option 1 — excluded because the candidate needs a stable, catalogue-following order to work through a topic and to use the numbered sidebar as a reference (the user's explicit instruction), and the random-questions mode is already the natural home for shuffling (P8).
- **Rationale:** makes the sidebar numbering predictable and the requirement set self-consistent; no rework later since the random mode arrives with its own task.
- **Consequence horizon:**
  - **Now:** topic sessions list questions in catalogue order; a regression test (TST-038) pins it; REQ-005 AC1 and REQ-006 AC5 amended.
  - **3 months:** the random-questions mode (TASK-023) shuffles; no conflict.
  - **1 year:** each mode owns its ordering rule; the shared page keeps one `orderSession` decision point.
- **Reversibility:** Low cost
- **Traces:**
  - derives_from: [RVW-161, REQ-006]
  - impacts: [REQ-005, REQ-006, DES-008, TASK-023, TST-038]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-023 — The RVW-116 tripwire is not tripped by browser-local progress (R4 stays client-side)

- **Sprint:** 5
- **Type:** security
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:plan
- **Branch:** gse/sprint-05/integration
- **Decision:** The RVW-116 accepted-risk tripwire is **not** tripped by sprint 5's R4 work. Persisting progress in the browser (`localStorage`) is local and per-device, with **no accounts, no personal data and no authoritative or shared result** — the original rationale for accepting the risk still holds. The answer key stays in the client payload and correctness stays client-decided, as today. Future-proofing: the single client-side correctness-decision point is named in the code with a reference to RVW-116, and the migration path is recorded.
- **Context:** TASK-006 (R4) introduces progress persistence. RVW-116 (sprint 4) recorded a tripwire: *"if server-side scoring, persistence or result sharing is ever introduced, withhold the answer key until submit and compute correctness server-side (a new DEC- would be required)."* The word "persistence" made it ambiguous whether **browser-local** persistence trips it; the coach surfaced the untracked risk at sprint promotion (5).
- **Options considered:** (1) tripwire not tripped — document and keep client-side (chosen); (2) tripwire tripped — build a second-step server check now.
- **Chosen:** Option 1.
- **Excluded alternative:** Option 2 (a server check endpoint now) — excluded because, with no accounts, it adds no real protection (the four options can simply be probed), costs a per-answer round-trip plus a new endpoint and tests, and would likely exceed the 3-point budget; its later benefit is moderate and is preserved by the named decision seam (P8).
- **Rationale:** the tripwire exists to protect **authoritative or shared** results; local, non-authoritative practice progress does not create that condition. Documenting the reasoning keeps the tripwire armed and explicit rather than silently assumed away.
- **Consequence horizon:**
  - **Now:** no build change; TASK-006 proceeds with client-side correctness; the tripwire stays armed.
  - **3 months:** statistics may build on the local progress — no security issue, because it is local and non-authoritative.
  - **1 year:** the moment accounts / cross-device sync / result sharing arrive (R4 phase 2, requirements §3), the tripwire fires: move the correctness decision to the server (withhold the key until submit) — a one-seam change in the client.
- **Reversibility:** Low cost (the server check is added later behind the same seam)
- **Traces:**
  - derives_from: [RVW-116]
  - impacts: [TASK-006, REQ-004, DES-009 (to be written in DESIGN)]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-024 — Progress is stored per exam area in the browser (`localStorage`)

- **Sprint:** 5
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-05/integration
- **Decision:** Learning progress is persisted in the browser under **one `localStorage` key per exam area** (`progress:<area>`), holding a versioned object `{v:1, questions:{<qn>:{attempts, correct, last_at, last_answer}}}`. `last_answer` is the answer's **position** (language-neutral) for mcsa and the typed text for match-text/open-text; a question absent from `questions` counts as not answered.
- **Context:** REQ-009 needs a concrete data shape and key scheme (OQ-005); the card requires progress to be exam-area-specific and to survive a reload.
- **Options considered:** (1) one key per exam area with a versioned object (chosen); (2) one key per question; (3) a single key for all areas.
- **Chosen:** Option 1.
- **Excluded alternative:** Option 3 (one key for all areas) — excluded because it breaks the required per-area separation and the per-area reset (REQ-009 AC3/AC4), and makes later per-area migration harder (P8).
- **Rationale:** a single key per area keeps areas isolated, resets atomically, and the version field allows later format changes without losing progress. The record holds exactly what the future statistics need (counts + last timestamp).
- **Consequence horizon:**
  - **Now:** one small key written on each answer; no server involvement.
  - **3 months:** the statistics page reads the same record; adding fields needs a version bump.
  - **1 year:** server accounts (R4 phase 2) can import the same record shape.
- **Reversibility:** Low cost (a small migration on the version bump)
- **Review trigger:** when the statistics page or server accounts are planned
- **Traces:**
  - derives_from: [OQ-005, REQ-009]
  - impacts: [DES-009, TASK-006]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-025 — The runtime language switch is client-side (no reload)

- **Sprint:** 5
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-05/integration
- **Decision:** The in-place FR ⇄ DE switch re-renders the current question **on the client**, without a server round-trip or page reload. The page embeds **both languages'** UI labels and the questions already carry FR and DE text; the fallback is the other available language of the exam area.
- **Context:** REQ-010 requires switching mid-question without reload while preserving the session (OQ-007). The current switch reloads the page via a `?lang=` link.
- **Options considered:** (1) client-side re-render from data already on the page (chosen); (2) re-fetch the question from the server on switch; (3) full page reload with `?lang=` (status quo).
- **Chosen:** Option 1.
- **Excluded alternative:** Option 2 (server re-fetch) — excluded because the data is already on the client (the session holds every question of its scope), so a round-trip adds latency and a failure mode for no benefit; and it would complicate preserving the in-memory selection (P8).
- **Rationale:** keeps the server stateless and the session intact, switches instantly, and needs no new endpoint. It matches the existing DOM-free client-decision pattern.
- **Consequence horizon:**
  - **Now:** the page carries both label sets; a small client re-render on switch.
  - **3 months:** further languages reuse the same mechanism (the labels dict grows).
  - **1 year:** the i18n labels embedded per page stay small (only the training/UI labels).
- **Reversibility:** Low cost (fall back to the `?lang=` reload)
- **Review trigger:** when a third language or a non-training page needs a live switch
- **Traces:**
  - derives_from: [OQ-007, REQ-010]
  - impacts: [DES-010, TASK-006]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user

## DEC-026 — A minimal progress summary line is shown on the training page

- **Sprint:** 5
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-11
- **Activity:** /gse:design
- **Branch:** gse/sprint-05/integration
- **Decision:** This increment includes a **small progress summary line** on the training page (e.g. "2 answered · 1 correct (50 %)"), computed from the persisted progress plus the current session — in addition to the per-question sidebar status.
- **Context:** REQ-009 AC1's example and the project card's demo show a visible summary after a reload (OQ-008); the full statistics page (§7) stays out of scope.
- **Options considered:** (1) a minimal summary line now (chosen); (2) storage-only, visible only through the sidebar colours; (3) build the full statistics page now.
- **Chosen:** Option 1.
- **Excluded alternative:** Option 3 (full statistics page now) — excluded: it is explicitly out of the project card's scope for this increment and would exceed TASK-006's 3-point budget (P8). Option 2 was the runner-up and is a strict subset.
- **Rationale:** makes the persistence visible and matches the card's demo, at the cost of one small computed line; the statistics page still comes later.
- **Consequence horizon:**
  - **Now:** one line on the training page; no new page.
  - **3 months:** the statistics page supersedes/extends it.
  - **1 year:** the summary is absorbed into the statistics view.
- **Reversibility:** Low cost (remove the line)
- **Review trigger:** when the statistics page (§7) is planned
- **Traces:**
  - derives_from: [OQ-008, REQ-009]
  - impacts: [DES-009, TASK-006]
  - supersedes: []
- **Status:** accepted
- **Decided by:** user
