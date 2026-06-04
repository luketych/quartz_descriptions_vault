---
id: "m10"
type: "milestone"
title: "M10 \u2014 Walk-Forward OOS Prediction Cache"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-6-walk-forward-model-cache.md"
story_files:
  - "../stories/someday_maybe/full-purged-walkforward-cv.md"
  - "../stories/someday_maybe/out-of-fold-stacking.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# M10 — Walk-Forward OOS Prediction Cache

## Outcome

Weak-model predictions are historically valid and safe for future stacking.

## Acceptance criteria

- Predictions include fold_id, train_start, train_end, and is_out_of_sample.
- Rows trained on themselves are rejected for mother-model use.
- Cache keys reflect fold/model config changes.

## Related phases

- [phase-6-walk-forward-model-cache](../phases/phase-6-walk-forward-model-cache.md)

## Related stories

- [full-purged-walkforward-cv](../stories/someday_maybe/full-purged-walkforward-cv.md)
- [out-of-fold-stacking](../stories/someday_maybe/out-of-fold-stacking.md)

## Gate rule

This milestone is done only when every acceptance criterion is demonstrable from a clean run or saved artifact.
