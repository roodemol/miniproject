# Exam Navigator — Demo

_Slides for a 7-minute demo. One slide per part, separated by `---`. All numbers are taken from the
repository (see the Appendix for the commands and their output)._

---

## 1 · Intro (1 min)

**Domain** — exam preparation for the **Luxembourg amateur-radio licence**. The app practises the
official **ILR** question catalogue (509 questions) for the three licence levels **BASE · NOVICE ·
HAREC**, following the course's own topic structure (Technique, Operating, Regulations).

**User** — one person: a **participant of the Luxembourg amateur-radio course** (sponsor: Réseau
Luxembourgeois / RL). She revises in short sessions on phone or laptop, in **French or German**.

**Goals of the product**

- Practise the real catalogue by **topic**, and answer questions with immediate feedback.
- See **which topics she still fails**, and **repeat her own mistakes**.
- **Keep her progress** between sessions, in the browser.
- Work **bilingually** (FR ⇄ DE), switchable at any time.
- Be built as a **generic** learning platform: more exam areas can be added without rebuilding the core.

---

## 2 · Delivered (2 min)

### Features — requirement, name, status

| Req / Task | Feature | Status |
|---|---|---|
| REQ-001 | Home screen lists the exam areas (amateur radio active; others greyed out) | delivered |
| REQ-002 | Licence-level selection (BASE / NOVICE / HAREC, with derived counts) | delivered |
| REQ-003 | Navigation to Training and About | delivered |
| REQ-004 | Question catalogue loaded and served (509 questions, per-question folders) | delivered |
| REQ-005 | Answer mcsa questions (select → submit → green/red; picture answers) | delivered |
| REQ-006 | Topic training with a question sidebar | delivered |
| REQ-007 | Answer match-text and open-text questions | delivered |
| REQ-008 | Study-mode selection screen (6 tiles) | delivered |
| REQ-009 | Persist the learning progress (per question, per exam area) | delivered |
| REQ-010 | Switch the interface language at runtime (FR ⇄ DE, in place) | delivered |
| TASK-013 | Repeat wrong answers + single question by number (R3) | backlog |
| TASK-023 | Random-questions mode with a chosen count (R3) | backlog |
| — | Exam simulation (mode 5: sub-tests, timers, pass/fail) | backlog |
| — | Fact sheets (NATO, band plan, licence comparison, QSO, Q codes, abbreviations, organisations) | backlog |
| — | Statistics page and exam-information page | backlog |
| — | Per-question explanations + AI features (scoring, explanations, image redraw) | backlog |
| — | Server accounts (2FA), cross-device sync, export/import | backlog |
| — | English / Luxembourgish; PWA & offline; dark mode | backlog |
| TASK-019 | About-page rework | backlog |
| TASK-010 | E2E browser test layer | backlog |

### Qualities — non-functional requirement, quality, target, met?

| Req | Quality | Target | Met? |
|---|---|---|---|
| REQ-101 | Maintainability | source under `src/`, tests mirror it, each module documented | ✅ met |
| REQ-102 | Deployment | container builds; port 8000; ARM64; ≤ 512 MB | ✅ met (deployed to the training server) |
| REQ-103 | Accessibility | keyboard-operable, visible focus, contrast ≥ 4.5:1, state never colour-only | ✅ met (policy tests) |

### Artefacts — what, where

| Artefact | Path |
|---|---|
| Code — application | `src/app.py`, `src/catalogue.py`, `src/i18n/`, `src/templates/*.html`, `src/static/*.js`, `src/static/style.css` |
| Tests | `tests/unit/`, `tests/integration/`, `tests/policy/`, `tests/js/` |
| Specification & design | `docs/project.md`, `docs/sprints/sprint-05/reqs.md`, `design.md`, `test-strategy.md`, `preview.md`, `review.md`; `.gse/decisions.md` |
| Data — catalogue | `data/amateurfunk-ilr/ilr-questions.data.json` (509 questions) |
| Data — figures & answer pictures | `data/amateurfunk-ilr/questions/qNNN/` (216 redrawn SVG: 92 figures + 124 answer pictures) |

---

## 3 · Numbers (2 min)

### Size — counted with `git ls-files` + `wc -l`

| Area | Files | Lines |
|---|---|---|
| Code (`src/`) | 18 | 3 145 |
| Tests (`tests/`) | 32 | 3 234 |
| Documentation (`docs/`) | 63 | 9 381 |
| Project state (`.gse/`) | 9 | 2 808 |
| Data (catalogue + images) | 952 | — |
| **Tracked files, total** | **1 184** | — |

### Test coverage

| Suite | Tool | Coverage | Tests |
|---|---|---|---|
| Python (`src/`) | pytest + pytest-cov | **97 %** (256 stmts, 7 missed) | 126 passed |
| JavaScript (`src/static/*.js`) | `node --test --experimental-test-coverage` | **95.36 % lines · 79.49 % branches · 93.75 % funcs** | 83 passed |

Python per file: `app.py` 99 % · `catalogue.py` 97 % · `i18n/__init__.py` 91 %.
JavaScript per file: `session.js` 100 % · `progress.js` 97.64 % · `training.js` 94.04 %.

---

## 4 · GSE-One (2 min)

_Strengths and weaknesses of the GSE-One method, as experienced on this project (the presenter's own
words)._

**Strengths**

1. **It takes a lot of work off your hands, and the result matches the wishes quite well.**
   *Moment:* how it reviewed my requirements and then adopted them "partially" — I write "partially" because the requirements were too extensive for this project.
2. **The automatic creation of the tests.** When I developed software myself until now, I checked much less. As I come from the hardware world, I have also tested a lot directly on the circuit with a multimeter or an oscilloscope, and for that I always wrote test functions to test, for example, a DA converter. How that can be done with GSE, I still can't quite imagine.
3. **The reviewers and the devil's advocate.** With us, normally only 1–2 people work on a project, so it isn't tested so thoroughly.

**Weaknesses**

1. **It's not always quite clear where you are in the GSE cycle.**
   *Moment:* I often asked where we currently are. Maybe this could be cleaned up by tagging your answers and your work somehow, for example in square brackets: `[Review]` … `[Devil's advocate]`.
2. **It's also not always quite clear what's running in the background.**

---

## Appendix — commands and output

Everything above is measured, not estimated. Commands run from the repository root
(`/home/roodemol/ai4se/miniproject`), and their real output follows.

### File and line counts

```bash
git ls-files 'src/*'   | xargs wc -l   # 18 files, 3145 lines
git ls-files 'tests/*' | xargs wc -l   # 32 files, 3234 lines
git ls-files 'docs/*'  | xargs wc -l   # 63 files, 9381 lines
git ls-files '.gse/*'  | xargs wc -l   #  9 files, 2808 lines
git ls-files | wc -l                   # 1184 tracked files
```

### Python coverage

```bash
python3 -m pytest --cov=src --cov-report=term-missing
```

```
Name                   Stmts   Miss  Cover   Missing
----------------------------------------------------
src/__init__.py            0      0   100%
src/app.py               108      1    99%   373
src/catalogue.py         125      4    97%   82, 84, 90, 95
src/i18n/__init__.py      23      2    91%   31-32
----------------------------------------------------
TOTAL                    256      7    97%
126 passed, 1 warning in 10.97s
```

_(The presenter's template mentioned `uv run --with pytest-cov pytest --cov=app`; this project's
package is `src`, so the command was adapted to `--cov=src`. There is no TypeScript / vitest in this
project.)_

### JavaScript coverage

```bash
cd tests/js && node --test --experimental-test-coverage
```

```
ℹ tests 83
ℹ pass 83
ℹ fail 0
ℹ file            | line % | branch % | funcs % | uncovered lines
ℹ     progress.js |  97.64 |    89.87 |  100.00 | 34-35 114-115 207-208
ℹ     session.js  | 100.00 |    93.90 |  100.00 |
ℹ     training.js |  94.04 |    67.41 |   92.41 | 124-125 143-144 149-153 …
ℹ     dom-stub.js |  93.67 |    87.95 |   90.00 | 29-30 52-53 66-72 155-156 185-186
ℹ all files       |  95.36 |    79.49 |   93.75 |
```
