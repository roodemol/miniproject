---
gse:
  type: preview
  sprint: 3
  branch: gse/sprint-03/integration
  preview_variant: static
  scaffold_path: null
  traces:
    derives_from: [REQ-005, REQ-006]
    implements: [REQ-005, REQ-006]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Preview — Sprint 3

> Static wireframe preview of the topic-training slice (REQ-006) and the picture answers (REQ-005).

## Interaction flow

1. Licence level → a **topic selection** page listing the level's categories (with question counts).
2. The candidate picks one or more categories and starts a session.
3. The **training page** shows the question and, beside it, a **question sidebar** — one numbered
   button per session question: **neutral** (not answered), **green** (correct), **red** (wrong),
   **highlighted** (the current one). Clicking a button **jumps** to that question.
4. Where an answer has no text but a picture, the **picture** is shown (alt „Antwort A"…).

## Screen 1 — Topic selection (after the licence level)

```
┌───────────────────────────────────────────────┐
│  Exam Navigator            Startseite  Über    │
├───────────────────────────────────────────────┤
│  Training · HAREC                              │
│  Wählen Sie ein Thema                          │
│                                                │
│   [x]  1.1  Elektrizität, Magnetismus …   108  │
│   [x]  1.2  Widerstände und Kondensatoren  42  │
│   [ ]  1.3  Spulen und Transformatoren     31  │
│   [ ]  1.4  Halbleiter …                   55  │
│   …                                            │
│                    [ Sitzung starten ]         │
└───────────────────────────────────────────────┘
   Counts are for the chosen level (BASE / NOVICE / HAREC differ).
```

## Screen 2 — Training with the question sidebar

```
┌──────────────────────────────────────────────────────────┐
│  Exam Navigator                          Startseite  Über │
├──────────────────────────────────────────────────────────┤
│  Training · HAREC · 1.1                                   │
│                                                           │
│   Fragenübersicht            Frage 3 von 21               │
│   ┌──┬──┬──┬──┬──┬──┬──┐     Quelle est l'unité de …      │
│   │ 1│ 2│ 3│ 4│ 5│… │21│                                   │
│   └──┴──┴──┴──┴──┴──┴──┘     ( ) Volt (V)                 │
│    ▲  ▲  ▲                    ( ) Watt (W)                 │
│    │  │  └ aktuell (hervorgehoben)                         │
│    │  └ richtig (grün)                                     │
│    └ falsch (rot) · leer/grau = noch offen                 │
│                                          [ Übermitteln ]   │
└──────────────────────────────────────────────────────────┘
```

## Screen 3 — A question whose answers are pictures (REQ-005)

```
│   Frage 12 von 21                                          │
│   Welcher der vier Graphen …?                              │
│                                                            │
│   ( ) ┌───────┐   ( ) ┌───────┐   ( ) ┌───────┐   ( ) ┌───│
│       │  a.png│       │  b.png│       │  c.png│       │  d│
│       └───────┘       └───────┘       └───────┘       └───│
│   (Alt-Text „Antwort A“ … „Antwort D“)                     │
│                                          [ Übermitteln ]   │
```

## Accessibility notes

- Sidebar buttons carry a text/`aria-label` state („Frage 3, richtig" …), not colour alone.
- Picture answers carry an alternative text („Antwort A"…), so a screen reader announces them.
- The category checkboxes are keyboard-operable; the session can be started with the keyboard.
- The existing shell (DEC-006) is reused: `#6599cd` background, white card, header, RL logo, FR/DE switch, German default.

## Reused design

The training page keeps the client session (DES-005) and adds the sidebar + category handling (DES-006); the JSON API gains `/api/categories` and a `category` filter (DEC-017).
