---
id: "full-purged-walkforward-cv"
type: "someday_maybe"
title: "Full Purged Walk-Forward Cross-Validation"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-6-walk-forward-model-cache.md"
milestone_files:
  - "../milestones/m10-walk-forward-oos-prediction-cache.md"
story_files:
  - "../stories/someday_maybe/full-purged-walkforward-cv.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Full Purged Walk-Forward Cross-Validation

## Concept

A stronger validation engine with multiple chronological folds, overlap purging, and embargo enforcement.

## When to consider

Use when the demo graduates from simple chronological splits to model-selection workflows.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-6-walk-forward-model-cache](../phases/phase-6-walk-forward-model-cache.md)

### Milestones

- [m10-walk-forward-oos-prediction-cache](../milestones/m10-walk-forward-oos-prediction-cache.md)

### Story

- [full-purged-walkforward-cv](../stories/someday_maybe/full-purged-walkforward-cv.md)
