---
gse:
  type: doc
  title: "Exam Navigator — Project Card"
  sprint: 0
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: []
---

# Exam Navigator — a Luxembourg amateur-radio candidate practises the ILR question catalogue and sees which topics she still fails

One sentence: Exam Navigator is a generic exam-preparation web app; its first (and only active) exam area is the Luxembourg amateur radio — a candidate (BASE / NOVICE / HAREC) trains on the 509-question ILR catalogue and studies in French or German.

## User

One user: a participant of the Luxembourg amateur-radio course (RL / ILR) preparing for one of the three licence exams. She revises in short sessions on phone or laptop, in French or German, and follows the course's own topic structure (Technique, Operating, Regulations).

## Problem

Today the ILR catalogue is a 509-question PDF and a raw JSON file with no trainer around it: she cannot tell which of the 16 topic categories she still fails, she has no trainer to repeat her own mistakes, and her results are lost as soon as she closes the page.

## Requirements

Scope for now = sections 1, 2, 3, 4, 5, 6 and 10 of the requirements document, reduced to four study modes and three question types. Each requirement carries one concrete, testable example.

R1 — Platform, exam selection and About (Sections 1, 2, 10). Home screen lists the exam areas: amateur radio enabled, inland waterway and driving theory greyed out and not clickable. Inside amateur radio the user picks a licence level. Navigation reaches Training and About; the About page shows app name and version, EUPL v1.2 for the software, © ILR for the question catalogue and the repository link.
Example: HAREC → 509 questions available, NOVICE → 235, BASE → 77; clicking « Binnenschifffahrt » does nothing.

R2 — Three question types (Section 5). Type 1a mcsa: exactly one correct answer, answers shuffled, immediate correct/incorrect feedback. Type 2 match-text: text compared to the `solution`, case and spaces normalised. Type 3 open-text: free answer, then self-assessment (correct / partial / wrong) against the `solution`; no AI scoring.
Example: mcsa question 1 — "Watt (W)" correct among four answers; match-text question 440 "LX1RTGY" → expected « LIMA X-RAY ONE ROMEO TANGO GOLF YANKEE », typed « lima xray one romeo tango golf yankee » → correct. Catalogue: 447 mcsa, 9 match-text, 53 open-text.

R3 — Four study modes with a question sidebar (Section 6). Topic training (pick categories), random questions, repeat wrong answers, single question by number. The sidebar shows every question of the session as a numbered button: neutral (not answered), green (correct), red (wrong), highlighted (current), and clicking a button jumps to that question.
Example: topic training on category 1.1 → 21 questions for BASE, 69 for NOVICE, 108 for HAREC; after a session with 3 wrong answers, « repeat wrong answers » builds a session of 3 questions.
_(Delivery note, sprint 4 — DEC-020: R3 is delivered in phases. The mode-selection screen (REQ-008) ships in sprint 4 with only "Thementraining" active; "random questions", "repeat wrong answers" and "single question by number" follow in later increments (pool TASK-023, TASK-013). The demo step 5 is reachable once those ship.)_

R4 — Progress persistence and multilingual UI (Sections 3, 4). Per question and per exam subject, store answered (yes/no), correct (yes/no) and the timestamp of the last answer, in the browser (`localStorage`); progress is exam-area-specific. Language switch FR ↔ DE at runtime, without reload, for UI texts, questions, answers and solutions; a missing text falls back to the first language of that area.
Example: answer 2 questions (1 correct, 1 wrong) in amateur radio, reload the page → the progress view still shows 2 answered, 1 correct (50 %); switching to DE mid-question changes the question text in place.

## Out of scope

In the requirements document but not built now (they stay in the backlog):

- Fact sheets (Section 8): the seven sheets (NATO, band plan, licence comparison, example QSO, Q codes, abbreviations, organisations) are content work for a later increment.
- Exam simulation (Section 6, mode 5): three sub-tests, countdown timers, per-part scoring, pass/fail. The card also leaves open where the time limits come from — Section 9 says the ILR guide states none.
- mcma question type 1b (Section 5, no question of this type exists) and matching type 4.
- Persistence items deferred to future extensions (Section 3): server-side accounts with 2FA, cross-device synchronisation, export/import of progress as JSON, resume the interrupted session on next launch.
- Statistics page (Section 7) and exam-information page (Section 9).
- Per-question explanations (Section 13) and all AI features: AI scoring of open text, AI-generated explanations, AI redrawing of figures (Sections 12, 13, 15).
- PWA install and offline service worker (Section 19).
- Extra languages EN / LB (Section 4); content for the other exam areas (greyed out only, Section 21.1).
- Dark / light mode switch, RL logo and per-area colour schemes (Sections 17, 21.2).
- Teacher mode / QR projection, spaced repetition, push notifications, audio for NATO and QSO (Section 15).

## Open questions

- If the build runs late, do the match-text and open-text types slip to the next increment (an mcsa-only delivery), or do they stay and something else gives?
- Repeat-wrong-answers mode: the document leaves the success-rate threshold configurable — what default value for this increment (e.g. below 60 %)?
- Explanations field (Section 13): no explanations exist yet — hide it, or show an empty placeholder after the answer?
- Images: the requirements document says (Section 12) the 92 ILR figures are © and must be redrawn as SVG; you confirmed they may be used. The card follows your ruling — figures shown as they are, a few redrawn as SVG. The requirements document should be corrected.

## Technology

The course Python stack — FastAPI with HTML pages (Jinja2) and a JSON API, `sqlite3` available, installed with `~/ai4se/ai4se-kit/tutor stack py`; one root `Dockerfile` kept as it is, port 8000, ARM64, 512 MB. In this increment progress lives in the browser (`localStorage`), so no database is written; the question catalogue is read from `data/amateurfunk-ilr/ilr-questions.data.json` (508 KB, 509 questions, version 1), figures from `data/amateurfunk-ilr/images/<qn>/`. UI languages from FR/DE resource files, separate from the application logic.

Licences: software EUPL v1.2; question data © ILR – Institut Luxembourgeois de Régulation (not EUPL). The repository is public for deployment.

## Demo

Six minutes, on the deployed app:

1. Home screen: amateur radio enabled, inland waterway greyed out and not clickable.
2. Pick BASE and category 1.1 → topic session of 21 questions, sidebar visible.
3. Answer one mcsa correctly (green) and one incorrectly (red, correct answer revealed); show one match-text or open-text question.
4. Switch the language FR ↔ DE — question and answers change with no reload.
5. Run « repeat wrong answers » → the session contains exactly the questions missed in step 3.
6. Open progress (1 correct of 2 = 50 %), reload the page, show it is still there.
7. Show one GSE-One Gate (a decision that was escalated) and tell one lesson learned.

## Milestones

Card validated on day 4 · plan at 16:30 on day 5 · delivery at 11:30 on day 6.
