---
gse:
  type: preview
  sprint: 5
  branch: gse/sprint-05/integration
  preview_variant: static
  scaffold_path: null
  status: approved
  created: "2026-12-11"
  updated: "2026-12-11"
  traces:
    derives_from: [PLN-005]
    implements: [REQ-009, REQ-010]
    decided_by: [DES-009, DES-010, DEC-024, DEC-025, DEC-026]
---

# Preview — Sprint 5

> Static preview (throwaway). Companion mock-up for humans: `preview/sprint-05/vorschau.html`
> (kept out of the repository by the `preview/` entry in `.gitignore`). Variant `static` chosen
> because the project has **no build step** (server-rendered Jinja2 + vanilla JS) — a scaffold
> would add nothing, and it matches the sprint-3 / sprint-4 static previews.

Preview target: **TASK-006** — R4 (progress persistence + runtime language switch). Three new
surfaces on the **existing training page**: a progress summary line, a reset control with
confirmation, and the in-place FR⇄DE switch. No new page.

## Preview: TASK-006 — Progress line, reset, and live language (UI + feature)

```
  ┌──────────────────────────────────────────────────────────────────────┐
  │  Exam Navigator   Startseite  Über                          [ FR ][DE]│  ← switch (live)
  ├──────────────────────────────────────────────────────────────────────┤
  │  Training · HAREC                                                     │
  │  ┌─────────┐   Frage 3 von 12        ( 2 beantwortet · 1 richtig 50% )│  ← NEW summary
  │  │ 1 ✗ 2 ✓ │   Welche Einheit hat die elektrische Leistung?           │
  │  │ 3 4 5 6 │   ○ Ampere (A).      ✗                                  │
  │  │ 7 8 9 … │   ● Watt (W).        ✓                                  │
  │  └─────────┘   ○ Volt (V).                                           │
  │                ○ Ohm (Ω).                                            │
  │                ✗ Falsch — Richtige Antwort: Watt (W).                 │
  │                [ Weiter → ]                                          │
  │                ────────────────────────────────────────────────      │
  │                Fortschritt für Amateurfunk   [ Fortschritt zurücksetzen ]│ ← NEW reset
  └──────────────────────────────────────────────────────────────────────┘
```

**Interactions.**

- **Progress summary line** — shown next to "Frage X von Y": `<answered> beantwortet · <correct> richtig (<rate> %)`, computed from the persisted per-area record plus the current session (DEC-026). Updates after each answered question.
- **Reset control** — a secondary button under the sidebar; a click opens a confirmation dialog ("… wird gelöscht (alle Lizenzstufen). Das kann nicht rückgängig gemacht werden." → Abbrechen / Löschen). Löschen removes the area's `localStorage` key (DEC-024, DES-009).
- **Language switch** — the existing FR/DE control now switches **in place**: the UI labels, question, answers and solution change immediately, the question index and recorded answers stay, and the page does not reload (DEC-025, DES-010). The chosen language is remembered across a reload.
- **Reload** — the sidebar restores each question's status from the persisted record; the summary line is recomputed.

**States shown in the mock-up.**

1. **Zustand 1 — Deutsch**: the training page with the progress line and the reset control (both marked *new*).
2. **Zustand 2 — Zurücksetzen**: the confirmation dialog before clearing the area's progress.
3. **Zustand 3 — Französisch**: the same question 3 after switching to FR — labels, question, answers and feedback are French, no reload.

**Edge cases.**

- No progress yet → summary shows "0 beantwortet · 0 richtig (— %)" (rate guarded against division by zero — RVW-185).
- Storage unavailable / full → the app works, nothing is persisted; the summary reflects only the current session (REQ-009 AC5).
- An already-answered question keeps its recorded result on revisit (existing behaviour, REQ-006).

## UX Notes

_Findings of the `/gse:preview` Step 2.5 UX heuristic pass (ux-advocate), sprint 5 — appended here for PRODUCE and REVIEW._

| ID | Sev | Finding | Resolution |
|----|-----|---------|------------|
| RVW-190 | HIGH | The language switch was rendered as inert `<span>`s — not keyboard-reachable (contradicts REQ-010 / REQ-103) | **Amended** — two `<button>`s in a `role="group"` with `aria-pressed` + a focus ring |
| RVW-191 | MEDIUM | Active language conveyed by colour only; no `aria-current`/`aria-pressed` | **Amended** — `aria-pressed` + an underline + a ✓ mark (never colour alone) |
| RVW-192 | MEDIUM | Switch hard to discover (bare ISO codes, inactive looks static) | **Amended (mock-up)** — group label + full-name `aria-label`; PRODUCE: consider a globe icon |
| RVW-193 | MEDIUM | The runtime switch did not update `<html lang>` (screen readers pronounce French with German phonetics) | **For PRODUCE** — set `document.documentElement.lang` on switch and announce the change |
| RVW-194 | MEDIUM | Confirmation dialog lacked modal semantics / focus management | **Amended (mock-up)** — `role="dialog" aria-modal` + `aria-labelledby`; PRODUCE: focus "Abbrechen", trap Tab, Escape, return focus |
| RVW-195 | MEDIUM | The destructive reset sits in the primary answering flow | **For PRODUCE** — move it to a quieter, separated spot; disable when there is nothing to reset |
| RVW-196 | MEDIUM | Inconsistent danger styling (trigger outlined vs confirm filled) | **For PRODUCE** — one danger token for both |
| RVW-197 | MEDIUM | Irreversible reset has no recovery path | **For PRODUCE** — optional short "undo" window |
| RVW-198 | MEDIUM | Progress percentage ambiguous (of answered or of total?) | **Amended** — explicit "1/2 (50 %)" |
| RVW-199 | MEDIUM | New controls below the project's 44 px target | **Amended** — switch buttons ≥ 44 px; PRODUCE: reset control ≥ 44 px |
| RVW-200 | LOW | Summary pill looks clickable / duplicates the sidebar | **Amended** — `role="status"` live region; PRODUCE: plain-text styling |
| RVW-201 | LOW | Reset label duplicates the button; area not in the accessible name | **For PRODUCE** — one concise control; the area is named in the dialog |

**Things to watch at PRODUCE (MEDIUM):** RVW-193 (document language) · RVW-195 (reset placement) ·
RVW-196 (danger consistency) · RVW-197 (undo) · RVW-199 (44 px).

## Inform-tier Decisions

_Autonomous preview choices made during this activity (P7 / P16), listed for review._

- The mock-up reuses the **app's real palette and layout** (accent `#6599cd`, white card on the accent background) rather than a neutral wireframe, so the reviewer judges the actual look.
- New elements are marked with a **yellow dashed outline + a "new" tag** — reviewer annotations only, not part of the intended UI.
- The three states are shown **on one page** (normal / confirmation / French) instead of three files.
