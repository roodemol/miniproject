---
gse:
  type: requirement
  sprint: 5
  branch: gse/sprint-05/integration
  carried_from: 4
  elicitation_summary: "User: R4 should remember progress per question — how often, when and what was answered — so it can feed the statistics later; plus a 'reset everything' option. And the language must be switchable mid-question (some people understand a question better in another language). Agent reformulation: (A) persist per-question progress (answered, attempts, correct, last timestamp, last answer) per exam area in localStorage, with a per-area reset; (B) switch FR/DE at runtime without reload, mid-question, for UI texts, questions, answers and solutions, with per-area language fallback."
  traces:
    derives_from: [PLN-005]
    decided_by: [DEC-023]
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
---

# Requirements — Sprint 5

> ID convention: REQ-001..REQ-099 for functional requirements, REQ-101..REQ-199
> for non-functional requirements. The `type` field per REQ remains authoritative.
> IDs are project-unique and never reused: the next id is the highest REQ number found
> in any reqs.md (`docs/sprints/` and `docs/archive/`, retired REQs included) + 1, within its range.
>
> Carry-over: this file holds the COMPLETE current state of the project's requirements
> (every REQ, active and retired), not only a sprint's additions. `Since` records the
> sprint that created a REQ (never changes); `Changed` records the last sprint that modified it
> (`—` when never modified). `Feature` is a short kebab-case slug reused from the slugs already in
> this file; a new slug is created only when none fits, and the agent announces it.
>
> **This file was seeded by `/gse:compound` Step 4.5 — Sprint Consolidation** (`status: seeded`,
> `carried_from: 4`) — the complete current state carried from sprint 4. The first activity that
> edits it sets `status: draft`.

## Functional Requirements

### REQ-001 — Home screen lists the exam areas

- **Feature:** app-navigation
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** see the available exam areas on the home screen — the amateur-radio area is enabled, while the inland-waterway and driving-theory areas are shown greyed out and cannot be opened
- **Rationale:** start revising the right exam, and understand at a glance which areas are not yet available
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the home screen loads, when the page appears, then the amateur-radio area is selectable and the inland-waterway and driving-theory areas appear greyed out.
  2. Given the home screen, when I click on a greyed-out area, then nothing happens (no navigation and no error).
- **Traces:** derives_from (TASK-003) | tested_by (TST-004, TST-010, TST-011) | supersedes (—) | superseded_by (—)

### REQ-002 — Licence-level selection

- **Feature:** licence-levels
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** choose a licence level (BASE, NOVICE or HAREC) inside the amateur-radio area and see the number of questions that matches it
- **Rationale:** revise exactly the questions of my exam level
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the amateur-radio area, when I choose HAREC, then 509 questions are made available.
  2. Given the amateur-radio area, when I choose NOVICE, then 235 questions are made available; when I choose BASE, then 77 questions are made available.
- **Traces:** derives_from (TASK-003) | tested_by (TST-001, TST-008, TST-010) | supersedes (—) | superseded_by (—)

### REQ-003 — Navigation to Training and About

- **Feature:** app-navigation
- **Status:** approved
- **Since:** sprint 1
- **Changed:** sprint 1 — About discloses AI-assisted creation (RVW-036); language switch added as AC3 (RVW-012); sprint 3 — header/menu polish (TASK-018); sprint 5 — AC3 stays as the baseline existence of the switch; its runtime behaviour is refined by REQ-010 (RVW-180)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** navigate to the Training area and to an About page; the About page shows the app name and version, EUPL v1.2 for the software, © ILR for the question catalogue, the repository link, and a note that the application was created with AI assistance (vibe coding)
- **Rationale:** reach the training area and understand what the app is, under which licences it is published, and how it was produced
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the home screen, when I open About, then I see the app name and version, the EUPL v1.2 notice, the © ILR notice, the repository link, and a note that the app was built with AI assistance.
  2. Given the home screen, when I start training, then the Training page is reached.
  3. Given the home screen, when I switch FR/DE, then the UI text changes to the chosen language.
- **Traces:** derives_from (TASK-003) | tested_by (TST-003, TST-005, TST-006, TST-012, TST-013, TST-027) | supersedes (—) | superseded_by (—)

> **Deferred (sprint 4, DESIGN):** the About-page rework (new heading, merged intro, AI-assistance note removed, clickable EUPL link) belongs to TASK-019, which was **not** selected into sprint 4. The change to this REQ was therefore rolled back on 2026-12-10 so the requirement keeps matching the shipped app; it will be re-applied in the REQS step of the sprint that plans TASK-019. Security note for that change: the new external links must render `rel="noopener noreferrer"` (RVW-114).

### REQ-004 — Question catalogue is loaded and served

- **Feature:** catalogue-loading
- **Status:** approved
- **Since:** sprint 1
- **Changed:** sprint 1 — per-question folders (DEC-007); sprint 3 — answer pictures served from the same folder
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** the application reads the ILR catalogue (`ilr-questions.data.json`) and resolves each question's materials from its own folder `data/amateurfunk-ilr/questions/qNNN/`
- **Rationale:** answer the real exam questions, with their figures, and give each question a single place for its materials
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the catalogue file, when the application starts, then all questions are loaded, each carrying its topic category and licence level (per-level counts are derived from the data, currently 509 / 235 / 77).
  2. Given a question whose entry references a figure, when it is displayed, then the referenced file exists in that question's folder (`questions/qNNN/`) and is served.
- **Traces:** derives_from (TASK-002) | tested_by (TST-002, TST-007, TST-017) | supersedes (—) | superseded_by (—)

### REQ-005 — Answer mcsa questions in a training session

- **Feature:** training-session
- **Status:** approved
- **Since:** sprint 2
- **Changed:** sprint 3 — picture answers (ticket #4); was "select-then-submit feedback" in sprint 2; sprint 4 — question order is catalogue order, not random (RVW-161; "random questions" is the later pool TASK-023)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** within a chosen licence level, be served the mcsa questions one after another in catalogue order; each question shows its text and its answers in a shuffled order; the candidate **selects an answer and submits it** to get the result — a correct choice highlighted green, or a wrong choice highlighted red with the correct answer highlighted green; the candidate then moves to the next question
- **Rationale:** the core purpose — practise the questions; today nothing can be answered after choosing a level (advisor ticket #1)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a chosen licence level that has mcsa questions, when I start a session, then the questions are presented one at a time in catalogue order (not shuffled — RVW-161).
  2. Given a question is displayed, when I look at its answers, then the answer options appear in a shuffled order (not necessarily the catalogue order).
  3. Given I select an answer and submit it, when it is correct, then its answer row is highlighted green; when it is wrong, then its row is highlighted red and the correct answer's row is highlighted green.
  4. Given the result is shown, when I continue, then the next question is displayed.
  5. Given a question whose answers are pictures (no text), when it is displayed, then each answer shows its picture (with alternative text) and can be selected and submitted like a text answer.
- **Traces:** derives_from (TASK-012, TASK-015) | tested_by (TST-019, TST-020, TST-021 — deferred, TST-022, TST-023, TST-026) | supersedes (—) | superseded_by (—)

### REQ-006 — Topic training with a question sidebar

- **Feature:** study-modes
- **Status:** approved
- **Since:** sprint 3
- **Changed:** sprint 3 (post-review: AC3/AC4 clarified, AC5 multi-select added — RVW-055); sprint 4 — the session also contains the category's match-text and open-text questions (REQ-007, RVW-103); sprint 4 (FIX) — AC5 order stated as catalogue order (not shuffled), agreeing with REQ-005 (RVW-161)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** start a topic-training session by choosing one or more topic categories within a licence level; every question of the session is listed in a sidebar as a numbered button showing its status — neutral (not answered), green (correct), red (wrong) and highlighted (the current question); clicking a button jumps to that question
- **Rationale:** revise a chosen topic and see at a glance which questions are still open (project card R3)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a licence level, when I pick a topic category (e.g. 1.1), then a session is built from that category's questions — its mcsa questions (21 for BASE, 69 for NOVICE, 108 for HAREC) plus any match-text and open-text questions it holds (REQ-007).
  2. Given a session is running, when I look at the sidebar, then every question of the session appears as a numbered button.
  3. Given I have answered a question, when I look at the sidebar, then its button is green when correct and red when wrong, and it carries a visible ✓/✗ mark (never colour alone); the current question's button is highlighted.
  4. Given the sidebar, when I click a question's button, then that question is displayed, and a question already answered shows its recorded result rather than a blank reset.
  5. Given several topic categories are selected, when the session starts, then it contains the union of their questions, each type in catalogue order, and the session is not shuffled (REQ-005 AC1, RVW-161).
- **Traces:** derives_from (TASK-005) | tested_by (TST-024, TST-025, TST-036, TST-038) | supersedes (—) | superseded_by (—)

### REQ-007 — Answer match-text and open-text questions

- **Feature:** question-types
- **Status:** approved
- **Since:** sprint 4
- **Changed:** —
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** within a study session, answer the catalogue's match-text questions by typing a text answer compared to the expected solution (case-insensitive; leading, trailing and duplicated whitespace and hyphens ignored), and its open-text questions by typing a free answer, then revealing the solution and self-assessing it as correct / partial / wrong (no AI scoring). A session serves every question of its scope whatever its type, so match-text and open-text questions appear alongside the mcsa ones (REQ-005, REQ-006).
- **Rationale:** practise the two non-mcsa question types of the real catalogue (project card R2)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a match-text question whose solution is "LIMA X-RAY ONE ROMEO TANGO GOLF YANKEE", when I type "lima xray one romeo tango golf yankee", then it is accepted as correct.
  2. Given a match-text question, when I type a different text, then it is marked wrong and the expected solution is shown; an empty answer is wrong.
  3. Given an open-text question, when I submit a free answer, then the expected solution is revealed and I can mark my answer correct / partial / wrong.
  4. Given an open-text self-assessment, then my choice is recorded and shown as feedback; no AI scoring is used.
  5. Given a session that contains more than one question type, when I move to the next question, then each type presents its own answering interaction.
- **Traces:** derives_from (TASK-004) | tested_by (TST-028, TST-029, TST-030, TST-031, TST-039) | supersedes (—) | superseded_by (—)

### REQ-008 — Study-mode selection screen

- **Feature:** study-modes
- **Status:** approved
- **Since:** sprint 4
- **Changed:** —
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** after choosing a licence level, choose a study mode from a screen of six tiles styled like the licence-level screen: Thementraining, Zufällige Fragen, Wiederholung falscher Fragen, Einzelne Frage per Nummer, Prüfungssimulation, Merkblätter. Only Thementraining is active and opens the existing topic-training flow (REQ-006); the other five are shown greyed out with a non-colour cue and cannot be opened. The mode screen is the single route to a session, so its priority is Must. The four modes of project card R3 are delivered in phases (DEC-020); Prüfungssimulation and Merkblätter stay out of scope.
- **Rationale:** reach each study mode from one clear entry screen, and show the modes that are still to come
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a licence level is chosen, when the screen opens, then six mode tiles are shown: Thementraining, Zufällige Fragen, Wiederholung falscher Fragen, Einzelne Frage per Nummer, Prüfungssimulation, Merkblätter.
  2. Given the mode screen, when I choose Thementraining, then the existing topic-training flow (REQ-006) opens.
  3. Given the mode screen, when I click a mode not yet implemented, then nothing happens (no navigation, no error); the tile carries a non-colour cue (`aria-disabled="true"` plus a visible "bientôt disponible" / "bald verfügbar" label) besides the greyed styling.
  4. Given the mode screen, when I switch FR/DE, then the tile labels change language.
- **Traces:** derives_from (TASK-022) | tested_by (TST-032, TST-033, TST-034, TST-035, TST-037) | supersedes (—) | superseded_by (—)

### REQ-009 — Persist the learning progress

- **Feature:** progress-persistence
- **Status:** approved
- **Since:** sprint 5
- **Changed:** sprint 5 (FIX) — the record also keeps the last verdict (`last_status`); a "practise again" control starts a fresh session without clearing the record (RVW-204, RVW-332)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** as I practise, the application remembers my progress per question and per exam area in the browser (`localStorage`), so it survives a reload and can later feed the statistics (the exact record shape is OQ-005): per question it keeps whether it has been answered, how often, how often correctly, when it was last answered and what I answered. The recorded answer is identified in a **language-neutral** way (the answer's position, not its text), so it stays valid when the language changes (REQ-010). I can reset the current exam area's progress to start fresh. If the browser cannot persist data, the app keeps working and simply does not keep the progress.
- **Rationale:** pick up where I left off, and later see which topics I still fail (project card R4, requirements §3)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given I answer 2 questions in the amateur-radio area (1 correct, 1 wrong), when I reload the page, then the app still records 2 questions answered and 1 correct (1 of the 2 answered = 50 %).
  2. Given I answered a question twice (first wrong, then correct), then its record holds 2 answers, the last answer's option, and an ISO-8601 (UTC) timestamp of the last answer.
  3. Given progress exists for the amateur-radio area, when I reset it, then that area's progress — across all its licence levels — is cleared and any other area's progress is untouched.
  4. Given progress recorded in one exam area, when I practise in another area, then the first area's progress never appears in, or affects, the second.
  5. Given the browser cannot persist data (private mode, storage full), when I answer, then the app still works normally (no crash) and simply does not keep the progress.
- **Traces:** derives_from (TASK-006) | tested_by (TST-040, TST-041, TST-042, TST-043, TST-044, TST-045, TST-051) | supersedes (—) | superseded_by (—)

### REQ-010 — Switch the interface language at runtime

- **Feature:** i18n-runtime
- **Status:** approved
- **Since:** sprint 5
- **Changed:** sprint 5 — AC1 scoped to the training page content; the switch also keeps the page's own navigation links and URL in step (RVW-245, RVW-205)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** switch the interface language FR ⇄ DE at any time — including in the middle of a question — without reloading the page; the UI labels, the question text, the answers and the solution change in place and the current session is preserved. The chosen language is remembered across a reload. When a text is missing in the chosen language, the other available language of the exam area is shown. The switch is a normal interactive control meeting the accessibility baseline (REQ-103): keyboard-reachable with a visible focus indicator, state never conveyed by colour alone. (This refines REQ-003 AC3, which stays as the baseline switch.)
- **Rationale:** understand a question better in the other language (project card R4, requirements §4)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the training page is displayed, when I switch FR ⇄ DE, then the training content — the UI labels, the question text, the answers and the solution — changes in the same rendered view, without a page reload; the page's own navigation links and URL follow the chosen language.
  2. Given I switch language in the middle of a question, then I stay on the same question (same question index in the session), with my recorded answers preserved.
  3. Given a text is missing in the chosen language, when it is displayed, then the other available language of the exam area is shown.
  4. Given I chose a language, when I reload the page, then the same language is shown again.
- **Traces:** derives_from (TASK-006) | tested_by (TST-046, TST-047, TST-048, TST-049, TST-050) | supersedes (—) | superseded_by (—)

## Non-Functional Requirements

### REQ-101 — Maintainable project structure and testability

- **Feature:** app-maintainability
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** maintainability
- **Metric:** organisation of source code, tests and documentation
- **Target:** all source under `src/`, tests mirroring the structure of `src/`, each module carrying its header, documentation under `docs/`
- **Measurement:** project review against the structure and module rules of the requirements document (sections 1.2 and 20)
- **Priority:** Must
- **Traces:** derives_from (TASK-001) | tested_by (TST-014) | supersedes (—) | superseded_by (—)

### REQ-102 — Containerised, portable deployment

- **Feature:** app-deployment
- **Status:** approved
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** maintainability
- **Metric:** container build and runtime footprint
- **Target:** the root Dockerfile builds; the application listens on port 8000; it runs on ARM64 within 512 MB
- **Measurement:** build the image and start it; check the listening port and the memory footprint
- **Priority:** Should
- **Traces:** derives_from (TASK-001) | tested_by (TST-009 — deferred, DEC-009) | supersedes (—) | superseded_by (—)

### REQ-103 — Accessibility baseline

- **Feature:** app-accessibility
- **Status:** approved
- **Since:** sprint 1
- **Changed:** sprint 3 — sidebar status is no longer colour-only; 44px touch targets (RVW-038/040)
- **Type:** non-functional
- **Category:** usability
- **Metric:** keyboard operability and colour contrast of text
- **Target:** every interactive control is reachable by keyboard with a visible focus indicator; body and link text contrast is at least 4.5:1; state is never conveyed by colour alone
- **Measurement:** policy tests over the stylesheet and the client script plus a manual keyboard pass
- **Priority:** Should
- **Traces:** derives_from (TASK-003) | tested_by (TST-018, TST-037) | supersedes (—) | superseded_by (—)

## Retired Requirements

_REQs that no longer apply. They are kept here (never deleted) so their ids stay reserved and
their history stays readable._

_None yet._

## Traceability Matrix

| Req ID  | Feature            | Since    | Design            | Tests                                        | Status   | Superseded by |
|---------|--------------------|----------|-------------------|----------------------------------------------|----------|---------------|
| REQ-001 | app-navigation     | sprint 1 | DES-001, DES-003  | TST-004, TST-010, TST-011                    | approved | —             |
| REQ-002 | licence-levels     | sprint 1 | DES-003           | TST-001, TST-008, TST-010                    | approved | —             |
| REQ-003 | app-navigation     | sprint 1 | DES-001, DES-004  | TST-003, TST-005, TST-006, TST-012, TST-013, TST-027 | approved | —             |
| REQ-004 | catalogue-loading  | sprint 1 | DES-002           | TST-002, TST-007, TST-017                    | approved | —             |
| REQ-101 | app-maintainability| sprint 1 | —                 | TST-014                                      | approved | —             |
| REQ-102 | app-deployment     | sprint 1 | —                 | TST-009 (deferred, DEC-009)                  | approved | —             |
| REQ-103 | app-accessibility  | sprint 1 | DES-004           | TST-018, TST-037                             | approved | —             |
| REQ-005 | training-session   | sprint 2 | DES-005           | TST-019, TST-020, TST-022, TST-023, TST-026 (TST-021 deferred) | approved | —             |
| REQ-006 | study-modes        | sprint 3 | DES-006           | TST-024, TST-025, TST-036, TST-038           | approved | —             |
| REQ-007 | question-types     | sprint 4 | DES-008           | TST-028, TST-029, TST-030, TST-031, TST-039 | approved | —             |
| REQ-008 | study-modes        | sprint 4 | DES-007           | TST-032, TST-033, TST-034, TST-035, TST-037 | approved | —             |
| REQ-009 | progress-persistence | sprint 5 | DES-009          | TST-040, TST-041, TST-042, TST-043, TST-044, TST-045, TST-051 | approved | —             |
| REQ-010 | i18n-runtime       | sprint 5 | DES-010           | TST-046, TST-047, TST-048, TST-049, TST-050 | approved | —             |

> The `Design` column references the DES- decisions that shape the REQ (sprint 4 for REQ-007/REQ-008);
> the `Tests` column references the TSTs (`docs/sprints/sprint-01/..4/`).

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | partial  | REQ-102      | Response-time target not set for this increment (small catalogue, browser-local) — deferred |
| Security          | partial  | REQ-009      | Progress stored locally in the browser (`localStorage`) — no accounts, no personal data, no authoritative result; the RVW-116 tripwire was assessed as **not tripped** (DEC-023) — accepted |
| Data & persistence | yes     | REQ-009      | Per-question progress persisted per exam area; reset per area; no server storage this increment |
| Reliability       | partial  | REQ-004      | Catalogue load errors not specified yet — deferred to DESIGN |
| Usability         | partial  | REQ-001, REQ-003, REQ-008, REQ-010 | Runtime language switch adds an interactive control covered by REQ-103; visual style OQ-001 (resolved) |
| Maintainability   | yes      | REQ-101, REQ-102 | — |
| Accessibility     | yes      | REQ-103      | Target met: keyboard, contrast >= 4.5:1, non-colour state |
| Compatibility     | partial  | REQ-102      | Target browsers/versions not listed — deferred |

## Open Questions

_Questions that need resolution before requirements are finalized. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved. On carry-over to the next sprint, only `status: pending` questions are kept._

### OQ-005 — How is the progress stored (shape and key)?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** architectural
- **raised_at:** sprint 5 (REQS, REQ-009)
- **question:** What exactly is persisted per question (a compact record: answered, attempts, correct, last timestamp, last answer) and under which storage key(s) — one key per exam area?
- **resolved_at:** "2026-12-11"
- **resolved_in:** DESIGN
- **answer:** "One `localStorage` key per exam area (`progress:<area>`) holding a versioned object `{v:1, questions:{<qn>:{attempts, correct, last_at, last_answer}}}`. `last_answer` is the answer's position (language-neutral) for mcsa and the typed text for match-text/open-text; a question absent from `questions` counts as not answered."
- **answered_by:** user
- **confidence:** High
- **traces:** [DEC-024, DES-009]

### OQ-006 — How is "reset progress" exposed?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** behavioral
- **raised_at:** sprint 5 (REQS, REQ-009)
- **question:** Where does the "reset progress" control live (training page? licence-level page?) and does it ask for confirmation before clearing the area's progress?
- **resolved_at:** "2026-12-11"
- **resolved_in:** DESIGN
- **answer:** "A 'reset progress' control on the training page (under the question sidebar); it asks for confirmation before clearing the current exam area's stored progress (the operation cannot be undone)."
- **answered_by:** user
- **confidence:** High
- **traces:** [DES-009]

### OQ-007 — How is the runtime language switch implemented?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** architectural
- **raised_at:** sprint 5 (REQS, REQ-010)
- **question:** Does the in-place FR ⇄ DE switch re-render the current question from data already on the client, or re-fetch from the server? And where does the per-area fallback language come from?
- **resolved_at:** "2026-12-11"
- **resolved_in:** DESIGN
- **answer:** "Client-side re-render, no server round-trip: the page embeds both languages' UI labels and the questions already carry FR and DE text, so the switch re-renders the current question in place and the session is preserved. The fallback is the other available language of the exam area (FR/DE for amateur radio)."
- **answered_by:** user
- **confidence:** High
- **traces:** [DEC-025, DES-010]

### OQ-008 — Is a visible progress summary in scope?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** scope-shaping
- **raised_at:** sprint 5 (REQS, REQ-009)
- **question:** The project card's example shows "2 answered, 1 correct (50 %)" after a reload. Does this increment include a visible progress summary, or is the restored question-sidebar status (green/red per question) enough to satisfy REQ-009 AC1?
- **resolved_at:** "2026-12-11"
- **resolved_in:** DESIGN
- **answer:** "Yes — a minimal progress summary line is shown on the training page (e.g. '2 answered · 1 correct (50 %)'), computed from the persisted progress plus the current session; it is small and stays inside TASK-006's 3 points."
- **answered_by:** user
- **confidence:** High
- **traces:** [DEC-026, DES-009]

_Earlier questions: OQ-003 (match-text diacritics) and OQ-004 (mode-screen routing) were resolved in
sprint 4; OQ-001 (visual identity) and OQ-002 (accessibility target) were resolved in sprint 1._
