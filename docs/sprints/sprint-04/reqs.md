---
gse:
  type: requirement
  sprint: 4
  branch: gse/sprint-04/integration
  carried_from: 3
  elicitation_summary: >-
    Sprint 4 user intent (verbatim): "im nächsten Sprint arbeiten wir am Task-004" plus a set of
    small changes — (1) rework the About page in both languages (new heading "Exam Navigator —
    Version x.y.z" in a larger font, merged intro, drop the "Vibe Coding"/GSE-One note, the line
    "Diese Software steht unter der EUPL v1.2" with a clickable licence link opening on the EU
    server); (2) show the answer pictures roughly twice as large; (3) nest the navigation: after
    the licence level, a study-mode selection screen of six tiles with the not-yet-built modes
    greyed out; (4) give the back button the same style as the submit button. Agent reformulation
    — functional themes: (a) answer the catalogue's match-text and open-text questions, (b) a
    study-mode selection screen as the entry point to the modes, (c) the About page reworked.
    Quality expectations: always bilingual FR/DE, keep the accessibility baseline, simple and
    distraction-free.
  traces:
    derives_from: [PLN-004]
    decided_by: [DEC-020]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Requirements — Sprint 4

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
> `carried_from: 3`) — the complete current state carried from sprint 3. The first activity that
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
- **Changed:** sprint 1 — About discloses AI-assisted creation (RVW-036); language switch added as AC3 (RVW-012); sprint 3 — header/menu polish (TASK-018); sprint 4 — About reworked: new heading, merged intro, AI-assistance note removed, clickable EUPL licence link (TASK-019; RVW-101/RVW-106/RVW-107/RVW-110/RVW-111)
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** navigate to the Training area and to an About page; the About page shows the heading "Exam Navigator — Version MAJOR.MINOR.PATCH" (the version comes from the application, rendered "Version MAJOR.MINOR.PATCH") in a larger font, followed by the merged intro paragraph — DE: "Exam Navigator ist eine mehrsprachige Lernplattform zur Prüfungsvorbereitung. Das erste Thema ist der luxemburgische Amateurfunk (BASE, NOVICE, HAREC). Entwickelt für den RL (Radioamateurs du Luxembourg)."; FR: "Exam Navigator est une plateforme d'apprentissage multilingue pour la préparation d'examens. La première matière est la radio amateur luxembourgeoise (BASE, NOVICE, HAREC). Développé pour le RL (Radioamateurs du Luxembourg)." — then the line DE "Diese Software steht unter der EUPL v1.2" / FR "Ce logiciel est publié sous la licence EUPL v1.2", where "EUPL v1.2" links to the EUPL text page `https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12` and opens in a new window/tab, then the © ILR notice for the question catalogue, and the repository link `https://github.com/roodemol/miniproject`. The former AI-assistance ("vibe coding") note is removed.
- **Rationale:** reach the training area, and understand what the app is and under which licences it is published
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the home screen, when I open About, then I see the heading "Exam Navigator — Version MAJOR.MINOR.PATCH" in a larger font, the merged intro paragraph, the licence line with a clickable "EUPL v1.2", the © ILR notice and the repository link — in both FR and DE.
  2. Given the About page, when I click "EUPL v1.2", then `https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12` opens in a new browser window/tab; the repository link likewise opens the repository in a new window/tab.
  3. Given the About page, then no AI-assistance / "vibe coding" / GSE-One mention is shown.
  4. Given the home screen, when I start training, then I reach the licence-level choice (REQ-002) and, after choosing a level, the study-mode screen (REQ-008); choosing Thementraining there opens the Training page (REQ-006).
  5. Given the home screen, when I switch FR/DE, then the UI text changes to the chosen language.
- **Traces:** derives_from (TASK-003, TASK-019) | tested_by (TST-003, TST-005, TST-006, TST-012, TST-013, TST-027) | supersedes (—) | superseded_by (—)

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
- **Changed:** sprint 3 — picture answers (ticket #4); was "select-then-submit feedback" in sprint 2
- **Type:** functional
- **Actor:** course participant (candidate)
- **Capability:** within a chosen licence level, be served the mcsa questions one after another in a random order; each question shows its text and its answers in a shuffled order; the candidate **selects an answer and submits it** to get the result — a correct choice highlighted green, or a wrong choice highlighted red with the correct answer highlighted green; the candidate then moves to the next question
- **Rationale:** the core purpose — practise the questions; today nothing can be answered after choosing a level (advisor ticket #1)
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a chosen licence level that has mcsa questions, when I start a session, then the questions are presented one at a time in a random order.
  2. Given a question is displayed, when I look at its answers, then the answer options appear in a shuffled order (not necessarily the catalogue order).
  3. Given I select an answer and submit it, when it is correct, then its answer row is highlighted green; when it is wrong, then its row is highlighted red and the correct answer's row is highlighted green.
  4. Given the result is shown, when I continue, then the next question is displayed.
  5. Given a question whose answers are pictures (no text), when it is displayed, then each answer shows its picture (with alternative text) and can be selected and submitted like a text answer.
- **Traces:** derives_from (TASK-012, TASK-015) | tested_by (TST-019, TST-020, TST-021 — deferred, TST-022, TST-023, TST-026) | supersedes (—) | superseded_by (—)

### REQ-006 — Topic training with a question sidebar

- **Feature:** study-modes
- **Status:** approved
- **Since:** sprint 3
- **Changed:** sprint 3 (post-review: AC3/AC4 clarified, AC5 multi-select added — RVW-055); sprint 4 — the session also contains the category's match-text and open-text questions (REQ-007, RVW-103)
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
  5. Given several topic categories are selected, when the session starts, then it contains the union of their questions, in catalogue order (RVW-055).
- **Traces:** derives_from (TASK-005) | tested_by (TST-024, TST-025) | supersedes (—) | superseded_by (—)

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
- **Traces:** derives_from (TASK-004) | tested_by (—) | supersedes (—) | superseded_by (—)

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
- **Traces:** derives_from (TASK-022) | tested_by (—) | supersedes (—) | superseded_by (—)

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
- **Traces:** derives_from (TASK-003) | tested_by (TST-018) | supersedes (—) | superseded_by (—)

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
| REQ-103 | app-accessibility  | sprint 1 | DES-004           | TST-018                                      | approved | —             |
| REQ-005 | training-session   | sprint 2 | DES-005           | TST-019, TST-020, TST-022, TST-023, TST-026 (TST-021 deferred) | approved | —             |
| REQ-006 | study-modes        | sprint 3 | DES-006           | TST-024, TST-025                             | approved | —             |
| REQ-007 | question-types     | sprint 4 | —                 | —                                            | approved | —             |
| REQ-008 | study-modes        | sprint 4 | —                 | —                                            | approved | —             |

> The `Design` column references the DES- decisions of the sprint that introduced the REQ; the
> `Tests` column references the sprint's TSTs (`docs/sprints/sprint-01/..3/`).

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | partial  | REQ-102      | Response-time target not set for this increment (small catalogue, browser-local) — deferred |
| Security          | partial  | —            | No accounts, no personal data this increment; question data is public — accepted |
| Reliability       | partial  | REQ-004      | Catalogue load errors not specified yet — deferred to DESIGN |
| Usability         | partial  | REQ-001, REQ-003, REQ-008 | Visual style and look-and-feel not specified — OQ-001 (resolved) |
| Maintainability   | yes      | REQ-101, REQ-102 | — |
| Accessibility     | yes      | REQ-103      | Target met: keyboard, contrast >= 4.5:1, non-colour state |
| Compatibility     | partial  | REQ-102      | Target browsers/versions not listed — deferred |

## Open Questions

_Questions that need resolution before requirements are finalized. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved. On carry-over to the next sprint, only `status: pending` questions are kept._

### OQ-003 — Match-text: are accented letters also folded?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** behavioral
- **raised_at:** sprint 4 (REQS, REQ-007 — RVW-113)
- **question:** The comparison ignores case, whitespace and hyphens. Should accented/composed letters (é → e, ç → c) also be folded for match-text answers?
- **resolved_at:** —
- **resolved_in:** —
- **answer:** —
- **answered_by:** —
- **confidence:** —
- **traces:** []

### OQ-004 — Where does the study-mode selection screen live?

- **status:** pending
- **resolves_in:** DESIGN
- **impact:** architectural
- **raised_at:** sprint 4 (REQS, REQ-008)
- **question:** Should the mode-selection screen be its own page with its own URL (linkable, natural Back behaviour), or is it rendered inline above the session?
- **resolved_at:** —
- **resolved_in:** —
- **answer:** —
- **answered_by:** —
- **confidence:** —
- **traces:** []

_OQ-001 (visual identity) and OQ-002 (accessibility target) were resolved in sprint 1 (see `docs/sprints/sprint-01/reqs.md`)._
