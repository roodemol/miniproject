---
gse:
  type: preview
  sprint: 2
  branch: gse/sprint-02/integration
  preview_variant: static
  scaffold_path: null
  traces:
    derives_from: [REQ-005]
    implements: [REQ-005]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Preview — Sprint 2

> Static wireframe preview of the mcsa training slice (REQ-005). No code changes.

## Interaction flow

1. The training page shows **one mcsa question** at a time (random order, shuffled answers).
2. The candidate **selects** an answer (radio selection).
3. The candidate presses **Submit / Übermitteln**.
4. Feedback appears:
   - **correct** → the chosen answer's row is highlighted **green**;
   - **wrong** → the chosen row is highlighted **red** *and* the correct answer's row is highlighted **green**.
5. The candidate presses **Next / Weiter** → the next question is shown.

## State 1 — question shown, nothing selected yet

```
┌─────────────────────────────────────────────┐
│  Exam Navigator            Startseite  Über  │
├─────────────────────────────────────────────┤
│  Training · HAREC                            │
│                                              │
│  Frage 4 von 509                             │
│  Quelle est l'unité de puissance électrique? │
│                                              │
│   ( )  Volt (V)                              │
│   ( )  Watt (W)                              │
│   ( )  Ampère (A)                            │
│   ( )  Ohm (Ω)                               │
│                                              │
│                              [ Übermitteln ] │
└─────────────────────────────────────────────┘
```

## State 2 — an answer is selected (before submitting)

```
   ( )  Volt (V)
   (•)  Watt (W)          ← the selected row is marked
   ( )  Ampère (A)
   ( )  Ohm (Ω)
                              [ Übermitteln ]
```

## State 3a — submitted, the answer was correct

```
   ( )  Volt (V)
   (•)  Watt (W)          ← green background ✅
   ( )  Ampère (A)
   ( )  Ohm (Ω)
   ✅ Richtig                                 [ Weiter → ]
```

## State 3b — submitted, the answer was wrong

```
   ( )  Volt (V)
   (•)  Ampère (A)        ← red background ❌ (the chosen answer)
   ( )  Watt (W)          ← green background ✅ (the correct answer)
   ( )  Ohm (Ω)
   ❌ Falsch — richtig wäre: Watt (W)          [ Weiter → ]
```

## Accessibility notes

- The correct/incorrect state is **not colour-only**: it also carries a text result („Richtig" / „Falsch") and an icon/label, so it works for colour-blind users and screen readers.
- Selection uses real radio inputs (keyboard-operable); Submit and Next are buttons.
- Green/red are applied to the **row background** while the row text keeps the accessible ink colour (contrast ≥ 4.5:1, REQ-103).

## Reused design

The page keeps the existing shell (DEC-006): `#6599cd` page background, white content card, header, RL logo in the amateur-radio area, FR/DE switch, German default. Only the card's content changes (question + answers + buttons).
