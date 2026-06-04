---
id: "out-of-fold-stacking"
type: "someday_maybe"
title: "Out-of-Fold Stacking"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-6-walk-forward-model-cache.md"
  - "../phases/phase-7-mother-model.md"
milestone_files:
  - "../milestones/m10-walk-forward-oos-prediction-cache.md"
  - "../milestones/m12-mother-model-prototype.md"
story_files:
  - "../stories/someday_maybe/out-of-fold-stacking.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Out-of-Fold Stacking

## Concept

Generate weak-model predictions that are out-of-fold for every training row so meta-model training avoids self-training leakage.

## When to consider

Use before serious mother-model training.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-6-walk-forward-model-cache](../phases/phase-6-walk-forward-model-cache.md)
- [phase-7-mother-model](../phases/phase-7-mother-model.md)

### Milestones

- [m10-walk-forward-oos-prediction-cache](../milestones/m10-walk-forward-oos-prediction-cache.md)
- [m12-mother-model-prototype](../milestones/m12-mother-model-prototype.md)

### Story

- [out-of-fold-stacking](../stories/someday_maybe/out-of-fold-stacking.md)
