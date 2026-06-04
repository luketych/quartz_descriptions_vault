---
id: "optuna-hyperparameter-optimization"
type: "someday_maybe"
title: "Optuna Hyperparameter Optimization"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-4-config-sweeps-and-comparisons.md"
milestone_files:
  - "../milestones/m7-config-sweeps-and-comparisons.md"
story_files:
  - "../stories/someday_maybe/optuna-hyperparameter-optimization.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# Optuna Hyperparameter Optimization

## Concept

Automated search over CatBoost parameters, thresholds, and strategy rules.

## When to consider

Use after the pipeline is reproducible and cache-aware.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-4-config-sweeps-and-comparisons](../phases/phase-4-config-sweeps-and-comparisons.md)

### Milestones

- [m7-config-sweeps-and-comparisons](../milestones/m7-config-sweeps-and-comparisons.md)

### Story

- [optuna-hyperparameter-optimization](../stories/someday_maybe/optuna-hyperparameter-optimization.md)
