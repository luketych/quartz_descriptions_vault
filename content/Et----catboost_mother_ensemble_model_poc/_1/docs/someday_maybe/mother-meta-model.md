---
id: "mother-meta-model"
type: "someday_maybe"
title: "Mother / Meta Model"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-7-mother-model.md"
milestone_files:
  - "../milestones/m12-mother-model-prototype.md"
story_files:
  - "../stories/someday_maybe/mother-meta-model.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Mother / Meta Model

## Concept

A higher-level CatBoost model that learns which weak-model predictions to trust under regime, cluster, and execution context.

## When to consider

Use after weak models have historically valid prediction caches.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-7-mother-model](../phases/phase-7-mother-model.md)

### Milestones

- [m12-mother-model-prototype](../milestones/m12-mother-model-prototype.md)

### Story

- [mother-meta-model](../stories/someday_maybe/mother-meta-model.md)
