---
gse:
  type: preview
  sprint: 4
  branch: gse/sprint-04/integration
  preview_variant: static
  scaffold_path: null
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [PLN-004]
    implements: [REQ-007, REQ-008]
    decided_by: [DES-007, DES-008]
---

# Preview — Sprint 4

> Static preview (throwaway). Companion mock-up for humans: `preview/sprint-04/vorschau.html`
> (kept out of the repository by the `preview/` entry in `.gitignore`). Preview variant `static`
> was chosen because the project has **no build step** (server-rendered Jinja2 + vanilla JS), so a
> scaffold would add nothing — and it matches sprint 3's static preview.

Preview targets: **TASK-022** (UI preview — mode-selection screen) and **TASK-004** (feature/UI
preview — the two new question types).

## Preview: TASK-022 — Study-mode selection screen (UI)

```
┌───────────────────────────────────────────────────────────────┐
│  Exam Navigator                                    DE ǀ FR      │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│  Modus wählen                                                  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐           │
│  │ Thementraining│ │ Zufällige    │ │ Wiederholung │           │
│  │ Themen wählen │ │ Fragen       │ │ falscher ... │           │
│  │ Öffnen →      │ │ bald verfügbar│ │ bald verfügbar│          │
│  └──────────────┘ └──────────────┘ └──────────────┘           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐           │
│  │ Einzelne     │ │ Prüfungs-    │ │ Merkblätter  │           │
│  │ Frage per Nr.│ │ simulation   │ │              │           │
│  │ bald verfügbar│ │ bald verfügbar│ │ bald verfügbar│          │
│  └──────────────┘ └──────────────┘ └──────────────┘           │
└───────────────────────────────────────────────────────────────┘
```

- **Route:** `GET /amateurfunk/{level}/modes`; an unknown level → the styled 404 (DES-007).
- **Active tile:** Thementraining (an anchor) → `/amateurfunk/{level}/topics` (the existing flow).
- **Inactive tiles:** non-anchor elements (`<div>`), `aria-disabled="true"`, a visible
  "bald verfügbar" / "bientôt disponible" pill, muted styling. Clicking does nothing.
- **Bilingual:** German and French labels (FR: Entraînement par thème / Questions aléatoires /
  Répétition des erreurs / Question unique par numéro / Simulation d'examen / Aide-mémoire).
- **Responsive:** tiles reflow to a single column on a phone.

## Preview: TASK-004 — Match-text and open-text questions (Feature + UI)

```
┌───────────────────────────────────────────────┬───────────────┐
│ Frage 440 — Textantwort                        │ Fragen dieser │
│ Schreibe die Antwort in Buchstaben.            │ Sitzung        │
│ ┌───────────────────────────────────────────┐ │ 1 ✓  2 ✗  3 ≈ │
│ │ lima xray one romeo tango golf yankee      │ │ [4]  5   6    │
│ └───────────────────────────────────────────┘ │               │
│ [ Übermitteln ]                                │ ✓ richtig     │
│ ✅ Richtig — Vergleich ohne Groß/Klein,        │ ✗ falsch      │
│    Leerzeichen, Bindestriche und Akzente       │ ≈ teilweise   │
│ Lösung: LIMA X-RAY ONE ROMEO TANGO …           │ (nicht grün)  │
├───────────────────────────────────────────────┤               │
│ Frage 512 — Freie Antwort                      │               │
│ ┌───────────────────────────────────────────┐ │               │
│ │ (freie Antwort tippen)                     │ │               │
│ └───────────────────────────────────────────┘ │               │
│ [ Antwort abschicken ]                         │               │
│ Lösung: …                                      │               │
│ Wie war deine Antwort?                          │               │
│ [✅ Richtig] [≈ Teilweise] [❌ Falsch]          │               │
│                                [ Zurück ]      │               │
└───────────────────────────────────────────────┴───────────────┘
```

**Walkthrough — match-text**
1. The session shows a match-text question (text input, `maxlength` bounded).
2. The candidate types an answer and submits.
3. Comparison normalises **both** sides: NFD + strip combining marks (diacritics), lower-case,
   collapse whitespace, drop hyphens. Equal → green "Richtig"; else → red + the solution shown.
4. An **empty** answer is wrong.

**Walkthrough — open-text**
1. The session shows an open-text question (textarea).
2. On submit, the expected **solution is revealed**.
3. The candidate self-assesses **Richtig / Teilweise / Falsch** (no AI scoring).
4. The choice is recorded and shown; the sidebar reflects it.

**Edge cases**
- Mixed session: mcsa / match-text / open-text questions follow each other; each renders its own
  interaction and resets the selection on "next".
- Sidebar: `partial` shows as **≈** with an `aria-label` (not a third colour) and counts as **not
  correct** (REQ-103).
- Reload / language switch: the session order and statuses persist (`sessionStorage`).

## UX Notes

_Findings of the `/gse:preview` Step 2.5 UX pass (ux-advocate), sprint 4. Resolutions folded into
DES-007 / DES-008 or deferred to a pool task where noted._

| ID | Sev. | Finding | Resolution |
|----|------|---------|------------|
| RVW-119 | HIGH | The five inactive tiles' text fails WCAG AA contrast on the muted background (~2.2:1 title, ~4.1:1 subtitle; REQ-103 target 4.5:1) | **Fix at PRODUCE.** Mute the tiles via background/border only; darken the title/subtitle text to ≥ 4.5:1; add a policy test over the stylesheet. |
| RVW-120 | MEDIUM | The accent `#6599cd` gives ~3.0:1 for white-on-accent button labels and accent text (exists app-wide, predates sprint 4) | **Pool task TASK-025** (app-wide). New sprint-4 UI uses a darker accent shade for text/fills. *Reported by the UX pass — to be verified with a contrast tool at fix time.* |
| RVW-121 | MEDIUM | The muted text token is ~4.31:1 on the page background (just under 4.5:1) | **Fix at PRODUCE:** darken the muted value used on `--bg`, or place hints on white panels. |
| RVW-122 | MEDIUM | No visible focus indicator shown; it must be distinct from the "current question" ring | **Fix at PRODUCE:** explicit `:focus-visible` outline with offset, distinct from `.qbtn.now`; covered by the a11y policy test. |
| RVW-123 | MEDIUM | `aria-disabled` on a non-focusable `<div>` hides the five future modes from assistive tech | **Amended in DES-007:** the five inactive tiles are exposed as disabled widgets (`role="link" aria-disabled="true"` or `<button disabled>`) so screen-reader users discover the roadmap. |
| RVW-124 | MEDIUM | Sidebar question buttons drawn at 34 px vs REQ-103's 44 px target | **Fix at PRODUCE:** ensure the sidebar target is ≥ 44 px. |
| RVW-125 | MEDIUM | Open-text self-assessment shows no recorded/selected state and cannot be changed | **Amended in DES-008:** mark the chosen button (`aria-pressed`) + a confirmation line; re-selectable until "next". |
| RVW-126 | LOW | Language switch does not indicate the current language | Fix at PRODUCE: mark the active language + `aria-current`. |
| RVW-127 | LOW | Match-text input has no visible label and may not submit on Enter | Fix at PRODUCE: visible `<label>`, submit on Enter (form + `type="submit"`). |
| RVW-128 | LOW | Inert tiles give no feedback on tap (touch) | Keep the always-visible "bald verfügbar" label above the fold; acknowledge a tap neutrally if REQ-008 AC3 allows. |
| RVW-129 | LOW | If only "Öffnen →" is the anchor, the tile's hit area is too small | Fix at PRODUCE: the whole active tile is the anchor, with an accessible name ("Thementraining — Öffnen"). |
| RVW-130 | LOW | The preview visualises only success paths | Note for PRODUCE/TESTS: cover the wrong/empty match-text path and the open-text pre-reveal state; state never by colour alone. |

## Inform-tier Decisions

- **Static** preview variant (no scaffold) — the project has no build step (Jinja2 + vanilla JS), so a scaffold would add nothing; matches sprint 3.
- Placeholder question content reuses **real catalogue examples** (q440's NATO solution) for realism.
- The mock-up lives under `preview/` (gitignored) rather than inside the sprint folder, keeping the repository clean.
- The "partial" sidebar status is a **glyph (≈) with an `aria-label`**, not a third colour (REQ-103).
