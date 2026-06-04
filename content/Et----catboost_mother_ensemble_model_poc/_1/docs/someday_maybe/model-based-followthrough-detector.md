---
id: "model-based-followthrough-detector"
type: "someday_maybe"
title: "Model-Based Follow-Through Detector"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-6-5-model-based-followthrough-detector.md"
milestone_files:
  - "../milestones/m11-model-based-followthrough-detector.md"
story_files:
  - "../stories/someday_maybe/model-based-followthrough-detector.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
  - "../followthrough_confirmation.md"
---

# Model-Based Follow-Through Detector

## Concept

A learned confirmation model that scores whether post-event price/volume behavior makes a candidate tradable.

## When to consider

Use after rule-based follow-through generates enough diagnostics and labels.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-6-5-model-based-followthrough-detector](../phases/phase-6-5-model-based-followthrough-detector.md)

### Milestones

- [m11-model-based-followthrough-detector](../milestones/m11-model-based-followthrough-detector.md)

### Story

- [model-based-followthrough-detector](../stories/someday_maybe/model-based-followthrough-detector.md)
