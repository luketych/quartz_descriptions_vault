---
id: "mlflow-wandb-experiment-tracking"
type: "someday_maybe"
title: "MLflow or W&B Experiment Tracking"
status: "future_candidate"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../phases/phase-3-cli-cache-runner.md"
  - "../phases/phase-4-config-sweeps-and-comparisons.md"
milestone_files:
  - "../milestones/m6-cache-aware-cli-runner.md"
  - "../milestones/m7-config-sweeps-and-comparisons.md"
story_files:
  - "../stories/someday_maybe/mlflow-wandb-experiment-tracking.md"
source_docs:
  - "../roadmap.md"
  - "../priority_buckets.md"
  - "../implementation_plan.md"
  - "../architecture.md"
---

# MLflow or W&B Experiment Tracking

## Concept

External experiment tracking for metrics, artifacts, parameters, and comparison dashboards.

## When to consider

Use when local artifacts are insufficient for collaboration.

## Why not now

This is intentionally outside the first MVP unless a later milestone pulls it forward. The demo should first prove the config-driven, time-safe research loop.

## Related files

### Phases

- [phase-3-cli-cache-runner](../phases/phase-3-cli-cache-runner.md)
- [phase-4-config-sweeps-and-comparisons](../phases/phase-4-config-sweeps-and-comparisons.md)

### Milestones

- [m6-cache-aware-cli-runner](../milestones/m6-cache-aware-cli-runner.md)
- [m7-config-sweeps-and-comparisons](../milestones/m7-config-sweeps-and-comparisons.md)

### Story

- [mlflow-wandb-experiment-tracking](../stories/someday_maybe/mlflow-wandb-experiment-tracking.md)
