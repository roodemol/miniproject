---
gse:
  id: LRN-001
  type: learning
  topic: git-branch-hygiene
  sprint: 3
  status: active
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [RVW-051]
---

# Learning note — Git branch hygiene

**Date:** 2026-12-10 · **Context:** sprint 3 review / compound (theme: branch/record hygiene)

## The concept

A project normally has **one long-lived line** (here it is called `main`, the published line) and,
for each work cycle, a **short-lived line** (here `gse/sprint-NN/integration`). All the work of the
cycle — both the **code** and the **progress notes** (the `.gse/` state files and the sprint
documents) — belongs on the **cycle line**, never on the published line. Only the final delivery
merges the cycle line into the published line.

## Why it matters (what happened this sprint)

During sprint 3 the **progress notes** were committed on the published line while the **code** lived
on the cycle line. The two halves of the same sprint ended up on two different lines that no longer
matched:

- the review read one line (the code) and could not see the notes — it even raised two claims that
  turned out to be false, purely because of the split;
- delivery had to **reconcile** the two lines first (the published line was reset to its last
  release, `v0.2.0`, and everything was gathered on the cycle line).

Nothing was lost — the safety copies (`gse-backup/…` tags) made the cleanup reversible — but it was
avoidable work.

## The rule to follow

1. **Start the cycle** by creating the cycle line; **work only on it**.
2. Commit the **code and the notes together** on that line (`gse(sprint-NN/…)`).
3. **Leave the published line alone** until delivery merges the cycle line into it.
4. If a commit accidentally lands on the published line, **stop and reconcile** before continuing —
   do not build on top of a split.

## Quick check before committing

> "Am I on the cycle line, and are the code and the notes going to the same place?"

If the answer is no, switch lines before committing.
