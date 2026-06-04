---
id: "mlflow-wandb-experiment-tracking"
type: "story"
priority: "someday_maybe"
title: "MLflow or W&B Experiment Tracking"
status: "planned"
created_at: "2026-05-09"
updated_at: "2026-05-09"
phase_files:
  - "../../phases/phase-3-cli-cache-runner.md"
  - "../../phases/phase-4-config-sweeps-and-comparisons.md"
milestone_files:
  - "../../milestones/m6-cache-aware-cli-runner.md"
  - "../../milestones/m7-config-sweeps-and-comparisons.md"
someday_maybe_files:
  - "../../someday_maybe/mlflow-wandb-experiment-tracking.md"
source_docs:
  - "../../roadmap.md"
  - "../../priority_buckets.md"
  - "../../implementation_plan.md"
  - "../../architecture.md"
---

# MLflow or W&B Experiment Tracking

## User story

As a developer, I want external experiment tracking integration, so that runs can be compared and shared through mature tooling.

## Acceptance criteria

- Metrics and artifacts are logged externally.
- Local artifacts remain canonical or mirrored.
- Tracking IDs are written to manifest.

## Related planning files

### Phases

- [phase-3-cli-cache-runner](../../phases/phase-3-cli-cache-runner.md)
- [phase-4-config-sweeps-and-comparisons](../../phases/phase-4-config-sweeps-and-comparisons.md)

### Milestones

- [m6-cache-aware-cli-runner](../../milestones/m6-cache-aware-cli-runner.md)
- [m7-config-sweeps-and-comparisons](../../milestones/m7-config-sweeps-and-comparisons.md)

### Someday-maybe concepts

- [mlflow-wandb-experiment-tracking](../../someday_maybe/mlflow-wandb-experiment-tracking.md)

## Notes

Stories describe desired user/system behavior. Implementation tasks should be created separately from these story files.
